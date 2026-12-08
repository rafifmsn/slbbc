export type AffixPrefix = 'meN-' | 'ber-' | 'di-' | 'peN-';

export interface MorphologyRoot {
  root: string;
  prefixes: AffixPrefix[];
  clue: string;
  symbolUrl?: string;
}

const MEN_EXCEPTIONS: Record<string, string> = {
  punya: 'mempunyai',
  kaji: 'mengkaji',
  cat: 'mengecat',
  bom: 'mengebom',
  pel: 'mengepel',
  lap: 'mengelap',
  tik: 'mengetik',
  las: 'mengelas',
  bor: 'mengebor',
  cek: 'mengecek',
  tes: 'mengetes',
  pak: 'mengepak',
};

const PEN_EXCEPTIONS: Record<string, string> = {
  ajar: 'pelajar',
  kerja: 'pekerja',
  tani: 'petani',
  cat: 'pengecat',
  bom: 'pengebom',
  pel: 'pengepel',
  lap: 'pengelap',
  las: 'pengelas',
  bor: 'pengebor',
};

const BER_EXCEPTIONS: Record<string, string> = {
  ajar: 'belajar',
  kerja: 'bekerja',
  ternak: 'beternak',
};

const VOWELS = new Set(['a', 'i', 'u', 'e', 'o']);

function applyNasalPrefix(base: 'me' | 'pe', rawRoot: string): string {
  const root = rawRoot.trim().toLowerCase();
  const table = base === 'me' ? MEN_EXCEPTIONS : PEN_EXCEPTIONS;
  if (table[root]) return table[root];

  const first = root[0] ?? '';
  const two = root.slice(0, 2);

  if (VOWELS.has(first) || first === 'g' || first === 'h' || two === 'kh') {
    return `${base}ng${root}`;
  }
  if (first === 'k') {
    return `${base}ng${root.slice(1)}`;
  }
  if (first === 'p') {
    return `${base}m${root.slice(1)}`;
  }
  if (first === 'b' || first === 'f' || first === 'v') {
    return `${base}m${root}`;
  }
  if (first === 't') {
    return `${base}n${root.slice(1)}`;
  }
  if (first === 'c' || first === 'd' || first === 'j' || first === 'z') {
    return `${base}n${root}`;
  }
  if (two === 'sy') {
    return `${base}ny${root.slice(2)}`;
  }
  if (first === 's') {
    return `${base}ny${root.slice(1)}`;
  }
  return `${base}${root}`;
}

export function inflectAffix(prefix: AffixPrefix, rawRoot: string): string {
  const root = rawRoot.trim().toLowerCase();
  switch (prefix) {
    case 'meN-':
      return applyNasalPrefix('me', root);
    case 'peN-':
      return applyNasalPrefix('pe', root);
    case 'ber-': {
      if (BER_EXCEPTIONS[root]) return BER_EXCEPTIONS[root];
      if (root.startsWith('r')) return `be${root}`;
      return `ber${root}`;
    }
    case 'di-':
      return `di${root}`;
  }
}

export function buildAffixDistractors(
  prefix: AffixPrefix,
  rawRoot: string,
  correct: string,
): string[] {
  const root = rawRoot.trim().toLowerCase();
  const candidates = new Set<string>();

  if (prefix === 'meN-') {
    candidates.add(`me${root}`);
    candidates.add(`men${root}`);
    candidates.add(`mem${root}`);
    candidates.add(`meng${root}`);
    candidates.add(`meny${root}`);
    if (root.startsWith('k')) candidates.add(`mengk${root.slice(1)}`);
    if (root.startsWith('p')) candidates.add(`memp${root.slice(1)}`);
    if (root.startsWith('t')) candidates.add(`ment${root.slice(1)}`);
    if (root.startsWith('s')) candidates.add(`mens${root.slice(1)}`);
  } else if (prefix === 'peN-') {
    candidates.add(`pe${root}`);
    candidates.add(`pen${root}`);
    candidates.add(`pem${root}`);
    candidates.add(`peng${root}`);
    candidates.add(`peny${root}`);
  } else if (prefix === 'ber-') {
    candidates.add(`ber${root}`);
    candidates.add(`be${root}`);
    candidates.add(`bel${root}`);
    candidates.add(`per${root}`);
  } else if (prefix === 'di-') {
    candidates.add(`di ${root}`);
    candidates.add(`de${root}`);
    candidates.add(`ter${root}`);
    candidates.add(`me${root}`);
  }

  candidates.delete(correct);
  return Array.from(candidates).slice(0, 3);
}

export const MORPHOLOGY_ROOTS: MorphologyRoot[] = [
  { root: 'ajar', prefixes: ['meN-', 'ber-', 'di-', 'peN-'], clue: 'Kegiatan memberi atau menerima ilmu di kelas.' },
  { root: 'ambil', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Memegang lalu membawa suatu benda.' },
  { root: 'angkat', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menaikkan benda ke posisi lebih tinggi.' },
  { root: 'antar', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menemani atau membawa sesuatu sampai tujuan.' },
  { root: 'atur', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menyusun agar rapi dan tertib.' },
  { root: 'baca', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Melihat dan memahami tulisan di buku.', symbolUrl: '/symbols/mulberry/membaca.svg' },
  { root: 'bagi', prefixes: ['meN-', 'ber-', 'di-', 'peN-'], clue: 'Memecah atau memberi sebagian kepada teman.', symbolUrl: '/symbols/mulberry/berbagi.svg' },
  { root: 'bakar', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Memasak atau menyalakan dengan api.' },
  { root: 'balas', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menjawab pesan atau perbuatan orang lain.' },
  { root: 'bangun', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Mendirikan rumah atau bangkit dari tidur.', symbolUrl: '/symbols/mulberry/membangun.svg' },
  { root: 'bantu', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Memberi pertolongan kepada yang membutuhkan.' },
  { root: 'bawa', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Memegang dan memindahkan benda ke tempat lain.', symbolUrl: '/symbols/mulberry/membawa.svg' },
  { root: 'bayar', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menyerahkan uang sebagai pengganti barang.' },
  { root: 'beli', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Memperoleh barang dengan menukar uang.' },
  { root: 'beri', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menyerahkan sesuatu dengan tulus.', symbolUrl: '/symbols/mulberry/memberi.svg' },
  { root: 'bom', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Kata bersuku tunggal yang memakai awalan menge-.' },
  { root: 'bor', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Membuat lubang pada kayu atau tembok.' },
  { root: 'buang', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Melempar sampah ke tempatnya.', symbolUrl: '/symbols/mulberry/membuang.svg' },
  { root: 'buat', prefixes: ['meN-', 'ber-', 'di-', 'peN-'], clue: 'Menciptakan atau mengerjakan suatu karya.' },
  { root: 'buka', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menggerakkan pintu atau buku agar tidak tertutup.', symbolUrl: '/symbols/mulberry/membuka.svg' },
  { root: 'bungkus', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menutup barang dengan kertas atau plastik.' },
  { root: 'cabut', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menarik keluar rumput atau paku dari tempatnya.' },
  { root: 'cari', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Berusaha menemukan barang yang hilang.' },
  { root: 'cat', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Memberi warna pada dinding atau pagar.' },
  { root: 'catat', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menulis informasi penting di buku catatan.' },
  { root: 'cek', prefixes: ['meN-', 'di-'], clue: 'Memeriksa kembali kebenaran suatu hal.' },
  { root: 'cetak', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menghasilkan tulisan atau gambar di kertas.' },
  { root: 'cuci', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Membersihkan baju atau piring dengan air dan sabun.', symbolUrl: '/symbols/mulberry/mencuci.svg' },
  { root: 'cukur', prefixes: ['meN-', 'ber-', 'di-', 'peN-'], clue: 'Memotong rambut atau janggut hingga rapi.' },
  { root: 'daftar', prefixes: ['meN-', 'ber-', 'di-', 'peN-'], clue: 'Mencatatkan nama untuk mengikuti kegiatan.' },
  { root: 'dapat', prefixes: ['meN-', 'di-'], clue: 'Memperoleh atau menerima sesuatu.' },
  { root: 'dengar', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menangkap bunyi atau suara melalui telinga.', symbolUrl: '/symbols/mulberry/mendengar.svg' },
  { root: 'didik', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Membimbing dan mengajar siswa dengan sabar.' },
  { root: 'dorong', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Memberi tenaga ke depan untuk menggerakkan benda.', symbolUrl: '/symbols/mulberry/mendorong.svg' },
  { root: 'dukung', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Memberi semangat dan bantuan kepada teman.' },
  { root: 'eja', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Melafalkan atau menyusun huruf demi huruf menjadi kata.' },
  { root: 'gali', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Membuat lubang di tanah dengan sekop.', symbolUrl: '/symbols/mulberry/menggali.svg' },
  { root: 'gambar', prefixes: ['meN-', 'ber-', 'di-', 'peN-'], clue: 'Membuat coretan bentuk pada kertas.', symbolUrl: '/symbols/mulberry/menggambar.svg' },
  { root: 'ganti', prefixes: ['meN-', 'ber-', 'di-', 'peN-'], clue: 'Menukar dengan yang baru.' },
  { root: 'garis', prefixes: ['meN-', 'ber-', 'di-', 'peN-'], clue: 'Membuat tanda lurus memakai penggaris.' },
  { root: 'goreng', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Memasak makanan dalam minyak panas.' },
  { root: 'gosok', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menggesekkan sikat atau kain berulang kali.' },
  { root: 'gunting', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Memotong kertas atau kain dengan gunting.', symbolUrl: '/symbols/mulberry/menggunting.svg' },
  { root: 'hapus', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menghilangkan coretan pensil atau papan tulis.' },
  { root: 'hias', prefixes: ['meN-', 'ber-', 'di-', 'peN-'], clue: 'Membuat ruangan atau karya tampak lebih indah.' },
  { root: 'hitung', prefixes: ['meN-', 'ber-', 'di-', 'peN-'], clue: 'Menentukan jumlah benda dengan angka.', symbolUrl: '/symbols/mulberry/menghitung.svg' },
  { root: 'ikat', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menyatukan benda menggunakan tali.' },
  { root: 'ikut', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Turut serta dalam kegiatan bersama.' },
  { root: 'isi', prefixes: ['meN-', 'ber-', 'di-', 'peN-'], clue: 'Memasukkan sesuatu ke dalam wadah kosong.' },
  { root: 'jaga', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Melindungi dan mengawasi agar tetap aman.' },
  { root: 'jahit', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menyambung kain memakai jarum dan benang.' },
  { root: 'jalan', prefixes: ['ber-', 'di-'], clue: 'Melangkahkan kaki bergerak maju.', symbolUrl: '/symbols/mulberry/berjalan.svg' },
  { root: 'jawab', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Memberi tanggapan atas pertanyaan guru.' },
  { root: 'jemur', prefixes: ['meN-', 'ber-', 'di-', 'peN-'], clue: 'Mengeringkan pakaian di bawah sinar matahari.' },
  { root: 'jual', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menyerahkan barang dagangan kepada pembeli.' },
  { root: 'kaji', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Mempelajari atau menelaah sesuatu secara mendalam.' },
  { root: 'kawal', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menjaga dan menemani perjalanan.' },
  { root: 'kebun', prefixes: ['ber-'], clue: 'Menanam dan merawat tanaman di lahan kebun.' },
  { root: 'kelola', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Mengatur dan mengurus kegiatan dengan baik.' },
  { root: 'kenal', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Mengetahui nama atau ciri seseorang.' },
  { root: 'kerja', prefixes: ['ber-'], clue: 'Melakukan tugas atau pekerjaan dengan tekun.' },
  { root: 'ketik', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menulis huruf menggunakan papan ketik komputer.' },
  { root: 'kirim', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menyampaikan surat atau paket ke alamat tujuan.' },
  { root: 'kumpul', prefixes: ['meN-', 'ber-', 'di-', 'peN-'], clue: 'Menyatukan benda atau orang di satu tempat.' },
  { root: 'kunci', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menutup rapat pintu dengan anak kunci.' },
  { root: 'kupas', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Membuang kulit buah sebelum dimakan.' },
  { root: 'kurang', prefixes: ['meN-', 'ber-', 'di-', 'peN-'], clue: 'Mengambil sebagian jumlah dari keseluruhan.' },
  { root: 'kutip', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Mengambil atau menyalin kalimat dari buku.' },
  { root: 'lap', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Membersihkan meja atau kaca dengan kain kering.' },
  { root: 'lari', prefixes: ['ber-'], clue: 'Melangkah cepat dengan kedua kaki.', symbolUrl: '/symbols/mulberry/berlari.svg' },
  { root: 'las', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menyambung logam dengan alat pemanas.' },
  { root: 'latih', prefixes: ['meN-', 'ber-', 'di-', 'peN-'], clue: 'Membiasakan diri agar semakin terampil.' },
  { root: 'lempar', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Melontarkan bola menjauh dengan ayunan tangan.' },
  { root: 'lihat', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Mengamati benda atau gambar dengan mata.', symbolUrl: '/symbols/mulberry/melihat.svg' },
  { root: 'lipat', prefixes: ['meN-', 'ber-', 'di-', 'peN-'], clue: 'Menekuk kertas atau baju agar rapi.', symbolUrl: '/symbols/mulberry/melipat.svg' },
  { root: 'lukis', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Membuat gambar indah dengan kuas dan cat.', symbolUrl: '/symbols/mulberry/melukis.svg' },
  { root: 'main', prefixes: ['ber-'], clue: 'Melakukan permainan gembira bersama teman.', symbolUrl: '/symbols/mulberry/bermain.svg' },
  { root: 'masak', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Mengolah bahan makanan hingga matang.', symbolUrl: '/symbols/mulberry/memasak.svg' },
  { root: 'minum', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menelan air atau susu agar tidak haus.', symbolUrl: '/symbols/mulberry/minum.svg' },
  { root: 'minta', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Memohon sesuatu dengan sopan.' },
  { root: 'nyanyi', prefixes: ['meN-', 'ber-', 'di-', 'peN-'], clue: 'Melantunkan lagu dengan nada merdu.', symbolUrl: '/symbols/mulberry/bernyanyi.svg' },
  { root: 'olah', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Memproses bahan mentah menjadi siap pakai.' },
  { root: 'pak', prefixes: ['meN-', 'di-'], clue: 'Membungkus barang ke dalam kotak.' },
  { root: 'pakai', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Mengenakan baju, topi, atau sepatu.' },
  { root: 'paku', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Memukul paku ke kayu agar menempel kuat.' },
  { root: 'panen', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Memetik hasil kebun atau sawah yang sudah matang.' },
  { root: 'panggil', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menyebut nama seseorang agar mendekat.' },
  { root: 'panjat', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Bergerak naik ke atas pohon atau tebing.', symbolUrl: '/symbols/mulberry/memanjat.svg' },
  { root: 'pantau', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Mengamati perkembangan kegiatan secara cermat.' },
  { root: 'pasang', prefixes: ['meN-', 'ber-', 'di-', 'peN-'], clue: 'Menempatkan bagian benda pada tempatnya.' },
  { root: 'pel', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Membersihkan lantai basah dengan kain pel.' },
  { root: 'peluk', prefixes: ['meN-', 'ber-', 'di-', 'peN-'], clue: 'Merangkul dengan penuh kasih sayang.', symbolUrl: '/symbols/mulberry/memeluk.svg' },
  { root: 'petik', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Mengambil buah atau bunga dari tangkainya.' },
  { root: 'pilih', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menentukan satu yang paling tepat.' },
  { root: 'pinjam', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Memakai barang sementara lalu mengembalikannya.' },
  { root: 'potong', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Membelah benda dengan pisau atau gunting.', symbolUrl: '/symbols/mulberry/memotong.svg' },
  { root: 'pukul', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Mengetuk drum atau bola dengan pemukul.' },
  { root: 'punya', prefixes: ['meN-'], clue: 'Memiliki suatu benda atau kemampuan.' },
  { root: 'putar', prefixes: ['meN-', 'ber-', 'di-', 'peN-'], clue: 'Menggerakkan roda atau tombol melingkar.' },
  { root: 'rangkai', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menyusun bunga atau kata menjadi satu kesatuan.' },
  { root: 'rapi', prefixes: ['ber-'], clue: 'Menata penampilan atau meja agar tertib.' },
  { root: 'rawat', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menjaga dan memelihara tanaman atau pasien.' },
  { root: 'renang', prefixes: ['ber-'], clue: 'Meluncur di dalam air dengan tangan dan kaki.', symbolUrl: '/symbols/mulberry/berenang.svg' },
  { root: 'sabun', prefixes: ['meN-', 'di-'], clue: 'Memberi busa sabun saat mencuci tangan.' },
  { root: 'sapa', prefixes: ['meN-', 'ber-', 'di-', 'peN-'], clue: 'Mengucapkan salam ramah saat bertemu teman.' },
  { root: 'sapu', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Membersihkan debu di lantai memakai sapu.', symbolUrl: '/symbols/mulberry/sapu.svg' },
  { root: 'saring', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Memisahkan ampas dari cairan memakai saringan.' },
  { root: 'sebar', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menabur benih di atas tanah kebun.' },
  { root: 'sentuh', prefixes: ['meN-', 'ber-', 'di-', 'peN-'], clue: 'Meraba permukaan benda dengan jari.', symbolUrl: '/symbols/mulberry/menyentuh.svg' },
  { root: 'sikat', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Membersihkan gigi atau sepatu dengan sikat.', symbolUrl: '/symbols/mulberry/menyikat-gigi.svg' },
  { root: 'simpan', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menaruh barang dengan aman di dalam lemari.' },
  { root: 'siram', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menuangkan air ke tanaman agar tumbuh subur.', symbolUrl: '/symbols/mulberry/menyiram.svg' },
  { root: 'susun', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menata balok atau kata dalam urutan yang benar.' },
  { root: 'tani', prefixes: ['ber-', 'peN-'], clue: 'Bercocok tanam padi dan sayur di sawah.' },
  { root: 'tanam', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Memasukkan bibit tanaman ke dalam tanah.' },
  { root: 'tangkap', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menghentikan dan memegang bola yang datang.', symbolUrl: '/symbols/mulberry/menangkap.svg' },
  { root: 'tarik', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menggerakkan benda mendekat ke arah kita.', symbolUrl: '/symbols/mulberry/menarik.svg' },
  { root: 'tatap', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Memandang wajah lawan bicara saat berisyarat.' },
  { root: 'tebak', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Memperkirakan jawaban dari sebuah petunjuk.' },
  { root: 'tendang', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Mendorong bola dengan ayunan kaki.', symbolUrl: '/symbols/mulberry/menendang.svg' },
  { root: 'tengok', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menoleh atau menjenguk teman yang sakit.' },
  { root: 'ternak', prefixes: ['ber-', 'peN-'], clue: 'Memelihara sapi, ayam, atau kambing.' },
  { root: 'tes', prefixes: ['meN-', 'di-'], clue: 'Menguji kemampuan atau alat.' },
  { root: 'tik', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menulis huruf melalui papan ketik.' },
  { root: 'tiup', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Menghembuskan udara untuk mengembangkan balon.', symbolUrl: '/symbols/mulberry/meniup.svg' },
  { root: 'tolong', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Membantu teman yang sedang kesulitan.', symbolUrl: '/symbols/mulberry/menolong.svg' },
  { root: 'tuang', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Mengalirkan air dari teko ke dalam gelas.', symbolUrl: '/symbols/mulberry/menuang.svg' },
  { root: 'tulis', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Membuat huruf dan kata dengan pensil.', symbolUrl: '/symbols/mulberry/menulis.svg' },
  { root: 'tunggu', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Berdiam sabar hingga giliran tiba.', symbolUrl: '/symbols/mulberry/menunggu.svg' },
  { root: 'tunjuk', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Mengarahkan jari ke arah benda.', symbolUrl: '/symbols/mulberry/menunjuk.svg' },
  { root: 'tutup', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Merapatkan pintu atau kotak kembali.', symbolUrl: '/symbols/mulberry/menutup.svg' },
  { root: 'ukur', prefixes: ['meN-', 'di-', 'peN-'], clue: 'Mengetahui panjang benda memakai penggaris.' },
];
