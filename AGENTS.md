# AGENTS.md — Panduan Kolaborasi AI & Pengembang

## Arsitektur
- Pola: **Modular Monolith** (Next.js 16 App Router, Tailwind v4, Drizzle ORM, Zod v4, PostgreSQL).
- Sumber kebenaran skema DB: [src/db/schema.ts](src/db/schema.ts) + constraint SQL di [drizzle/0001_constraints.sql](drizzle/0001_constraints.sql).
- Setiap entitas baru lintas periode **wajib** membawa `cabinet_id`.
- Dilarang melakukan *hardcode* daftar kementerian, kemenkoan, atau email admin di komponen UI.

## Menambah Modul Baru (Plug-and-Play)
1. Buat folder domain baru di `src/modules/<nama-modul>/`.
2. Daftarkan `module_key` di `feature_modules` (default `is_enabled = false`).
3. Tambahkan rute di `src/app/<route-prefix>/page.tsx` dan cek `isModuleEnabled(cabinet, moduleKey)` di atas halaman/API.

## Validasi & Konvensi Zod v4
- Gunakan `z.url()`, `z.email()`, `z.uuid()`, `z.iso.datetime()`, dan parameter `{ error: "..." }`.
- Semua error API menggunakan helper `apiError` / `zodApiError` di `src/lib/api-error.ts`.
- Sebelum menyelesaikan perubahan kode, jalankan `npm run typecheck`, `npm test`, dan `npm run build`.

## Aksesibilitas & Keamanan
- Jangan pernah memakai `--cabinet-border` (`#CBD5E1`) sebagai warna teks di atas latar putih.
- Jangan pernah menyimpan kronologi kekerasan berat (`rujukan_satgas_ppks`) ke tabel publik `advocacy_tickets`.
- Jangan commit `.env` atau mencetak `TICKET_ENC_KEY_*` / `AUTH_SECRET`.
