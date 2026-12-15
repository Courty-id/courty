# Analisis Keamanan Courty

Terakhir ditinjau: 15 Desember 2026. Cakupan: situs statis di Vercel, Supabase (Auth, Postgres + RLS, Storage).

## Ringkasan

| Area | Status | Catatan |
|---|---|---|
| Akses data (RLS) | ✅ Aman | Semua tabel memakai Row Level Security. Pengunjung anonim hanya bisa **membaca** data publik (venue yang sudah disetujui, lapangan, foto, ulasan, add-on). Tidak ada izin tulis untuk anon. |
| Manipulasi harga | ✅ Aman | Harga, diskon, promo dan add-on dihitung ulang di server (`create_booking`), bukan dipercaya dari browser. |
| Double booking | ✅ Aman | Constraint `EXCLUDE` (btree_gist) per menit + pengecekan blokir/maintenance di server. |
| Eskalasi hak akses | ✅ Aman | Peran: Admin Master → Pemilik → Staf. Semua RPC admin memeriksa peran di dalam fungsi (`master_guard`, `is_venue_owner`). Status venue hanya bisa diubah Admin Master (trigger `venues_guard`). |
| Penyalahgunaan promo / spam booking | ✅ Dibatasi | Kuota & jam berlaku promo, maksimal booking aktif per akun (`max_upcoming_bookings`), daftar blokir pengguna. |
| Tiket palsu | ✅ Aman | QR tiket memuat token acak (UUID) yang dicocokkan saat scan; kode 6 digit saja tidak cukup untuk lolos scan (input manual diberi peringatan). |
| XSS | ✅ Dimitigasi | Semua data pengguna di-escape (`esc`) / `textContent`; Content-Security-Policy membatasi sumber skrip. |
| Clickjacking | ✅ Aman | `X-Frame-Options: DENY`, `frame-ancestors 'none'`. |
| Open redirect | ✅ Aman | Redirect setelah login dicek origin-nya. |
| Upload file | ✅ Dibatasi | Bucket foto: hanya pemilik venue, maks 5 MB. |
| Jejak audit | ✅ Ada | `audit_log` mencatat check-in, perubahan harga, verifikasi venue, ban, config, dll. |
| Backup | ✅ Ada | Pemilik: backup venue (ZIP JSON+CSV) & pulihkan pengaturan. Admin Master: backup seluruh platform (tanpa kata sandi / token). |

## Model peran

- **Admin Master** (`master_admins`): verifikasi venue, ban pengguna, konfigurasi platform, katalog add-on, sengketa/refund, backup platform, menambah/mencabut Admin Master lain (tidak bisa mencabut diri sendiri atau admin terakhir).
- **Pemilik venue** (`venue_admins.role = 'owner'`): harga, lapangan, foto, promo, staf, blokir slot, backup venue.
- **Staf** (`role = 'staff'`): hanya jadwal, daftar booking, dan scan QR.

## Rekomendasi yang belum bisa dilakukan dari kode

1. **Aktifkan Leaked Password Protection** di Supabase Dashboard → Authentication → Providers → Email (cek kata sandi bocor HaveIBeenPwned), dan naikkan panjang minimal kata sandi ke 8+.
2. **CAPTCHA & rate limit** pendaftaran/login (Dashboard → Authentication → Attack Protection, mis. Cloudflare Turnstile).
3. **Backup otomatis server**: paket Supabase Pro memberi backup harian / Point-in-Time Recovery. Backup dari panel admin tetap perlu disimpan rutin di tempat aman.
4. **Tailwind CDN** dipakai tanpa versi tetap; untuk produksi sebaiknya Tailwind di-build menjadi file CSS lokal agar CSP bisa tanpa `unsafe-inline`/skrip pihak ketiga.
5. **Pembayaran** masih simulasi. Integrasi payment gateway asli (Midtrans/Xendit) harus memverifikasi status lewat webhook di server, bukan dari browser.
6. Token sesi disimpan di `localStorage` (standar supabase-js); risikonya ditekan oleh CSP & escaping.
7. Lakukan **penetration test** resmi sebelum rilis publik; uji serangan langsung ke database produksi tidak dijalankan dalam tinjauan ini.

## Peringatan Supabase Advisor yang disengaja

`*_security_definer_function_executable`: fungsi RPC memang dipanggil pengguna yang login dan masing-masing memeriksa hak akses di dalamnya. Fungsi pembantu internal (`slot_conflict`, `master_guard`, `cfg`) sudah dicabut izin eksekusinya dari klien. `booked_slots` sengaja publik (hanya jam terisi, tanpa data pribadi).
