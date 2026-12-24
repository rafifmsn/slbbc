import type { LearningLevel } from '../belajar/levels';
import type { NumerasiExercise, NumerasiShape, NumerasiTopic, NumerasiTopicKind } from './types';

function createRng(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function formatRupiah(amount: number): string {
  return `Rp${amount.toLocaleString('id-ID')}`;
}

function uniqueNumberChoices(
  answer: number,
  offsets: number[],
  rng: () => number,
  minVal: number = 0,
  formatter: (n: number) => string = (n) => String(n),
): string[] {
  const set = new Set<number>([answer]);
  for (const off of shuffle(offsets, rng)) {
    const candidate = answer + off;
    if (candidate >= minVal && candidate !== answer) {
      set.add(candidate);
    }
    if (set.size >= 4) break;
  }
  let step = 1;
  while (set.size < 4) {
    const candidate = answer + step;
    if (candidate >= minVal) set.add(candidate);
    step++;
  }
  return shuffle(Array.from(set).map(formatter), rng);
}

const SHOP_ITEMS = [
  { name: 'Buku Tulis', price: 5000 },
  { name: 'Pensil', price: 2000 },
  { name: 'Penghapus', price: 1500 },
  { name: 'Penggaris', price: 3000 },
  { name: 'Roti', price: 4000 },
  { name: 'Susu Kotak', price: 6000 },
  { name: 'Jus Buah', price: 8000 },
  { name: 'Tas Pensil', price: 12000 },
  { name: 'Kaos Kaki', price: 15000 },
  { name: 'Botol Minum', price: 20000 },
  { name: 'Kemeja', price: 40000 },
  { name: 'Sepatu', price: 80000 },
] as const;

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'] as const;
const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
] as const;

const SHAPE_NAMES: Record<NumerasiShape, string> = {
  kubus: 'Kubus',
  balok: 'Balok',
  bola: 'Bola',
  persegi: 'Persegi',
  persegi_panjang: 'Persegi Panjang',
  segitiga: 'Segitiga',
  lingkaran: 'Lingkaran',
  tabung: 'Tabung',
  kerucut: 'Kerucut',
};

function genDasarBilangan(rng: () => number, idx: number): NumerasiExercise {
  const variant = idx % 3;
  if (variant === 0) {
    const count = randInt(rng, 3, 18);
    return {
      id: `num:dasar:count:${count}:${idx}`,
      topic: 'bilangan',
      level: 'dasar',
      skillId: 'num:bilangan',
      promptText: 'Hitung jumlah lingkaran pada kotak di atas!',
      visual: { type: 'counters', count, label: 'Hitung semua lingkaran' },
      answer: String(count),
      choices: uniqueNumberChoices(count, [-2, -1, 1, 2, 3], rng, 1),
      hints: [
        'Petunjuk 1: Hitung pelan dari kiri ke kanan baris demi baris.',
        `Petunjuk 2: Jumlahnya berada di antara ${Math.max(1, count - 2)} dan ${count + 2}.`,
      ],
      explanation: `Jumlah seluruh lingkaran pada kotak adalah ${count}.`,
    };
  }

  if (variant === 1) {
    const a = randInt(rng, 1, 5);
    const b = randInt(rng, 1, 10 - a);
    const sum = a + b;
    return {
      id: `num:dasar:add:${a}+${b}:${idx}`,
      topic: 'bilangan',
      level: 'dasar',
      skillId: 'num:bilangan',
      promptText: `Berapa hasil penjumlahan ${a} + ${b}?`,
      visual: { type: 'counters', count: a, secondCount: b, operator: '+' },
      answer: String(sum),
      choices: uniqueNumberChoices(sum, [-2, -1, 1, 2, 3], rng, 1),
      hints: [
        `Petunjuk 1: Gabungkan ${a} lingkaran ungu dengan ${b} lingkaran hijau.`,
        `Petunjuk 2: Mulai dari ${a}, lalu lanjut hitung ${b} langkah ke atas.`,
      ],
      explanation: `${a} + ${b} = ${sum}.`,
    };
  }

  const start = randInt(rng, 2, 16);
  const answer = start + 1;
  return {
    id: `num:dasar:order:${start}:${idx}`,
    topic: 'bilangan',
    level: 'dasar',
    skillId: 'num:bilangan',
    promptText: `Urutan bilangan yang tepat setelah ${start - 1}, ${start}, ... adalah?`,
    answer: String(answer),
    choices: uniqueNumberChoices(answer, [-2, 1, 2, 3], rng, 1),
    hints: [
      `Petunjuk 1: Bilangan bertambah 1 setiap langkah.`,
      `Petunjuk 2: Satu angka setelah ${start} adalah ${answer}.`,
    ],
    explanation: `Urutan bilangan yang benar adalah ${start - 1}, ${start}, ${answer}.`,
  };
}

function genDasarUang(rng: () => number, idx: number): NumerasiExercise {
  const denoms = [500, 1000, 2000, 5000, 10000];
  const val = pick(denoms, rng);
  const distractors = shuffle(
    denoms.filter((d) => d !== val),
    rng,
  ).slice(0, 3);
  return {
    id: `num:dasar:uang:${val}:${idx}`,
    topic: 'uang',
    level: 'dasar',
    skillId: 'num:uang',
    promptText: 'Berapa nilai mata uang Rupiah pada gambar di atas?',
    visual: { type: 'rupiah', denominations: [val], caption: 'Amati angka pada uang' },
    answer: formatRupiah(val),
    choices: shuffle([val, ...distractors].map(formatRupiah), rng),
    hints: [
      'Petunjuk 1: Baca angka yang tertulis di bagian tengah uang.',
      `Petunjuk 2: Nilainya dimulai dengan angka ${String(val)[0]}.`,
    ],
    explanation: `Gambar tersebut menunjukkan uang senilai ${formatRupiah(val)}.`,
  };
}

function genDasarUkur(rng: () => number, idx: number): NumerasiExercise {
  const modes: Array<{ mode: 'length' | 'height' | 'size'; qHigh: string; qLow: string }> = [
    { mode: 'length', qHigh: 'Pita mana yang lebih PANJANG?', qLow: 'Pita mana yang lebih PENDEK?' },
    { mode: 'height', qHigh: 'Menara mana yang lebih TINGGI?', qLow: 'Menara mana yang lebih RENDAH?' },
    { mode: 'size', qHigh: 'Bola mana yang lebih BESAR?', qLow: 'Bola mana yang lebih KECIL?' },
  ];
  const spec = modes[idx % modes.length];
  const askHigh = rng() < 0.5;
  const leftVal = randInt(rng, 30, 85);
  let rightVal = randInt(rng, 30, 85);
  if (Math.abs(leftVal - rightVal) < 20) {
    rightVal = leftVal > 55 ? leftVal - 30 : leftVal + 30;
  }
  const leftWins = askHigh ? leftVal > rightVal : leftVal < rightVal;
  const answer = leftWins ? 'A (Kiri)' : 'B (Kanan)';

  return {
    id: `num:dasar:ukur:${spec.mode}:${leftVal}-${rightVal}:${idx}`,
    topic: 'ukur',
    level: 'dasar',
    skillId: 'num:ukur',
    promptText: askHigh ? spec.qHigh : spec.qLow,
    visual: {
      type: 'compare',
      leftLabel: 'A (Kiri)',
      leftValue: leftVal,
      rightLabel: 'B (Kanan)',
      rightValue: rightVal,
      mode: spec.mode,
    },
    answer,
    choices: ['A (Kiri)', 'B (Kanan)', 'Sama persis', 'Tidak bisa dibandingkan'],
    hints: [
      'Petunjuk 1: Bandingkan ukuran benda A di kiri dengan benda B di kanan.',
      `Petunjuk 2: Fokus pada kata kunci "${askHigh ? 'lebih besar/tinggi/panjang' : 'lebih kecil/rendah/pendek'}".`,
    ],
    explanation: `Berdasarkan gambar, yang tepat adalah ${answer}.`,
  };
}

function genDasarBentuk(rng: () => number, idx: number): NumerasiExercise {
  const pool: NumerasiShape[] = ['kubus', 'balok', 'bola'];
  const target = pool[idx % pool.length];
  const distractors: NumerasiShape[] = ['kubus', 'balok', 'bola', 'tabung'].filter((s) => s !== target) as NumerasiShape[];
  return {
    id: `num:dasar:bentuk:${target}:${idx}`,
    topic: 'bentuk',
    level: 'dasar',
    skillId: 'num:bentuk',
    promptText: 'Apa nama bangun ruang pada gambar di atas?',
    visual: { type: 'geometry', shape: target },
    answer: SHAPE_NAMES[target],
    choices: shuffle([SHAPE_NAMES[target], ...distractors.slice(0, 3).map((s) => SHAPE_NAMES[s])], rng),
    hints: [
      target === 'bola'
        ? 'Petunjuk 1: Bentuknya bulat tanpa sudut seperti bola sepak.'
        : target === 'kubus'
          ? 'Petunjuk 1: Semua sisinya berbentuk kotak sama besar seperti dadu.'
          : 'Petunjuk 1: Bentuknya kotak memanjang seperti kotak sepatu.',
      `Petunjuk 2: Nama bangun ruang ini diawali huruf "${SHAPE_NAMES[target][0]}".`,
    ],
    explanation: `Bangun ruang pada gambar adalah ${SHAPE_NAMES[target]}.`,
  };
}

function genSdlbBilangan(rng: () => number, idx: number): NumerasiExercise {
  const variant = idx % 3;
  if (variant === 0) {
    const tens = randInt(rng, 1, 8);
    const ones = randInt(rng, 1, 9);
    const num = tens * 10 + ones;
    const askTens = rng() < 0.5;
    const answer = askTens ? String(tens) : String(ones);
    return {
      id: `num:sdlb:place:${num}:${askTens ? 'p' : 's'}:${idx}`,
      topic: 'bilangan',
      level: 'sdlb',
      skillId: 'num:bilangan',
      promptText: askTens
        ? `Pada bilangan ${num}, angka berapa yang menempati nilai PULUHAN?`
        : `Pada bilangan ${num}, angka berapa yang menempati nilai SATUAN?`,
      answer,
      choices: uniqueNumberChoices(Number(answer), [-2, -1, 1, 2, 3], rng, 0),
      hints: [
        'Petunjuk 1: Angka di depan (kiri) adalah puluhan, angka di belakang (kanan) adalah satuan.',
        `Petunjuk 2: ${num} terdiri dari ${tens} puluhan dan ${ones} satuan.`,
      ],
      explanation: `Pada bilangan ${num}, puluhan = ${tens} dan satuan = ${ones}.`,
    };
  }

  if (variant === 1) {
    const a = randInt(rng, 12, 32);
    const b = randInt(rng, 5, 50 - a);
    const sum = a + b;
    return {
      id: `num:sdlb:add:${a}+${b}:${idx}`,
      topic: 'bilangan',
      level: 'sdlb',
      skillId: 'num:bilangan',
      promptText: `Hitung hasil penjumlahan: ${a} + ${b} = ...`,
      answer: String(sum),
      choices: uniqueNumberChoices(sum, [-10, -2, -1, 1, 2, 10], rng, 1),
      hints: [
        'Petunjuk 1: Jumlahkan angka satuan terlebih dahulu, lalu puluhan.',
        `Petunjuk 2: Hasilnya lebih besar dari ${a} dan kurang dari ${sum + 5}.`,
      ],
      explanation: `${a} + ${b} = ${sum}.`,
    };
  }

  const a = randInt(rng, 20, 50);
  const b = randInt(rng, 5, a - 4);
  const diff = a - b;
  return {
    id: `num:sdlb:sub:${a}-${b}:${idx}`,
    topic: 'bilangan',
    level: 'sdlb',
    skillId: 'num:bilangan',
    promptText: `Hitung hasil pengurangan: ${a} - ${b} = ...`,
    answer: String(diff),
    choices: uniqueNumberChoices(diff, [-5, -2, -1, 1, 2, 5], rng, 1),
    hints: [
      'Petunjuk 1: Kurangkan angka satuan, lalu angka puluhan.',
      `Petunjuk 2: Untuk mengecek, hasil + ${b} harus sama dengan ${a}.`,
    ],
    explanation: `${a} - ${b} = ${diff}.`,
  };
}

function genSdlbUang(rng: () => number, idx: number): NumerasiExercise {
  const pool = [500, 1000, 2000, 5000, 10000, 20000];
  const noteCount = randInt(rng, 2, 4);
  const denoms: number[] = [];
  let runningTotal = 0;
  for (let i = 0; i < noteCount; i++) {
    const remainingBudget = 50000 - runningTotal;
    const validNotes = pool.filter((d) => d <= remainingBudget);
    if (!validNotes.length) break;
    const chosen = pick(validNotes, rng);
    denoms.push(chosen);
    runningTotal += chosen;
  }
  denoms.sort((a, b) => b - a);
  const total = denoms.reduce((a, b) => a + b, 0);
  return {
    id: `num:sdlb:uang:${denoms.join('-')}:${idx}`,
    topic: 'uang',
    level: 'sdlb',
    skillId: 'num:uang',
    promptText: 'Berapa jumlah total uang Rupiah pada gambar di atas?',
    visual: { type: 'rupiah', denominations: denoms, caption: 'Jumlahkan semua pecahan uang' },
    answer: formatRupiah(total),
    choices: uniqueNumberChoices(total, [-5000, -2000, -1000, 1000, 2000, 5000], rng, 500, formatRupiah),
    hints: [
      'Petunjuk 1: Jumlahkan nilai uang dari pecahan terbesar ke terkecil.',
      `Petunjuk 2: Pecahan yang ada: ${denoms.map(formatRupiah).join(' + ')}.`,
    ],
    explanation: `${denoms.map(formatRupiah).join(' + ')} = ${formatRupiah(total)}.`,
  };
}

function genSdlbUkur(rng: () => number, idx: number): NumerasiExercise {
  if (idx % 2 === 0) {
    const hours = randInt(rng, 1, 12);
    const minutes = pick([0, 15, 30, 45], rng);
    const fmt = (h: number, m: number) => `${String(h).padStart(2, '0')}.${String(m).padStart(2, '0')}`;
    const answer = fmt(hours, minutes);
    const otherTimes = new Set<string>([answer]);
    const candidates = [
      fmt((hours % 12) + 1, minutes),
      fmt(hours, (minutes + 15) % 60),
      fmt(hours, (minutes + 30) % 60),
      fmt(hours === 1 ? 12 : hours - 1, minutes),
    ];
    for (const c of candidates) {
      if (otherTimes.size < 4) otherTimes.add(c);
    }
    return {
      id: `num:sdlb:clock:${hours}-${minutes}:${idx}`,
      topic: 'ukur',
      level: 'sdlb',
      skillId: 'num:ukur',
      promptText: 'Pukul berapa yang ditunjukkan oleh jam analog di atas?',
      visual: { type: 'clock', hours, minutes },
      answer,
      choices: shuffle(Array.from(otherTimes), rng),
      hints: [
        'Petunjuk 1: Jarum pendek menunjuk angka JAM, jarum panjang menunjuk MENIT.',
        `Petunjuk 2: Jarum pendek di angka ${hours}, jarum panjang menunjuk ${minutes} menit.`,
      ],
      explanation: `Jam analog tersebut menunjukkan pukul ${answer}.`,
    };
  }

  const askDay = rng() < 0.5;
  if (askDay) {
    const dayIdx = randInt(rng, 0, 5);
    const answer = DAYS[dayIdx + 1];
    const distractors = shuffle(
      DAYS.filter((d) => d !== answer && d !== DAYS[dayIdx]),
      rng,
    ).slice(0, 3);
    return {
      id: `num:sdlb:day:${dayIdx}:${idx}`,
      topic: 'ukur',
      level: 'sdlb',
      skillId: 'num:ukur',
      promptText: `Jika hari ini hari ${DAYS[dayIdx]}, maka besok adalah hari ...`,
      answer,
      choices: shuffle([answer, ...distractors], rng),
      hints: [
        'Petunjuk 1: Urutan hari: Senin, Selasa, Rabu, Kamis, Jumat, Sabtu, Minggu.',
        `Petunjuk 2: Satu hari setelah ${DAYS[dayIdx]} adalah ${answer}.`,
      ],
      explanation: `Setelah hari ${DAYS[dayIdx]} adalah hari ${answer}.`,
    };
  }

  const mIdx = randInt(rng, 0, 10);
  const answer = MONTHS[mIdx + 1];
  const distractors = shuffle(
    MONTHS.filter((m) => m !== answer && m !== MONTHS[mIdx]),
    rng,
  ).slice(0, 3);
  return {
    id: `num:sdlb:month:${mIdx}:${idx}`,
    topic: 'ukur',
    level: 'sdlb',
    skillId: 'num:ukur',
    promptText: `Bulan apa yang datang tepat setelah bulan ${MONTHS[mIdx]}?`,
    answer,
    choices: shuffle([answer, ...distractors], rng),
    hints: [
      `Petunjuk 1: ${MONTHS[mIdx]} adalah bulan ke-${mIdx + 1}.`,
      `Petunjuk 2: Nama bulan berikutnya diawali huruf "${answer[0]}".`,
    ],
    explanation: `Bulan setelah ${MONTHS[mIdx]} adalah ${answer}.`,
  };
}

function genSdlbBentuk(rng: () => number, idx: number): NumerasiExercise {
  if (idx % 2 === 0) {
    const pool: NumerasiShape[] = ['persegi', 'persegi_panjang', 'segitiga', 'lingkaran', 'tabung', 'kerucut'];
    const target = pool[(idx + randInt(rng, 0, pool.length - 1)) % pool.length];
    const distractors = shuffle(
      pool.filter((s) => s !== target),
      rng,
    ).slice(0, 3);
    return {
      id: `num:sdlb:bentuk:${target}:${idx}`,
      topic: 'bentuk',
      level: 'sdlb',
      skillId: 'num:bentuk',
      promptText: 'Apa nama bentuk bangun pada gambar di atas?',
      visual: { type: 'geometry', shape: target },
      answer: SHAPE_NAMES[target],
      choices: shuffle([target, ...distractors].map((s) => SHAPE_NAMES[s]), rng),
      hints: [
        'Petunjuk 1: Hitung jumlah sisi dan perhatikan bentuk sudut atau lengkungannya.',
        `Petunjuk 2: Nama bangun ini diawali huruf "${SHAPE_NAMES[target][0]}".`,
      ],
      explanation: `Gambar tersebut adalah bangun ${SHAPE_NAMES[target]}.`,
    };
  }

  const fruits = ['Apel', 'Jeruk', 'Mangga', 'Pisang'];
  const counts = fruits.map(() => randInt(rng, 3, 15));
  const maxVal = Math.max(...counts);
  const maxIdx = counts.indexOf(maxVal);
  // Ensure unique maximum
  for (let i = 0; i < counts.length; i++) {
    if (i !== maxIdx && counts[i] === maxVal) counts[i] = Math.max(2, counts[i] - 1);
  }
  const answer = fruits[maxIdx];
  return {
    id: `num:sdlb:table:${counts.join('-')}:${idx}`,
    topic: 'bentuk',
    level: 'sdlb',
    skillId: 'num:bentuk',
    promptText: 'Berdasarkan tabel di atas, buah mana yang jumlahnya PALING BANYAK?',
    visual: {
      type: 'table',
      title: 'Data Buah Kesukaan Siswa',
      headers: ['Nama Buah', 'Jumlah Siswa'],
      rows: fruits.map((f, i) => [f, `${counts[i]} siswa`]),
    },
    answer,
    choices: shuffle([...fruits], rng),
    hints: [
      'Petunjuk 1: Bandingkan angka pada kolom kanan (Jumlah Siswa).',
      `Petunjuk 2: Angka terbesar pada tabel adalah ${maxVal}.`,
    ],
    explanation: `${answer} memiliki jumlah paling banyak yaitu ${maxVal} siswa.`,
  };
}

function genSmplbBilangan(rng: () => number, idx: number): NumerasiExercise {
  const variant = idx % 3;
  if (variant === 0) {
    const a = randInt(rng, 3, 12);
    const b = randInt(rng, 2, 12);
    const isMul = rng() < 0.6;
    if (isMul) {
      const prod = a * b;
      return {
        id: `num:smplb:mul:${a}x${b}:${idx}`,
        topic: 'bilangan',
        level: 'smplb',
        skillId: 'num:bilangan',
        promptText: `Berapa hasil perkalian ${a} x ${b}?`,
        answer: String(prod),
        choices: uniqueNumberChoices(prod, [-a, -b, a, b, 2, -2], rng, 1),
        hints: [
          `Petunjuk 1: ${a} x ${b} sama dengan menjumlahkan ${a} sebanyak ${b} kali.`,
          `Petunjuk 2: Hasilnya mendekati ${Math.round(prod / 10) * 10}.`,
        ],
        explanation: `${a} x ${b} = ${prod}.`,
      };
    }
    const prod = a * b;
    return {
      id: `num:smplb:div:${prod}/${a}:${idx}`,
      topic: 'bilangan',
      level: 'smplb',
      skillId: 'num:bilangan',
      promptText: `Berapa hasil pembagian ${prod} : ${a}?`,
      answer: String(b),
      choices: uniqueNumberChoices(b, [-2, -1, 1, 2, 3], rng, 1),
      hints: [
        `Petunjuk 1: Cari bilangan yang jika dikalikan ${a} hasilnya ${prod}.`,
        `Petunjuk 2: ${a} x ${b} = ${prod}.`,
      ],
      explanation: `${prod} : ${a} = ${b}.`,
    };
  }

  if (variant === 1) {
    const denom = pick([4, 5, 6, 8], rng);
    const n1 = randInt(rng, 1, denom - 2);
    const n2 = randInt(rng, 1, denom - n1);
    const sumN = n1 + n2;
    const answer = `${sumN}/${denom}`;
    const choices = uniqueNumberChoices(sumN, [-2, -1, 1, 2], rng, 1, (n) => `${n}/${denom}`);
    return {
      id: `num:smplb:frac:${n1}+${n2}/${denom}:${idx}`,
      topic: 'bilangan',
      level: 'smplb',
      skillId: 'num:bilangan',
      promptText: `Hitung hasil penjumlahan pecahan: ${n1}/${denom} + ${n2}/${denom} = ...`,
      visual: { type: 'fraction', numerator: n1, secondNumerator: n2, denominator: denom, operator: '+' },
      answer,
      choices,
      hints: [
        `Petunjuk 1: Karena penyebutnya sama (${denom}), cukup jumlahkan angka pembilang di atas.`,
        `Petunjuk 2: Jumlahkan ${n1} + ${n2}, penyebut tetap ${denom}.`,
      ],
      explanation: `${n1}/${denom} + ${n2}/${denom} = ${sumN}/${denom}.`,
    };
  }

  const a = randInt(rng, 35, 95);
  const b = randInt(rng, 12, 30);
  const isSub = rng() < 0.5;
  const ans = isSub ? a - b : a + b;
  return {
    id: `num:smplb:arith:${a}${isSub ? '-' : '+'}${b}:${idx}`,
    topic: 'bilangan',
    level: 'smplb',
    skillId: 'num:bilangan',
    promptText: `Hitung hasil operasi: ${a} ${isSub ? '-' : '+'} ${b} = ...`,
    answer: String(ans),
    choices: uniqueNumberChoices(ans, [-10, -2, -1, 1, 2, 10], rng, 1),
    hints: [
      'Petunjuk 1: Hitung bagian satuan terlebih dahulu, lalu puluhan.',
      `Petunjuk 2: Hasilnya berada di sekitar ${Math.round(ans / 10) * 10}.`,
    ],
    explanation: `${a} ${isSub ? '-' : '+'} ${b} = ${ans}.`,
  };
}

function genSmplbUang(rng: () => number, idx: number): NumerasiExercise {
  const variant = idx % 3;
  if (variant === 0) {
    const itemA = pick(SHOP_ITEMS.slice(0, 7), rng);
    const itemB = pick(SHOP_ITEMS.slice(2, 9), rng);
    const total = itemA.price + itemB.price;
    const paid = total <= 20000 ? 20000 : total <= 50000 ? 50000 : 100000;
    const change = paid - total;
    return {
      id: `num:smplb:change:${itemA.name}-${itemB.name}:${idx}`,
      topic: 'uang',
      level: 'smplb',
      skillId: 'num:uang',
      promptText: `Rani membeli ${itemA.name} (${formatRupiah(itemA.price)}) dan ${itemB.name} (${formatRupiah(itemB.price)}). Ia membayar dengan uang ${formatRupiah(paid)}. Berapa kembaliannya?`,
      visual: { type: 'rupiah', denominations: [paid], caption: `Uang yang dibayarkan: ${formatRupiah(paid)}` },
      answer: formatRupiah(change),
      choices: uniqueNumberChoices(change, [-5000, -2000, -1000, 1000, 2000, 5000], rng, 0, formatRupiah),
      hints: [
        `Petunjuk 1: Jumlahkan harga belanja dulu: ${formatRupiah(itemA.price)} + ${formatRupiah(itemB.price)} = ${formatRupiah(total)}.`,
        `Petunjuk 2: Kembalian = ${formatRupiah(paid)} - ${formatRupiah(total)}.`,
      ],
      explanation: `Total belanja ${formatRupiah(total)}, sehingga kembaliannya ${formatRupiah(paid)} - ${formatRupiah(total)} = ${formatRupiah(change)}.`,
    };
  }

  if (variant === 1) {
    const basePrice = pick([20000, 40000, 60000, 80000, 100000], rng);
    const discPct = pick([10, 25, 50], rng);
    const discAmt = (basePrice * discPct) / 100;
    const finalPrice = basePrice - discAmt;
    return {
      id: `num:smplb:disc:${basePrice}-${discPct}:${idx}`,
      topic: 'uang',
      level: 'smplb',
      skillId: 'num:uang',
      promptText: `Harga sebuah tas adalah ${formatRupiah(basePrice)} dengan diskon ${discPct}%. Berapa harga yang harus dibayar setelah diskon?`,
      answer: formatRupiah(finalPrice),
      choices: uniqueNumberChoices(finalPrice, [-10000, -5000, 5000, 10000], rng, 1000, formatRupiah),
      hints: [
        `Petunjuk 1: Besar potongan diskon ${discPct}% dari ${formatRupiah(basePrice)} adalah ${formatRupiah(discAmt)}.`,
        `Petunjuk 2: Harga bayar = ${formatRupiah(basePrice)} - ${formatRupiah(discAmt)}.`,
      ],
      explanation: `Diskon ${discPct}% = ${formatRupiah(discAmt)}. Harga setelah diskon adalah ${formatRupiah(finalPrice)}.`,
    };
  }

  const buyPrice = pick([15000, 20000, 25000, 30000], rng);
  const diff = pick([3000, 5000, 7000], rng);
  const isProfit = rng() < 0.6;
  const sellPrice = isProfit ? buyPrice + diff : buyPrice - diff;
  const answer = isProfit ? `Untung ${formatRupiah(diff)}` : `Rugi ${formatRupiah(diff)}`;
  return {
    id: `num:smplb:profit:${buyPrice}-${sellPrice}:${idx}`,
    topic: 'uang',
    level: 'smplb',
    skillId: 'num:uang',
    promptText: `Pedagang membeli kue seharga ${formatRupiah(buyPrice)} lalu menjualnya seharga ${formatRupiah(sellPrice)}. Apakah pedagang untung atau rugi?`,
    answer,
    choices: shuffle(
      [
        `Untung ${formatRupiah(diff)}`,
        `Rugi ${formatRupiah(diff)}`,
        `Untung ${formatRupiah(diff + 2000)}`,
        'Impas (tidak untung, tidak rugi)',
      ],
      rng,
    ),
    hints: [
      'Petunjuk 1: Jika harga jual lebih besar dari harga beli, artinya UNTUNG.',
      `Petunjuk 2: Selisih harga jual dan harga beli adalah ${formatRupiah(diff)}.`,
    ],
    explanation: `Karena harga jual (${formatRupiah(sellPrice)}) ${isProfit ? 'lebih tinggi' : 'lebih rendah'} dari harga beli (${formatRupiah(buyPrice)}), pedagang ${answer.toLowerCase()}.`,
  };
}

function genSmplbUkur(rng: () => number, idx: number): NumerasiExercise {
  if (idx % 2 === 0) {
    const kg = randInt(rng, 1, 5);
    const extraG = pick([0, 250, 500], rng);
    const totalG = kg * 1000 + extraG;
    const isWeight = rng() < 0.5;
    const unitBig = isWeight ? 'kg' : 'liter';
    const unitSmall = isWeight ? 'gram' : 'ml';
    const label = extraG === 0 ? `${kg} ${unitBig}` : `${kg} ${unitBig} ${extraG} ${unitSmall}`;
    return {
      id: `num:smplb:unit:${unitBig}:${totalG}:${idx}`,
      topic: 'ukur',
      level: 'smplb',
      skillId: 'num:ukur',
      promptText: `Berapa ${unitSmall} yang setara dengan ${label}?`,
      answer: `${totalG.toLocaleString('id-ID')} ${unitSmall}`,
      choices: uniqueNumberChoices(totalG, [-500, -250, 250, 500, 1000], rng, 100, (n) => `${n.toLocaleString('id-ID')} ${unitSmall}`),
      hints: [
        `Petunjuk 1: Ingat bahwa 1 ${unitBig} = 1.000 ${unitSmall}.`,
        `Petunjuk 2: Kalikan ${kg} dengan 1.000${extraG > 0 ? `, lalu tambah ${extraG}` : ''}.`,
      ],
      explanation: `${label} setara dengan ${totalG.toLocaleString('id-ID')} ${unitSmall}.`,
    };
  }

  const startHour = randInt(rng, 7, 14);
  const durHours = randInt(rng, 1, 3);
  const durMins = pick([0, 30], rng);
  const endHour = startHour + durHours;
  const answer = `${String(endHour).padStart(2, '0')}.${String(durMins).padStart(2, '0')}`;
  const choices = shuffle(
    [
      answer,
      `${String(endHour + 1).padStart(2, '0')}.${String(durMins).padStart(2, '0')}`,
      `${String(endHour).padStart(2, '0')}.${durMins === 0 ? '30' : '00'}`,
      `${String(endHour - 1).padStart(2, '0')}.${String(durMins).padStart(2, '0')}`,
    ],
    rng,
  );
  return {
    id: `num:smplb:elapsed:${startHour}+${durHours}h${durMins}:${idx}`,
    topic: 'ukur',
    level: 'smplb',
    skillId: 'num:ukur',
    promptText: `Latihan keterampilan dimulai pukul ${String(startHour).padStart(2, '0')}.00 selama ${durHours} jam${durMins > 0 ? ` ${durMins} menit` : ''}. Pukul berapa latihan selesai?`,
    visual: { type: 'clock', hours: startHour > 12 ? startHour - 12 : startHour, minutes: 0 },
    answer,
    choices,
    hints: [
      `Petunjuk 1: Tambahkan ${durHours} jam pada pukul ${String(startHour).padStart(2, '0')}.00.`,
      `Petunjuk 2: ${startHour} + ${durHours} = ${endHour}${durMins > 0 ? `, lalu tambah ${durMins} menit` : ''}.`,
    ],
    explanation: `Latihan selesai pada pukul ${answer}.`,
  };
}

function genSmplbBentuk(rng: () => number, idx: number): NumerasiExercise {
  if (idx % 2 === 0) {
    const isRect = rng() < 0.5;
    const askArea = rng() < 0.5;
    const a = randInt(rng, 4, 12);
    const b = isRect ? randInt(rng, 3, 9) : a;
    const answerVal = askArea ? a * b : 2 * (a + b);
    const unit = askArea ? 'cm²' : 'cm';
    return {
      id: `num:smplb:geo:${isRect ? 'rect' : 'sq'}:${askArea ? 'L' : 'K'}:${a}x${b}:${idx}`,
      topic: 'bentuk',
      level: 'smplb',
      skillId: 'num:bentuk',
      promptText: isRect
        ? `Hitung ${askArea ? 'LUAS' : 'KELILING'} persegi panjang dengan panjang ${a} cm dan lebar ${b} cm!`
        : `Hitung ${askArea ? 'LUAS' : 'KELILING'} persegi dengan panjang sisi ${a} cm!`,
      visual: {
        type: 'geometry',
        shape: isRect ? 'persegi_panjang' : 'persegi',
        dimensions: isRect ? { a, b, unit: 'cm' } : { a, unit: 'cm' },
      },
      answer: `${answerVal} ${unit}`,
      choices: uniqueNumberChoices(answerVal, [-4, -2, 2, 4, 6], rng, 1, (n) => `${n} ${unit}`),
      hints: [
        askArea
          ? `Petunjuk 1: Rumus luas = panjang x lebar (${a} x ${b}).`
          : `Petunjuk 1: Rumus keliling = jumlah semua 4 sisi (${a} + ${b} + ${a} + ${b}).`,
        `Petunjuk 2: Perhatikan satuan jawaban dalam ${unit}.`,
      ],
      explanation: askArea
        ? `Luas = ${a} x ${b} = ${answerVal} cm².`
        : `Keliling = 2 x (${a} + ${b}) = ${answerVal} cm.`,
    };
  }

  const picked = shuffle(SHOP_ITEMS, rng).slice(0, 4);
  const askCheapest = rng() < 0.5;
  const sorted = [...picked].sort((x, y) => (askCheapest ? x.price - y.price : y.price - x.price));
  const target = sorted[0];
  return {
    id: `num:smplb:pricetable:${target.name}:${askCheapest ? 'min' : 'max'}:${idx}`,
    topic: 'bentuk',
    level: 'smplb',
    skillId: 'num:bentuk',
    promptText: `Berdasarkan daftar harga di atas, barang mana yang paling ${askCheapest ? 'MURAH' : 'MAHAL'}?`,
    visual: {
      type: 'table',
      title: 'Daftar Harga Koperasi Sekolah',
      headers: ['Nama Barang', 'Harga'],
      rows: picked.map((it) => [it.name, formatRupiah(it.price)]),
    },
    answer: target.name,
    choices: shuffle(picked.map((it) => it.name), rng),
    hints: [
      'Petunjuk 1: Bandingkan nilai Rupiah di kolom kanan.',
      `Petunjuk 2: Harga yang dicari adalah ${formatRupiah(target.price)}.`,
    ],
    explanation: `${target.name} memiliki harga paling ${askCheapest ? 'murah' : 'mahal'}, yaitu ${formatRupiah(target.price)}.`,
  };
}

export function generateNumerasiRound(options: {
  level: LearningLevel;
  topic: NumerasiTopic;
  count?: number;
  seed?: number;
}): NumerasiExercise[] {
  const count = options.count ?? 10;
  const rng = createRng(options.seed ?? Date.now());
  const topics: NumerasiTopicKind[] =
    options.topic === 'mixed' ? ['bilangan', 'uang', 'ukur', 'bentuk'] : [options.topic];

  const items: NumerasiExercise[] = [];
  for (let i = 0; i < count; i++) {
    const topic = topics[i % topics.length];
    if (options.level === 'dasar') {
      if (topic === 'bilangan') items.push(genDasarBilangan(rng, i));
      else if (topic === 'uang') items.push(genDasarUang(rng, i));
      else if (topic === 'ukur') items.push(genDasarUkur(rng, i));
      else items.push(genDasarBentuk(rng, i));
    } else if (options.level === 'sdlb') {
      if (topic === 'bilangan') items.push(genSdlbBilangan(rng, i));
      else if (topic === 'uang') items.push(genSdlbUang(rng, i));
      else if (topic === 'ukur') items.push(genSdlbUkur(rng, i));
      else items.push(genSdlbBentuk(rng, i));
    } else {
      if (topic === 'bilangan') items.push(genSmplbBilangan(rng, i));
      else if (topic === 'uang') items.push(genSmplbUang(rng, i));
      else if (topic === 'ukur') items.push(genSmplbUkur(rng, i));
      else items.push(genSmplbBentuk(rng, i));
    }
  }
  return items;
}
