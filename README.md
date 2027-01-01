# BEM KEMA Telkom University Purwokerto — Platform "Web Tumbuh"

Fondasi monorepo **Modular Monolith** untuk portal publik, sistem advokasi (**Satya Kawal**), koordinasi ormawa (**Prakarsa Temu**), laporan terbuka (**Satya Report**), serta CMS blok dinamis berbasis **Next.js 16 + Tailwind CSS v4 + TypeScript + PostgreSQL + Drizzle ORM + Zod v4**.

Baseline aktif: **Kabinet Satya Prakarsa 2027** (*"Langkah Pasti, Dampak Berarti."*) dengan arsip estafet dari **Kabinet Jagaddhita Raksa (2026)**.

## Mulai Cepat (< 10 Menit)

1. Salin `.env.example` menjadi `.env` lalu isi minimal `DATABASE_URL` dan `TICKET_ENC_KEY_V1`.
   ```powershell
   Copy-Item .env.example .env
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```
2. Install dependensi:
   ```powershell
   npm install
   ```
3. Dorong skema Drizzle ke PostgreSQL, terapkan constraint integritas tambahan, dan isi data awal:
   ```powershell
   npm run db:push
   psql "$env:DATABASE_URL" -f drizzle/0001_constraints.sql
   npm run db:seed
   ```
4. Jalankan server lokal atau validasi:
   ```powershell
   npm run dev
   npm run typecheck
   npm test
   npm run build
   ```

> Tanpa `DATABASE_URL`, halaman publik tetap dapat dijalankan dalam **mode baseline lokal** (`fallback`) agar pengembangan UI dan *build* CI tidak terhambat.

## Lima Pilar Arsitektur "Web Tumbuh"

1. **Cabinet Tenancy (`cabinets`)**: Satu kabinet aktif dijamin *partial unique index* (`cabinets_single_active_idx`). Kabinet 2028+ cukup menambah baris baru tanpa menghapus arsip 2026–2027.
2. **Self-Referencing Org Tree (`org_units` + `members`)**: Hierarki 3 Pilar → Eksekutor → Kemenkoan → Kementerian disimpan sebagai pohon, dilindungi `wouldCreateCycle()` di aplikasi dan trigger `trg_prevent_org_unit_cycle` di Postgres.
3. **Block-Based Page Builder (`src/modules/cms-blocks/`)**: 11 blok tervalidasi Zod v4 (`Hero`, `PhilosophyGrid`, `OrgTree`, `RichText`, `DataMetric`, `Timeline`, `Accordion`, `DocumentViewer`, `ActionTracker`, `FormEmbed`, `Gallery`).
4. **Module Registry / Feature Flags (`feature_modules`)**: Modul yang belum siap (Ekraf, Minbat, Kaderisasi, Sosmas, Open Data Risdata) tinggal dimatikan dan menampilkan `<ModuleUnavailable />`.
5. **Dynamic Design Tokens (`src/modules/cabinet/theme.ts`)**: Palet per kabinet diinjeksi ke CSS Custom Properties saat SSR, dengan audit kontras WCAG otomatis.

## Aturan Palet Warna (WCAG AA/AAA)

- `#9F1521` (Telkom Crimson) di atas `#FFFFFF`: **8.07:1 (AAA)** — aman untuk teks/tombol utama.
- `#CBD5E1` (Perak) di atas `#FFFFFF`: **1.48:1** — **jangan dipakai sebagai warna teks di atas putih** (khusus border, divider, dan badge outline).
- `#CBD5E1` di atas `#0F172A`: **12.02:1 (AAA)** — aman untuk *footer* / mode gelap.
- `#9F1521` di atas `#CBD5E1`: **5.43:1 (AA)** — aman untuk label aksen/tombol sekunder.

## Keamanan & Privasi

- Kontak pelapor non-anonim **Satya Kawal** dienkripsi AES-256-GCM dengan format `v1:<iv>:<tag>:<ciphertext>` dan AAD berbasis versi kunci (`TICKET_ENC_KEY_V1`).
- Kategori `rujukan_satgas_ppks` ditolak penyimpanan terbukanya (`422 PPKS_REFERRAL_REQUIRED`) dan diarahkan ke kanal resmi Satgas PPKS.
- Anti-bentrok jadwal `ormawa_events` dilindungi di aplikasi (`findVenueConflicts`) dan level DB (`EXCLUDE USING gist` pada `drizzle/0001_constraints.sql`).
