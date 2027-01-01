# BEM KEMA Telkom University Purwokerto — Web Platform

Portal publik, sistem advokasi mahasiswa, dan CMS modular resmi milik **BEM KEMA Telkom University Purwokerto** yang dirancang dengan arsitektur **"Web Tumbuh"** (*multi-period ready*, *zero-rewrite handover*).

> Baseline rilis v1.0 memuat seluruh elemen **Kabinet Satya Prakarsa 2027** (*"Langkah Pasti, Dampak Berarti."*).

## Fitur Utama (v1.0)
- **Multi-Periode & Arsip Estafet** — Switch data dan token tema lintas periode kabinet tanpa mengubah arsitektur inti.
- **Direktori Struktur Dinamis** — Pohon organisasi fleksibel (`Lingkar 3 Pilar → Tata Kelola → Kemenkoan → Kementerian`) beserta tupoksi Menteri & Wakil Menteri.
- **Block-Based Page Builder** — Susun halaman baru dan pembaruan konten melalui blok JSON tervalidasi.
- **Satya Kawal** — Kanal aduan mahasiswa dengan kode tiket, pelacakan status terbuka, dan indikator SLA 3×24 jam.
- **Prakarsa Temu** — Klinik proposal/LPJ, master kalender ormawa anti-bentrok, dan pelacak kehadiran forum HIMA/UKM.
- **Satya Report** — Publikasi rapor kinerja dan realisasi anggaran triwulanan (visual interaktif & arsip PDF).
- **Hub Kajian & Aksi** — Repositori kajian internal, daerah, dan nasional beserta alur konsolidasi eksternal.

## Tech Stack
- **Framework:** Next.js 16 (App Router) & TypeScript
- **Styling:** Tailwind CSS v4 & CSS Custom Properties
- **Database & ORM:** PostgreSQL (Supabase) & Drizzle ORM
- **Validation:** Zod
