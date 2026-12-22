// Courty — penerima webhook PayKita. Isi kolom "Webhook URL" di dashboard PayKita dengan:
//   https://hochqqhgpwqkyyypldzt.supabase.co/functions/v1/paykita-webhook
// Secret yang dibutuhkan (Supabase → Edge Functions → Secrets):
//   PAYKITA_WEBHOOK_SECRET  — dari PayKita Pengaturan → Webhook
//   PAYKITA_API_KEY         — untuk verifikasi ulang status order ke PayKita
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const PAYKITA = "https://pay.digikita.id/api";
const enc = new TextEncoder();

function reply(status: number, body: unknown = { ok: status < 300 }) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}
function hex(buf: ArrayBuffer) { return Array.from(new Uint8Array(buf), (x) => x.toString(16).padStart(2, "0")).join(""); }
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
async function validSignature(secret: string, timestamp: string, raw: string, header: string) {
  const received = header.replace(/^v1=/, "").trim().toLowerCase();
  if (!timestamp || !received) return false;
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const expected = hex(await crypto.subtle.sign("HMAC", key, enc.encode(`${timestamp}.${raw}`)));
  return safeEqual(received, expected);
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return reply(405, { ok: false });
  const secret = Deno.env.get("PAYKITA_WEBHOOK_SECRET");
  if (!secret) { console.error("PAYKITA_WEBHOOK_SECRET belum diisi"); return reply(503, { ok: false, error: "not_configured" }); }

  const raw = await req.text();   // body mentah persis seperti diterima (wajib untuk HMAC)
  const ok = await validSignature(secret, req.headers.get("x-paykita-timestamp") || "", raw, req.headers.get("x-paykita-signature") || "");
  if (!ok) return reply(401, { ok: false, error: "invalid_signature" });

  let ev: { id?: string; event?: string; data?: Record<string, unknown> };
  try { ev = JSON.parse(raw); } catch { return reply(400, { ok: false, error: "invalid_json" }); }
  const eventId = String(ev.id || req.headers.get("x-paykita-event-id") || "");
  if (!eventId) return reply(400, { ok: false, error: "missing_event_id" });

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

  // Idempotensi: event yang sudah selesai diproses cukup dibalas 200.
  const { data: seen } = await admin.from("paykita_events").select("result").eq("id", eventId).maybeSingle();
  if (seen?.result) return reply(200, { ok: true, duplicate: true });

  if (ev.event === "webhook.test") {
    await admin.from("paykita_events").upsert({ id: eventId, event: "webhook.test", payload: ev, result: "test_ok" });
    return reply(200, { ok: true });
  }
  if (ev.event !== "order.paid") {
    await admin.from("paykita_events").upsert({ id: eventId, event: String(ev.event || "unknown"), payload: ev, result: "ignored" });
    return reply(200, { ok: true, ignored: true });
  }

  const orderId = String(ev.data?.order_id || "");
  if (!orderId) return reply(400, { ok: false, error: "missing_order_id" });

  // Verifikasi cadangan sesuai dokumentasi: tanyakan langsung status order ke PayKita.
  const apiKey = Deno.env.get("PAYKITA_API_KEY");
  let amount = Number(ev.data?.amount), paidAt = String(ev.data?.paid_at || "");
  if (apiKey) {
    const r = await fetch(`${PAYKITA}/orders/${encodeURIComponent(orderId)}`, { headers: { "x-api-key": apiKey } });
    const o = await r.json().catch(() => null);
    if (!r.ok || !o?.ok) { console.error("cek status order gagal", r.status); return reply(502, { ok: false, error: "verify_failed" }); }   // PayKita akan mencoba ulang
    if (o.data.status !== "paid") {
      await admin.from("paykita_events").upsert({ id: eventId, event: "order.paid", order_id: orderId, payload: ev, result: "not_paid_on_verify" });
      return reply(200, { ok: true, ignored: true });
    }
    amount = Number(o.data.pay_amount); paidAt = o.data.paid_at || paidAt;
  }

  const { data: result, error } = await admin.rpc("paykita_confirm", { p_order: orderId, p_amount: amount, p_paid_at: paidAt || null });
  if (error) { console.error("paykita_confirm gagal", error.message); return reply(500, { ok: false }); }   // dicoba ulang PayKita
  await admin.from("paykita_events").upsert({ id: eventId, event: "order.paid", order_id: orderId, payload: ev, result: String(result) });
  if (result === "amount_mismatch" || result === "late_refund" || result === "not_found") console.warn("perlu dicek admin:", result, orderId);
  return reply(200, { ok: true, result });
});
