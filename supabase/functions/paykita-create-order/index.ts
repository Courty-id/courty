// Courty — buat tagihan QRIS PayKita untuk booking yang menunggu pembayaran.
// Dipanggil dari halaman Pembayaran (pengguna harus masuk). API key PayKita hanya ada di server:
// disimpan sebagai secret PAYKITA_API_KEY di Supabase (Edge Functions → Secrets).
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const PAYKITA = "https://pay.digikita.id/api";
const SITE = "https://courty-id.vercel.app";
const ALLOWED_ORIGINS = [SITE];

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
function publicView(b: Record<string, unknown>) {
  return { booking_id: b.id, status: b.status, pay_amount: b.pay_amount, qris: b.payment_qris, checkout_url: b.payment_checkout_url, expires_at: b.payment_expires_at };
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

  let bookingId = "";
  try { bookingId = String((await req.json()).booking_id || ""); } catch { /* body kosong */ }
  if (!/^[0-9a-f-]{36}$/i.test(bookingId)) return json(req, 400, { ok: false, error: "invalid_request" });

  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: b, error: be } = await admin.from("bookings").select("*").eq("id", bookingId).maybeSingle();
  if (be) return json(req, 500, { ok: false, error: "db_error" });
  if (!b || b.user_id !== u.user.id) return json(req, 404, { ok: false, error: "not_found", message: "Booking tidak ditemukan." });
  if (b.status !== "pending_payment") return json(req, 200, { ok: true, data: publicView(b) });

  const expiresMs = b.payment_expires_at ? new Date(b.payment_expires_at).getTime() : 0;
  const leftSec = Math.floor((expiresMs - Date.now()) / 1000);
  if (leftSec < 30) return json(req, 410, { ok: false, error: "expired", message: "Batas waktu pembayaran habis. Silakan pesan ulang." });

  // Tagihan sudah dibuat sebelumnya (mis. halaman dimuat ulang): pakai yang sama.
  if (b.paykita_order_id && b.payment_qris) return json(req, 200, { ok: true, data: publicView(b) });

  // Nominal selalu dari database, bukan dari browser.
  const total = Number(b.total) || 0;
  if (total <= 0) {
    const { data: done } = await admin.from("bookings").update({ status: "confirmed", paid_at: new Date().toISOString(), pay_amount: 0 })
      .eq("id", b.id).eq("status", "pending_payment").select("*").maybeSingle();
    return json(req, 200, { ok: true, data: publicView(done || b) });
  }

  const res = await fetch(PAYKITA + "/orders", {
    method: "POST",
    headers: { "x-api-key": apiKey, "content-type": "application/json" },
    body: JSON.stringify({
      base_amount: total,
      reference: b.code,
      redirect_url: `${SITE}/customer-checkout/Pembayaran.html?ticket=${b.id}`,
      webhook_url: `${url}/functions/v1/paykita-webhook`,
      ttl_seconds: Math.max(60, Math.min(86400, leftSec)),
    }),
  });
  const out = await res.json().catch(() => null);
  if (!res.ok || !out?.ok) {
    console.error("paykita create order failed", res.status, out?.error?.code);
    const code = out?.error?.code || "paykita_error";
    return json(req, 502, { ok: false, error: code, message: "Tagihan QRIS gagal dibuat. Coba lagi sebentar lagi." });
  }
  const o = out.data;
  const exp = o.expires_at && new Date(o.expires_at).getTime() < expiresMs ? o.expires_at : b.payment_expires_at;
  const { data: saved, error: se } = await admin.from("bookings").update({
    paykita_order_id: o.id, pay_amount: o.pay_amount, payment_qris: o.qris, payment_checkout_url: o.checkout_url, payment_expires_at: exp,
  }).eq("id", b.id).eq("status", "pending_payment").is("paykita_order_id", null).select("*").maybeSingle();
  if (se || !saved) {
    // Permintaan lain lebih dulu menyimpan tagihan, atau booking berubah status di tengah jalan:
    // batalkan order PayKita yang baru dibuat agar hanya satu QRIS yang bisa dibayar.
    await fetch(`${PAYKITA}/orders/${encodeURIComponent(o.id)}/cancel`, { method: "POST", headers: { "x-api-key": apiKey } }).catch(() => {});
    const { data: now } = await admin.from("bookings").select("*").eq("id", b.id).maybeSingle();
    if (now && now.status === "pending_payment" && now.paykita_order_id && now.payment_qris) return json(req, 200, { ok: true, data: publicView(now) });
    return json(req, 409, { ok: false, error: "booking_changed", message: "Booking sudah tidak menunggu pembayaran." });
  }
  return json(req, 200, { ok: true, data: publicView(saved) });
});
