import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import Modal from './Modal';

const DAFTAR_FAQ = [
  {
    id: 'akses-tanpa-login',
    tanya: 'Apakah anggota perlu masuk (login) untuk melihat informasi kelas?',
    jawab:
      'Tidak. Seluruh anggota kelas dapat langsung melihat jadwal, tugas, materi, daftar kelompok yang sudah dikunci, dan rekap kas tanpa masuk. Halaman masuk hanya untuk pengurus (Ketua Kelas, PJ Mata Kuliah, dan Bendahara).',
  },
  {
    id: 'lupa-sandi',
    tanya: 'Bagaimana jika pengurus lupa kata sandi atau akun terkunci?',
    jawab:
      'Hubungi Ketua Kelas untuk melakukan reset kata sandi melalui menu Profile dan Anggota → tab Pengurus → tombol Reset Sandi. Reset ini juga membuka akun yang terkunci akibat lima kali percobaan masuk gagal. Jika Ketua Kelas sendiri yang lupa kata sandi, hubungi pengelola sistem.',
  },
  {
    id: 'tandai-selesai',
    tanya: 'Kenapa status "Tandai Selesai" tugas tidak muncul di perangkat lain?',
    jawab:
      'Status Tandai Selesai dan tanda notifikasi sudah dilihat disimpan secara lokal di peramban perangkat Anda masing-masing agar setiap anggota memiliki catatan pribadi tanpa perlu akun.',
  },
  {
    id: 'data-anggota',
    tanya: 'Kenapa di daftar Anggota hanya tampil NPM, Nama, dan Status?',
    jawab:
      'Demi menjaga privasi data pribadi mahasiswa, KelasKu hanya menyimpan data identitas akademik dasar (NPM, nama, dan status keaktifan) tanpa menyimpan maupun menampilkan email dan nomor HP.',
  },
  {
    id: 'hak-akses-pengurus',
    tanya: 'Apa perbedaan tugas Ketua Kelas, PJ Mata Kuliah, dan Bendahara?',
    jawab:
      'Ketua Kelas mengelola data mahasiswa, mata kuliah, mereset kata sandi pengurus, serta membantu tugas/materi/kelompok di semua mata kuliah. PJ Mata Kuliah hanya mengelola tugas, materi, dan kelompok pada mata kuliah miliknya. Bendahara mengelola saldo awal, iuran anggota, dan transaksi kas kelas.',
  },
  {
    id: 'kelompok-terkunci',
    tanya: 'Kenapa hasil pembagian kelompok yang sudah dikunci tidak bisa langsung diacak ulang?',
    jawab:
      'Selama berstatus Terkunci, hasil kelompok bersifat final dan dapat dilihat seluruh anggota kelas. Bila perlu diacak ulang, PJ Mata Kuliah terkait atau Ketua Kelas harus menekan tombol Buka Kunci terlebih dahulu.',
  },
  {
    id: 'loading-awal',
    tanya: 'Kenapa muatan pertama kali terkadang terasa agak lambat?',
    jawab:
      'Server backend sedang aktif kembali setelah periode tanpa akses (cold start). Tunggu beberapa detik hingga pemberitahuan penyiapan server selesai dan data akan tampil otomatis.',
  },
];

// eslint-disable-next-line react/prop-types
function ModalFaq({ open, onClose }) {
  const [idTerbuka, setIdTerbuka] = useState(DAFTAR_FAQ[0].id);

  function toggleItem(id) {
    setIdTerbuka((sebelum) => (sebelum === id ? null : id));
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Bantuan & FAQ KelasKu"
      panelClassName="max-w-sm p-4 sm:max-w-lg sm:p-6"
    >
      <div className="space-y-3 sm:space-y-4">
        <p className="text-xs text-neutral-500">
          Panduan singkat penggunaan fitur dan jawaban atas pertanyaan yang sering diajukan.
        </p>

        <div className="max-h-[35vh] space-y-2 overflow-y-auto pr-1 sm:max-h-[60vh]">
          {DAFTAR_FAQ.map((item) => {
            const terbuka = idTerbuka === item.id;
            return (
              <div key={item.id} className="rounded-lg border border-neutral-200 bg-white">
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={terbuka}
                  className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left text-sm font-medium text-neutral-900 hover:bg-neutral-50"
                >
                  <span>{item.tanya}</span>
                  {terbuka ? (
                    <ChevronUp size={16} className="shrink-0 text-primary-500" />
                  ) : (
                    <ChevronDown size={16} className="shrink-0 text-neutral-400" />
                  )}
                </button>
                {terbuka && (
                  <p className="border-t border-neutral-100 px-3.5 py-2.5 text-xs leading-relaxed text-neutral-600">
                    {item.jawab}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex justify-end border-t border-neutral-200 pt-2.5 sm:pt-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-md bg-primary-500 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600"
          >
            Tutup
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default ModalFaq;
