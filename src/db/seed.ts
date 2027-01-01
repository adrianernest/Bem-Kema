import "dotenv/config";
import { and, eq } from "drizzle-orm";
import {
  cabinets,
  featureModules,
  getDb,
  kpis,
  members,
  orgUnits,
  ormawaVenues,
  pages,
  roadmapItems,
  type CabinetPhilosophy,
  type CmsBlockRecord,
} from "./index";
import { SATYA_PRAKARSA_THEME } from "@/modules/cabinet/theme";
import { SATYA_PRAKARSA_ORG_UNITS } from "@/modules/org-structure/baseline-data";

const SATYA_PRAKARSA_PHILOSOPHY: CabinetPhilosophy = {
  meaning: [
    {
      name: "Satya",
      description:
        "Komitmen atas kejujuran, integritas, dan kesetiaan menjalankan amanah mahasiswa secara transparan dan dapat diaudit.",
    },
    {
      name: "Prakarsa",
      description:
        "Inisiatif nyata dan langkah awal yang terukur untuk menjawab persoalan fasilitas, akademik, kesejahteraan, dan ekosistem ormawa.",
    },
  ],
  relayNote:
    "Estafet kepengurusan dari Kabinet Jagaddhita Raksa (2026) menuju tata kelola digital berkelanjutan yang siap diteruskan periode 2028+ tanpa merombak sistem.",
  logoElements: [
    {
      id: "kepala-elang",
      title: "Kepala Elang",
      description: "Ketajaman visi, keberanian bersikap, dan fokus strategis mengawal kepentingan mahasiswa.",
      hotspot: { x: 50, y: 24 },
    },
    {
      id: "dua-tangan",
      title: "Dua Tangan Menengadah & Menopang",
      description: "Sikap terbuka menyerap aspirasi sekaligus menopang solidaritas seluruh elemen KEMA.",
      hotspot: { x: 50, y: 66 },
    },
    {
      id: "delapan-sayap",
      title: "8 Helai Sayap Simetris",
      description: "Sinergi delapan kementerian yang bergerak seimbang dalam satu arah gerak kabinet.",
      hotspot: { x: 22, y: 48 },
    },
    {
      id: "tiga-permata",
      title: "3 Permata Mahkota",
      description: "Lingkar Strategis 3 Pilar (Presma, Wapresma, Sekjen) sebagai penjaga arah dan kualitas keputusan.",
      hotspot: { x: 50, y: 12 },
    },
  ],
  urgencies: [
    {
      id: "fasilitas-lahan",
      title: "Ketimpangan Fasilitas & Kejelasan Lahan Baru",
      summary: "Catatan forum FOSASI terkait pemerataan fasilitas belajar dan kepastian pengembangan lahan kampus.",
      category: "fasilitas",
    },
    {
      id: "kesejahteraan-akademik",
      title: "Layanan Kesejahteraan & Akademik",
      summary: "Isu Telkom Medika, kejelasan aturan TA, TAK, penutupan unggahan, hingga ruang aman Satgas PPKS.",
      category: "akademik",
    },
    {
      id: "birokrasi-pendanaan",
      title: "Birokrasi & Pendanaan HIMA/UKM",
      summary: "Kebutuhan penyelarasan jadwal, asistensi proposal/LPJ, dan keterbukaan alur pencairan dana ormawa.",
      category: "ormawa",
    },
    {
      id: "gerakan-terukur",
      title: "Gerakan Membumi & Terukur",
      summary: "Transformasi organisasi menuju capaian berbasis data, SLA respons jelas, dan laporan terbuka triwulanan.",
      category: "tata_kelola",
    },
  ],
  vision:
    "Mewujudkan BEM KEMA Telkom University Purwokerto yang berintegritas, responsif, dan berdampak nyata melalui tata kelola terukur serta ekosistem kolaboratif lintas elemen.",
  missions: [
    {
      number: 1,
      title: "Tata Kelola Transparan & Akuntabel",
      description: "Membangun sistem administrasi, keuangan, dan pelaporan kinerja terbuka melalui Satya Report.",
      kpiCode: "KPI-SATYA-REPORT",
    },
    {
      number: 2,
      title: "Pengawalan Hak, Fasilitas & Kesejahteraan",
      description: "Mengoperasionalkan Satya Kawal dengan SLA respons <= 3x24 jam dan jalur rujukan aman PPKS.",
      kpiCode: "KPI-SLA-KAWAL",
    },
    {
      number: 3,
      title: "Kemitraan & Harmoni Ekosistem Ormawa",
      description: "Menghadirkan Prakarsa Temu sebagai klinik proposal/LPJ dan sinkronisasi kalender anti-bentrok.",
      kpiCode: "KPI-PRAKARSA-TEMU",
    },
    {
      number: 4,
      title: "Gerakan Progresif, Terukur & Berbasis Kajian",
      description: "Mengintegrasikan riset data, konsolidasi BEM Banyumas Raya, serta audiensi resmi pimpinan kampus.",
      kpiCode: "KPI-KAJIAN-AUDIENSI",
    },
  ],
};

const HOME_BLOCKS: CmsBlockRecord[] = [
  {
    id: "home-hero",
    type: "Hero",
    version: 1,
    data: {
      eyebrow: "Kabinet Satya Prakarsa 2027 · BEM KEMA Telkom University Purwokerto",
      title: "Langkah Pasti, Dampak Berarti.",
      subtitle:
        "Portal resmi, sistem advokasi terbuka, dan infrastruktur digital berkelanjutan yang siap tumbuh lintas periode kepengurusan.",
      primaryCta: { label: "Ajukan Aduan Satya Kawal", href: "/satya-kawal" },
      secondaryCta: { label: "Jelajahi Struktur Kabinet", href: "/struktur" },
    },
  },
  {
    id: "home-metrics",
    type: "DataMetric",
    version: 1,
    data: {
      heading: "Target Kinerja Terukur 2027",
      items: [
        { label: "Respons Satya Kawal <= 3x24 Jam", value: ">= 90%", note: "Target SLA" },
        { label: "Forum Prakarsa Temu", value: "Min. 2x", note: "Kehadiran >= 85% HIMA/UKM" },
        { label: "Edisi Satya Report", value: "4 Edisi", note: "Audit triwulanan publik" },
        { label: "Kajian Diaudiensikan", value: "Min. 2", note: "Resmi ke pimpinan kampus" },
      ],
    },
  },
  {
    id: "home-urgencies",
    type: "PhilosophyGrid",
    version: 1,
    data: {
      heading: "Empat Urgensi Utama Gerakan",
      columns: 2,
      items: SATYA_PRAKARSA_PHILOSOPHY.urgencies.map((u) => ({
        title: u.title,
        description: u.summary,
        tag: u.category,
      })),
    },
  },
  {
    id: "home-flagships",
    type: "ActionTracker",
    version: 1,
    data: {
      heading: "Tiga Program Unggulan",
      items: [
        {
          title: "Satya Kawal",
          status: "Aktif",
          description: "Kanal aduan anonim/terverifikasi dengan kode tiket publik & SLA 3x24 jam.",
          href: "/satya-kawal",
        },
        {
          title: "Prakarsa Temu",
          status: "Aktif",
          description: "Klinik proposal/LPJ, kalender anti-bentrok, RSVP forum, dan peta sumbatan anggaran.",
          href: "/prakarsa-temu",
        },
        {
          title: "Satya Report",
          status: "Terjadwal",
          description: "Rapor terbuka & audit kinerja/anggaran triwulanan dalam visual interaktif dan PDF.",
          href: "/satya-report",
        },
      ],
    },
  },
];

async function upsertCabinet(params: {
  slug: string;
  name: string;
  tagline: string;
  periodYear: number;
  isActive: boolean;
  predecessorId?: string;
  philosophy: Partial<CabinetPhilosophy>;
}) {
  const db = getDb();
  const [existing] = await db
    .select()
    .from(cabinets)
    .where(eq(cabinets.slug, params.slug));

  if (existing) return existing;

  const [created] = await db
    .insert(cabinets)
    .values({
      slug: params.slug,
      name: params.name,
      tagline: params.tagline,
      periodYear: params.periodYear,
      isActive: params.isActive,
      predecessorId: params.predecessorId ?? null,
      themeTokens: SATYA_PRAKARSA_THEME,
      philosophy: params.philosophy,
    })
    .returning();

  if (!created) throw new Error(`Failed to seed cabinet ${params.slug}`);
  return created;
}

async function seed() {
  const db = getDb();

  const predecessor = await upsertCabinet({
    slug: "jagaddhita-raksa-2026",
    name: "Kabinet Jagaddhita Raksa",
    tagline: "Arsip Estafet Kepengurusan 2026",
    periodYear: 2026,
    isActive: false,
    philosophy: {
      relayNote: "Baseline historis estafet sebelum peluncuran platform Web Tumbuh Kabinet Satya Prakarsa 2027.",
    },
  });

  const active = await upsertCabinet({
    slug: "satya-prakarsa-2027",
    name: "Kabinet Satya Prakarsa",
    tagline: "Langkah Pasti, Dampak Berarti.",
    periodYear: 2027,
    isActive: true,
    predecessorId: predecessor.id,
    philosophy: SATYA_PRAKARSA_PHILOSOPHY,
  });

  const moduleSeeds = [
    { moduleKey: "satya_kawal", displayName: "Satya Kawal", isEnabled: true, routePrefix: "/satya-kawal" },
    { moduleKey: "prakarsa_temu", displayName: "Prakarsa Temu", isEnabled: true, routePrefix: "/prakarsa-temu" },
    { moduleKey: "satya_report", displayName: "Satya Report", isEnabled: true, routePrefix: "/satya-report" },
    { moduleKey: "adkastrat_kajian", displayName: "Hub Kajian & Aksi", isEnabled: true, routePrefix: "/kajian" },
    { moduleKey: "ekraf_store", displayName: "Ekraf Hub & Store", isEnabled: false, routePrefix: "/ekraf" },
    { moduleKey: "minbat_registry", displayName: "Minbat Talent Registry", isEnabled: false, routePrefix: "/minbat" },
    { moduleKey: "kaderisasi_portal", displayName: "Kaderisasi Portal", isEnabled: false, routePrefix: "/kaderisasi" },
    { moduleKey: "sosmas_map", displayName: "Sosmas Impact Map", isEnabled: false, routePrefix: "/sosmas" },
    { moduleKey: "open_data_risdata", displayName: "Open Data Risdata", isEnabled: false, routePrefix: "/open-data" },
  ];

  for (const mod of moduleSeeds) {
    await db
      .insert(featureModules)
      .values({ cabinetId: active.id, ...mod })
      .onConflictDoNothing();
  }

  // Idempotent per (cabinet_id, slug) so reruns never duplicate units.
  const seededUnitBySlug = new Map<string, typeof orgUnits.$inferSelect>();

  for (const unit of SATYA_PRAKARSA_ORG_UNITS) {
    const parentId = unit.parentSlug ? (seededUnitBySlug.get(unit.parentSlug)?.id ?? null) : null;

    let [row] = await db
      .select()
      .from(orgUnits)
      .where(and(eq(orgUnits.cabinetId, active.id), eq(orgUnits.slug, unit.slug)));

    if (!row) {
      await db
        .insert(orgUnits)
        .values({
          cabinetId: active.id,
          parentId,
          slug: unit.slug,
          name: unit.name,
          unitType: unit.unitType,
          tierLevel: unit.tierLevel,
          description: unit.description,
          sortOrder: unit.sortOrder,
          extraMeta: unit.extraMeta ?? {},
        })
        .onConflictDoNothing();

      [row] = await db
        .select()
        .from(orgUnits)
        .where(and(eq(orgUnits.cabinetId, active.id), eq(orgUnits.slug, unit.slug)));
    }

    if (!row) throw new Error(`Failed to seed unit ${unit.slug}`);
    seededUnitBySlug.set(unit.slug, row);

    if (unit.members && unit.members.length > 0) {
      const existingMembers = await db
        .select()
        .from(members)
        .where(eq(members.orgUnitId, row.id));
      if (existingMembers.length === 0) {
        await db.insert(members).values(
          unit.members.map((m) => ({
            orgUnitId: row.id,
            fullName: m.fullName,
            roleTitle: m.roleTitle,
            duties: m.duties,
            sortOrder: m.sortOrder,
          })),
        );
      }
    }
  }

  await db
    .insert(pages)
    .values({
      cabinetId: active.id,
      slug: "beranda",
      title: "Beranda Kabinet Satya Prakarsa 2027",
      blocks: HOME_BLOCKS,
      status: "published",
      publishedAt: new Date(),
    })
    .onConflictDoNothing();

  const venueSeeds = [
    { slug: "aula-rektorat", name: "Aula Rektorat", building: "Gedung Utama", capacity: 300 },
    { slug: "auditorium", name: "Auditorium", building: "Gedung Auditorium", capacity: 500 },
    { slug: "selasar-dsp", name: "Selasar Gedung DSP", building: "Gedung DSP", capacity: 150 },
    { slug: "ruang-rapat-ormawa", name: "Ruang Rapat Ormawa", building: "Student Center", capacity: 40 },
  ];
  for (const v of venueSeeds) {
    await db
      .insert(ormawaVenues)
      .values({ cabinetId: active.id, ...v })
      .onConflictDoNothing();
  }

  const existingRoadmap = await db
    .select()
    .from(roadmapItems)
    .where(eq(roadmapItems.cabinetId, active.id));
  if (existingRoadmap.length === 0) {
    await db.insert(roadmapItems).values([
      { cabinetId: active.id, quarter: 1, phaseLabel: "Triwulan I", title: "Konsolidasi & Pemetaan", description: "Peluncuran portal inti, pemetaan struktur, klinik awal, dan kesiapan Satya Kawal.", status: "in_progress", sortOrder: 1 },
      { cabinetId: active.id, quarter: 2, phaseLabel: "Triwulan II", title: "Akselerasi Advokasi", description: "Operasional penuh Satya Kawal, Prakarsa Temu Jilid I, kajian strategis, dan Satya Report #1.", status: "scheduled", sortOrder: 2 },
      { cabinetId: active.id, quarter: 3, phaseLabel: "Triwulan III", title: "Evaluasi & Penguatan", description: "Satya Report #2, evaluasi UX HIMA/UKM, dan aktivasi modul ekspansi pertama.", status: "scheduled", sortOrder: 3 },
      { cabinetId: active.id, quarter: 4, phaseLabel: "Triwulan IV", title: "Penuntasan & Estafet", description: "Satya Report #3-4, arsip penuh 2027, runbook handover, dan kesiapan cloning cabinet_id 2028.", status: "scheduled", sortOrder: 4 },
    ]);
  }

  const kpiSeeds = [
    { code: "KPI-SLA-KAWAL", label: "Aduan Satya Kawal tertangani <= 3x24 jam", targetValue: 90, currentValue: 0, unit: "%", sourceModule: "satya_kawal" },
    { code: "KPI-PRAKARSA-TEMU", label: "Pelaksanaan forum Prakarsa Temu (kehadiran >= 85%)", targetValue: 2, currentValue: 0, unit: "forum", sourceModule: "prakarsa_temu" },
    { code: "KPI-SATYA-REPORT", label: "Edisi publikasi Satya Report triwulanan", targetValue: 4, currentValue: 0, unit: "edisi", sourceModule: "satya_report" },
    { code: "KPI-KAJIAN-AUDIENSI", label: "Kajian strategis diaudiensikan resmi ke pimpinan kampus", targetValue: 2, currentValue: 0, unit: "kajian", sourceModule: "adkastrat_kajian" },
  ];
  for (const item of kpiSeeds) {
    await db
      .insert(kpis)
      .values({ cabinetId: active.id, ...item })
      .onConflictDoNothing();
  }

  console.log(`Seed complete: active="${active.slug}", predecessor="${predecessor.slug}".`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
