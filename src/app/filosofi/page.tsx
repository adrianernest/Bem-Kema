const LOGO_ELEMENTS = [
  {
    number: "01",
    title: "Kepala elang",
    description: "Ketajaman visi, keberanian bersikap, dan fokus mengawal kepentingan mahasiswa.",
  },
  {
    number: "02",
    title: "Dua tangan menengadah dan menopang",
    description: "Sikap terbuka menyerap aspirasi sekaligus menopang solidaritas seluruh elemen KEMA.",
  },
  {
    number: "03",
    title: "8 helai sayap simetris",
    description: "Sinergi delapan kementerian yang bergerak seimbang dalam satu arah gerak kabinet.",
  },
  {
    number: "04",
    title: "3 permata mahkota",
    description:
      "Lingkar Strategis 3 Pilar (Presiden Mahasiswa, Wakil Presiden Mahasiswa, dan Sekretaris Jenderal) sebagai penjaga arah dan kualitas keputusan.",
  },
];

export default function FilosofiPage() {
  return (
    <div className="space-y-12">
      <header className="max-w-3xl space-y-2.5 border-b border-[var(--cabinet-border)] pb-8">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--cabinet-text)] sm:text-4xl">
          Filosofi Kabinet Satya Prakarsa
        </h1>
        <p className="text-sm leading-relaxed text-[var(--cabinet-text-muted)] sm:text-base">
          Estafet kepengurusan dari Kabinet Jagaddhita Raksa (2026) menuju tata kelola yang
          transparan, terukur, dan dapat diteruskan periode berikutnya tanpa merombak sistem.
        </p>
      </header>

      <section className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div className="border-t-2 border-[var(--cabinet-primary)] pt-4">
          <h2 className="text-2xl font-bold text-[var(--cabinet-text)]">Satya</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--cabinet-text-muted)]">
            Komitmen atas kejujuran, integritas, dan kesetiaan menjalankan amanah mahasiswa secara
            terbuka dan dapat diaudit.
          </p>
        </div>
        <div className="border-t-2 border-[var(--cabinet-border-strong)] pt-4">
          <h2 className="text-2xl font-bold text-[var(--cabinet-text)]">Prakarsa</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--cabinet-text-muted)]">
            Inisiatif nyata dan langkah awal yang terukur untuk menjawab persoalan fasilitas,
            akademik, kesejahteraan, dan ekosistem ormawa.
          </p>
        </div>
      </section>

      <section className="space-y-5">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold text-[var(--cabinet-text)]">
            Empat elemen logo utama
          </h2>
          <p className="mt-1.5 text-sm text-[var(--cabinet-text-muted)]">
            Logo organisasi BEM KEMA TUP sudah terpasang di header dan diagram portal. Aset gambar
            logo khusus Kabinet Satya Prakarsa (empat elemen di bawah ini) belum diunggah.
          </p>
        </div>
        <ol className="grid grid-cols-1 gap-x-10 gap-y-6 sm:grid-cols-2">
          {LOGO_ELEMENTS.map((el) => (
            <li key={el.number} className="border-t border-[var(--cabinet-border)] pt-4">
              <span className="text-xs font-bold tabular-nums text-[var(--cabinet-primary)]">
                {el.number}
              </span>
              <h3 className="mt-1 text-base font-bold text-[var(--cabinet-text)]">{el.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--cabinet-text-muted)]">
                {el.description}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
