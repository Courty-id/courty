// Courty — buat tagihan QRIS PayKita untuk:
//   • booking lapangan yang menunggu pembayaran   → body { booking_id }
//   • kursi Blind Game yang menunggu pembayaran    → body { participant_id }
// Dipanggil dari browser (pengguna harus masuk). API key PayKita hanya ada di server:
// disimpan sebagai secret PAYKITA_API_KEY di Supabase (Edge Functions → Secrets).
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const PAYKITA = "https://pay.digikita.id/api";
const SITE = "https://courty-id.vercel.app";
const ALLOWED_ORIGINS = [SITE];
const UUID = /^[0-9a-f-]{36}$/i;

function cors(req: Request) {
  const o = req.headers.get("origin") || "";
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.includes(o) ? o : SITE,
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}
function json(req: Request, status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json" } });
}

type Kind = {
  table: "bookings" | "bg_participants";
  paidStatus: string;
  amount: (row: Record<string, unknown>) => number;
  reference: (row: Record<string, unknown>) => string;
  redirect: (row: Record<string, unknown>) => string;
  notFound: string;
};
const KINDS: Record<string, Kind> = {
  booking: {
    table: "bookings", paidStatus: "confirmed", amount: (r) => Number(r.total) || 0,
    reference: (r) => String(r.code), redirect: (r) => `${SITE}/customer-checkout/Pembayaran.html?ticket=${r.id}`,
    notFound: "Booking tidak ditemukan.",
  },
  participant: {
    table: "bg_participants", paidStatus: "joined", amount: (r) => Number(r.amount) || 0,
    reference: (r) => "BG-" + String(r.id).slice(0, 8).toUpperCase(), redirect: (r) => `${SITE}/customer-blind-game/BlindGame.html?session=${r.session_id}`,
    notFound: "Data keikutsertaan tidak ditemukan.",
  },
};
function publicView(id: string, r: Record<string, unknown>) {
  return { id, status: r.status, pay_amount: r.pay_amount, amount: r.total ?? r.amount, qris: r.payment_qris, checkout_url: r.payment_checkout_url, expires_at: r.payment_expires_at };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, 405, { ok: false, error: "method_not_allowed" });

  const apiKey = Deno.env.get("PAYKITA_API_KEY");
  if (!apiKey) return json(req, 503, { ok: false, error: "not_configured", message: "Pembayaran QRIS belum diaktifkan." });

  const url = Deno.env.get("SUPABASE_URL")!;
  const auth = req.headers.get("Authorization") || "";
  const asUser = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
  const { data: u, error: ue } = await asUser.auth.getUser();
  if (ue || !u?.user) return json(req, 401, { ok: false, error: "unauthorized", message: "Masuk dulu untuk membayar." });

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* body kosong */ }
  const kindName = body.participant_id ? "participant" : "booking";
  const id = String(body.participant_id || body.booking_id || "");
  if (!UUID.test(id)) return json(req, 400, { ok: false, error: "invalid_request" });
  const K = KINDS[kindName];

  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: row, error: be } = await admin.from(K.table).select("*").eq("id", id).maybeSingle();
  if (be) return json(req, 500, { ok: false, error: "db_error" });
  if (!row || row.user_id !== u.user.id) return json(req, 404, { ok: false, error: "not_found", message: K.notFound });
  if (row.status !== "pending_payment") return json(req, 200, { ok: true, data: publicView(id, row) });

  const expiresMs = row.payment_expires_at ? new Date(row.payment_expires_at).getTime() : 0;
  const leftSec = Math.floor((expiresMs - Date.now()) / 1000);
  if (leftSec < 30) return json(req, 410, { ok: false, error: "expired", message: "Batas waktu pembayaran habis. Silakan ulangi." });

  // Tagihan sudah dibuat sebelumnya (mis. halaman dimuat ulang): pakai yang sama.
  if (row.paykita_order_id && row.payment_qris) return json(req, 200, { ok: true, data: publicView(id, row) });

  // Nominal selalu dari database, bukan dari browser.
  const total = K.amount(row);
  if (total <= 0) {
    const { data: done } = await admin.from(K.table).update({ status: K.paidStatus, paid_at: new Date().toISOString(), pay_amount: 0 })
      .eq("id", id).eq("status", "pending_payment").select("*").maybeSingle();
    return json(req, 200, { ok: true, data: publicView(id, done || row) });
  }

  const res = await fetch(PAYKITA + "/orders", {
    method: "POST",
    headers: { "x-api-key": apiKey, "content-type": "application/json" },
    body: JSON.stringify({
      base_amount: total,
      reference: K.reference(row),
      redirect_url: K.redirect(row),
      webhook_url: `${url}/functions/v1/paykita-webhook`,
      ttl_seconds: Math.max(60, Math.min(86400, leftSec)),
    }),
  });
  const out = await res.json().catch(() => null);
  if (!res.ok || !out?.ok) {
    console.error("paykita create order failed", kindName, res.status, out?.error?.code);
    return json(req, 502, { ok: false, error: out?.error?.code || "paykita_error", message: "Tagihan QRIS gagal dibuat. Coba lagi sebentar lagi." });
  }
  const o = out.data;
  const exp = o.expires_at && new Date(o.expires_at).getTime() < expiresMs ? o.expires_at : row.payment_expires_at;
  const { data: saved, error: se } = await admin.from(K.table).update({
    paykita_order_id: o.id, pay_amount: o.pay_amount, payment_qris: o.qris, payment_checkout_url: o.checkout_url, payment_expires_at: exp,
  }).eq("id", id).eq("status", "pending_payment").is("paykita_order_id", null).select("*").maybeSingle();
  if (se || !saved) {
    // Permintaan lain lebih dulu menyimpan tagihan, atau status berubah di tengah jalan:
    // batalkan order PayKita yang baru dibuat agar hanya satu QRIS yang bisa dibayar.
    await fetch(`${PAYKITA}/orders/${encodeURIComponent(o.id)}/cancel`, { method: "POST", headers: { "x-api-key": apiKey } }).catch(() => {});
    const { data: now } = await admin.from(K.table).select("*").eq("id", id).maybeSingle();
    if (now && now.status === "pending_payment" && now.paykita_order_id && now.payment_qris) return json(req, 200, { ok: true, data: publicView(id, now) });
    return json(req, 409, { ok: false, error: "changed", message: "Pesanan sudah tidak menunggu pembayaran." });
  }
  return json(req, 200, { ok: true, data: publicView(id, saved) });
});
