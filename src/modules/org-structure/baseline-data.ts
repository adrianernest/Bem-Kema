import { buildOrgTree, type FlatOrgUnit, type OrgUnitExtraMeta, type OrgUnitNode } from "./tree";

export interface BaselineUnitSeed {
  slug: string;
  parentSlug: string | null;
  name: string;
  unitType: FlatOrgUnit["unitType"];
  tierLevel: number;
  description: string | null;
  sortOrder: number;
  extraMeta?: OrgUnitExtraMeta;
  members?: {
    fullName: string;
    roleTitle: string;
    duties: string[];
    sortOrder: number;
  }[];
}

// Only individuals named in the PRD have populated names; leave others empty for admin entry.
export const SATYA_PRAKARSA_ORG_UNITS: BaselineUnitSeed[] = [
  {
    slug: "lingkar-3-pilar",
    parentSlug: null,
    name: "Lingkar Strategis 3 Pilar",
    unitType: "pilar",
    tierLevel: 1,
    description: null,
    sortOrder: 1,
    extraMeta: { shortLabel: "3 Pilar" },
    members: [
      {
        fullName: "Adrian Ernest Troy Rawung",
        roleTitle: "Presiden Mahasiswa",
        duties: [
          "Memimpin arah kebijakan strategis Kabinet Satya Prakarsa.",
          "Menjadi representasi resmi KEMA Telkom University Purwokerto.",
          "Mengesahkan sikap resmi eksternal dan Satya Report bersama jajaran 3 Pilar & Bendahara Umum.",
        ],
        sortOrder: 1,
      },
      {
        fullName: "Yazid ‘Ulya Daud Lubis",
        roleTitle: "Wakil Presiden Mahasiswa",
        duties: [
          "Mengawal stabilitas internal kabinet dan eskalasi SLA Satya Kawal.",
          "Mengkoordinasikan lintas kemenkoan agar program selaras dengan roadmap.",
          "Mendampingi Presiden Mahasiswa dalam pengambilan keputusan strategis.",
        ],
        sortOrder: 2,
      },
      {
        fullName: "Syahmad Diar Muhemin",
        roleTitle: "Sekretaris Jenderal",
        duties: [
          "Menjaga disiplin tata kelola, administrasi, dan alur birokrasi internal.",
          "Mengkoordinasikan eksekutor tata kelola (Sekretaris Kabinet 1 dan 2, Bendahara Umum, serta Bendahara Kabinet).",
          "Memastikan standar dokumentasi dan kesiapan estafet lintas periode.",
        ],
        sortOrder: 3,
      },
    ],
  },
  // Tier 2: eksekutor tata kelola
  {
    slug: "sekretaris-kabinet-1",
    parentSlug: "lingkar-3-pilar",
    name: "Sekretaris Kabinet 1",
    unitType: "eksekutor",
    tierLevel: 2,
    description: "Pengelolaan administrasi, persuratan, dan arsip SOP internal kabinet.",
    sortOrder: 10,
    extraMeta: { shortLabel: "Sekretaris Kabinet 1" },
  },
  {
    slug: "sekretaris-kabinet-2",
    parentSlug: "lingkar-3-pilar",
    name: "Sekretaris Kabinet 2",
    unitType: "eksekutor",
    tierLevel: 2,
    description: "Protokoler, pengelolaan master kalender anti-bentrok, dan notulensi rapat.",
    sortOrder: 11,
    extraMeta: { shortLabel: "Sekretaris Kabinet 2" },
  },
  {
    slug: "bendahara-umum",
    parentSlug: "lingkar-3-pilar",
    name: "Bendahara Umum",
    unitType: "eksekutor",
    tierLevel: 2,
    description: "Tata kelola keuangan utama serta pengesahan data anggaran Satya Report.",
    sortOrder: 12,
    extraMeta: { shortLabel: "Bendahara Umum" },
  },
  {
    slug: "bendahara-kabinet",
    parentSlug: "lingkar-3-pilar",
    name: "Bendahara Kabinet",
    unitType: "eksekutor",
    tierLevel: 2,
    description: "Realisasi dan pencatatan operasional anggaran harian kabinet.",
    sortOrder: 13,
    extraMeta: { shortLabel: "Bendahara Kabinet" },
  },
  // Tier 3: kemenkoan
  {
    slug: "kemenkoan-psdm",
    parentSlug: "lingkar-3-pilar",
    name: "Kemenkoan PSDM",
    unitType: "kemenkoan",
    tierLevel: 3,
    description: "Pengembangan Sumber Daya Mahasiswa, minat & bakat, serta ekonomi kreatif.",
    sortOrder: 20,
    extraMeta: { shortLabel: "PSDM" },
  },
  {
    slug: "kemenkoan-relasi-publik",
    parentSlug: "lingkar-3-pilar",
    name: "Kemenkoan Relasi Publik",
    unitType: "kemenkoan",
    tierLevel: 3,
    description:
      "Harmonisasi internal ormawa, relasi eksternal & pengabdian sosial masyarakat, serta advokasi strategis.",
    sortOrder: 21,
    extraMeta: { shortLabel: "Relasi Publik" },
  },
  {
    slug: "kemenkoan-riset-media",
    parentSlug: "lingkar-3-pilar",
    name: "Kemenkoan Riset & Media",
    unitType: "kemenkoan",
    tierLevel: 3,
    description: "Riset berbasis data, komunikasi publik, dan pengelolaan kanal informasi digital.",
    sortOrder: 22,
    extraMeta: { shortLabel: "Riset & Media" },
  },
  // Tier 4: kementerian (3, 3, 2)
  {
    slug: "kementerian-kaderisasi",
    parentSlug: "kemenkoan-psdm",
    name: "Kementerian Kaderisasi",
    unitType: "kementerian",
    tierLevel: 4,
    description:
      "Pengelolaan alur kaderisasi, open recruitment, pemantauan keaktifan, dan kesehatan internal fungsionaris.",
    sortOrder: 31,
    extraMeta: { shortLabel: "Kaderisasi" },
  },
  {
    slug: "kementerian-minat-bakat",
    parentSlug: "kemenkoan-psdm",
    name: "Kementerian Minat & Bakat",
    unitType: "kementerian",
    tierLevel: 4,
    description:
      "Pengembangan talenta lintas prodi, pendataan prestasi delegasi lomba, dan apresiasi mahasiswa.",
    sortOrder: 32,
    extraMeta: { shortLabel: "Minat & Bakat" },
  },
  {
    slug: "kementerian-ekonomi-kreatif",
    parentSlug: "kemenkoan-psdm",
    name: "Kementerian Ekonomi Kreatif",
    unitType: "kementerian",
    tierLevel: 4,
    description:
      "Penguatan kemandirian ekonomi kabinet, pengelolaan merchandise, serta kemitraan media partner dan sponsorship.",
    sortOrder: 33,
    extraMeta: { shortLabel: "Ekonomi Kreatif" },
  },
  {
    slug: "kementerian-dalam-negeri",
    parentSlug: "kemenkoan-relasi-publik",
    name: "Kementerian Dalam Negeri",
    unitType: "kementerian",
    tierLevel: 4,
    description:
      "Penyelenggaraan Prakarsa Temu (klinik proposal/LPJ & forum sinkronisasi HIMA/UKM) serta harmonisasi ekosistem ormawa.",
    sortOrder: 34,
    extraMeta: {
      shortLabel: "Dalam Negeri",
      relatedLinks: [{ label: "Prakarsa Temu", href: "/prakarsa-temu" }],
    },
  },
  {
    slug: "kementerian-luar-negeri",
    parentSlug: "kemenkoan-relasi-publik",
    name: "Kementerian Luar Negeri",
    unitType: "kementerian",
    tierLevel: 4,
    description:
      "Pengelolaan relasi eksternal kampus dan integrasi fungsi Sosial Masyarakat.",
    sortOrder: 35,
    extraMeta: { shortLabel: "Luar Negeri" },
  },
  {
    slug: "kementerian-adkastrat",
    parentSlug: "kemenkoan-relasi-publik",
    name: "Kementerian Advokasi & Kajian Strategis",
    unitType: "kementerian",
    tierLevel: 4,
    description:
      "Advokasi dan Kesejahteraan Mahasiswa internal & operasional Satya Kawal (SLA ≤ 3×24 jam), serta alur eksternal: kajian daerah/nasional → konsolidasi BEM Banyumas Raya → turun aksi.",
    sortOrder: 36,
    extraMeta: {
      shortLabel: "Advokasi & Kajian Strategis",
      relatedLinks: [
        { label: "Satya Kawal", href: "/satya-kawal" },
        { label: "Hub Kajian & Aksi", href: "/kajian" },
      ],
    },
  },
  {
    slug: "kementerian-riset-data",
    parentSlug: "kemenkoan-riset-media",
    name: "Kementerian Riset & Data",
    unitType: "kementerian",
    tierLevel: 4,
    description:
      "Survei fasilitas kampus, pengolahan data pendukung kajian strategis, dan fondasi portal Open Data.",
    sortOrder: 37,
    extraMeta: { shortLabel: "Riset & Data" },
  },
  {
    slug: "kementerian-kominfo",
    parentSlug: "kemenkoan-riset-media",
    name: "Kementerian Komunikasi & Informasi",
    unitType: "kementerian",
    tierLevel: 4,
    description:
      "Publikasi informasi resmi, identitas visual kabinet, serta pengelolaan kanal digital BEM KEMA TUP.",
    sortOrder: 38,
    extraMeta: { shortLabel: "Komunikasi & Informasi" },
  },
];

export function buildBaselineOrgTree(): OrgUnitNode[] {
  const idBySlug = new Map<string, string>();
  for (const unit of SATYA_PRAKARSA_ORG_UNITS) {
    idBySlug.set(unit.slug, `baseline-${unit.slug}`);
  }

  const flat: FlatOrgUnit[] = SATYA_PRAKARSA_ORG_UNITS.map((unit) => ({
    id: idBySlug.get(unit.slug)!,
    parentId: unit.parentSlug ? (idBySlug.get(unit.parentSlug) ?? null) : null,
    slug: unit.slug,
    name: unit.name,
    unitType: unit.unitType,
    tierLevel: unit.tierLevel,
    description: unit.description,
    sortOrder: unit.sortOrder,
    isActive: true,
    extraMeta: unit.extraMeta,
    members: (unit.members ?? []).map((m, idx) => ({
      id: `baseline-${unit.slug}-m-${idx + 1}`,
      fullName: m.fullName,
      roleTitle: m.roleTitle,
      duties: m.duties,
      sortOrder: m.sortOrder,
    })),
  }));

  return buildOrgTree(flat);
}
