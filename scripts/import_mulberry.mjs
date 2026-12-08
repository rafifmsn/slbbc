import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CSV_PATH = path.join(ROOT, 'symbol-info.csv');
const ZIP_PATH = path.join(ROOT, 'mulberry-symbols.zip');
const OUT_SVG_DIR = path.join(ROOT, 'public', 'symbols', 'mulberry');
const OUT_TS_PATH = path.join(ROOT, 'src', 'data', 'literacy', 'mulberry-bank.ts');

function parseCsvRow(line) {
  const cols = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cols.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  cols.push(cur);
  return cols;
}

function loadCsvSymbols() {
  const raw = fs.readFileSync(CSV_PATH, 'utf8');
  const lines = raw.split(/\r?\n/).filter(Boolean);
  const map = new Map();
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvRow(lines[i]);
    const symbolEn = cols[5];
    if (symbolEn) {
      map.set(symbolEn, {
        id: cols[0],
        grammar: cols[2],
        tags: cols[4],
        symbolEn,
        categoryEn: cols[6],
      });
    }
  }
  return map;
}

function toSlug(word) {
  return word
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeSvg(svgContent) {
  let out = svgContent.trim();
  if (!/viewBox=/i.test(out)) {
    out = out.replace(/<svg\b/i, '<svg viewBox="0 0 850.394 850.394"');
  }
  return out;
}

// Curated 520+ culturally neutral Indonesian concepts (KBBI) mapped to Mulberry symbol-en
// Format: [symbolEn, word, syllables, category, pos, clue, antonym?]
const CURATED = [
  // BUAH (Fruits)
  ['apple', 'apel', 'a-pel', 'buah', 'noun', 'Buah berkulit merah atau hijau yang renyah saat digigit.'],
  ['apricot', 'aprikot', 'ap-ri-kot', 'buah', 'noun', 'Buah kecil berwarna oranye kekuningan dengan rasa manis.'],
  ['banana', 'pisang', 'pi-sang', 'buah', 'noun', 'Buah berwarna kuning yang kulitnya dikupas sebelum dimakan.'],
  ['blackberry', 'beri hitam', 'be-ri hi-tam', 'buah', 'noun', 'Buah beri kecil berwarna ungu kehitaman yang manis asam.'],
  ['grapes', 'anggur', 'ang-gur', 'buah', 'noun', 'Buah bulat kecil yang tumbuh bergerombol pada tangkai.'],
  ['grapefruit', 'jeruk bali', 'je-ruk ba-li', 'buah', 'noun', 'Buah sitrus berukuran besar dengan rasa asam manis segar.'],
  ['kiwi', 'kiwi', 'ki-wi', 'buah', 'noun', 'Buah berkulit cokelat berbulu dengan daging hijau berbiji hitam.'],
  ['lemon', 'lemon', 'le-mon', 'buah', 'noun', 'Buah sitrus berwarna kuning cerah yang rasanya asam segar.'],
  ['lime', 'jeruk nipis', 'je-ruk ni-pis', 'buah', 'noun', 'Buah sitrus kecil berwarna hijau yang berair asam.'],
  ['mango', 'mangga', 'mang-ga', 'buah', 'noun', 'Buah tropis berbiji pipih besar dengan daging kuning manis.'],
  ['melon', 'melon', 'me-lon', 'buah', 'noun', 'Buah bulat berair banyak yang rasanya manis dan segar.'],
  ['orange', 'jeruk', 'je-ruk', 'buah', 'noun', 'Buah bulat berwarna oranye yang kaya vitamin C.'],
  ['peach', 'persik', 'per-sik', 'buah', 'noun', 'Buah bulat berbulu halus dengan daging manis kekuningan.'],
  ['pear', 'pir', 'pir', 'buah', 'noun', 'Buah berbentuk lonceng dengan daging putih renyah berair.'],
  ['pineapple', 'nanas', 'na-nas', 'buah', 'noun', 'Buah tropis bersisik dengan mahkota daun di atasnya.'],
  ['plum', 'prem', 'prem', 'buah', 'noun', 'Buah bulat halus berwarna ungu kemerahan dengan satu biji.'],
  ['strawberry', 'stroberi', 'stro-be-ri', 'buah', 'noun', 'Buah merah berbintik biji kecil di permukaan kulitnya.'],
  ['watermelon', 'semangka', 'se-mang-ka', 'buah', 'noun', 'Buah besar berkulit hijau dengan daging merah berair.'],

  // SAYURAN (Vegetables)
  ['avocado', 'alpukat', 'al-pu-kat', 'sayuran', 'noun', 'Buah hijau berdaging lembut gurih yang berbiji bulat besar.'],
  ['broccoli', 'brokoli', 'bro-ko-li', 'sayuran', 'noun', 'Sayuran hijau berbentuk seperti pohon kecil yang bergizi.'],
  ['cabbage', 'kubis', 'ku-bis', 'sayuran', 'noun', 'Sayuran berdaun lapis rapat berbentuk bulat hijau.'],
  ['carrot', 'wortel', 'wor-tel', 'sayuran', 'noun', 'Sayuran akar berwarna oranye yang baik untuk kesehatan mata.'],
  ['cauliflower', 'kembang kol', 'kem-bang kol', 'sayuran', 'noun', 'Sayuran berbunga putih padat mirip brokoli.'],
  ['celery', 'seledri', 'se-le-dri', 'sayuran', 'noun', 'Sayuran berbatang hijau harum yang sering dicampur ke sup.'],
  ['chilli_pepper', 'cabai', 'ca-bai', 'sayuran', 'noun', 'Buah sayuran kecil memanjang yang rasanya pedas.'],
  ['sweetcorn', 'jagung', 'ja-gung', 'sayuran', 'noun', 'Tanaman pangan berbiji kuning tersusun rapi pada tongkol.'],
  ['cucumber', 'mentimun', 'men-ti-mun', 'sayuran', 'noun', 'Sayuran hijau memanjang berair yang renyah dimakan segar.'],
  ['aubergine', 'terung', 'te-rung', 'sayuran', 'noun', 'Sayuran lonjong berkulit ungu mengilap.'],
  ['garlic', 'bawang putih', 'ba-wang pu-tih', 'sayuran', 'noun', 'Umbi bumbu dapur berwarna putih beraroma kuat.'],
  ['green_beans', 'buncis', 'bun-cis', 'sayuran', 'noun', 'Sayuran polong panjang berwarna hijau yang renyah.'],
  ['leek', 'daun bawang', 'da-un ba-wang', 'sayuran', 'noun', 'Sayuran berbatang putih dan daun hijau untuk penyedap masakan.'],
  ['lettuce', 'selada', 'se-la-da', 'sayuran', 'noun', 'Sayuran berdaun hijau lebar yang sering dijadikan lalapan.'],
  ['mushroom', 'jamur', 'ja-mur', 'sayuran', 'noun', 'Tumbuhan bertudung seperti payung yang dapat dimasak.'],
  ['onion', 'bawang merah', 'ba-wang me-rah', 'sayuran', 'noun', 'Umbi bumbu dapur berlapis yang membuat mata pedih saat diiris.'],
  ['pea', 'kacang polong', 'ka-cang po-long', 'sayuran', 'noun', 'Biji sayuran hijau kecil bulat di dalam kulit polong.'],
  ['pepper', 'paprika', 'pa-pri-ka', 'sayuran', 'noun', 'Sayuran berongga berwarna cerah dengan rasa manis segar.'],
  ['potato', 'kentang', 'ken-tang', 'sayuran', 'noun', 'Umbi bulat cokelat yang kaya karbohidrat.'],
  ['pumpkin', 'labu', 'la-bu', 'sayuran', 'noun', 'Buah sayuran besar berkulit keras berwarna oranye.'],
  ['radish', 'lobak', 'lo-bak', 'sayuran', 'noun', 'Sayuran akar yang renyah dan sedikit pedas.'],
  ['spinach', 'bayam', 'ba-yam', 'sayuran', 'noun', 'Sayuran berdaun hijau tua yang kaya zat besi.'],
  ['tomato', 'tomat', 'to-mat', 'sayuran', 'noun', 'Buah sayuran bulat merah berair yang kaya vitamin.'],

  // MAKANAN & MINUMAN (Food & Drinks)
  ['bread', 'roti', 'ro-ti', 'makanan', 'noun', 'Makanan empuk berbahan tepung terigu yang dipanggang.'],
  ['butter', 'mentega', 'men-te-ga', 'makanan', 'noun', 'Lemak padat kuning lembut untuk olesan roti atau memasak.'],
  ['cake', 'kue', 'ku-e', 'makanan', 'noun', 'Makanan manis panggang yang sering disajikan saat perayaan.'],
  ['sweet', 'permen', 'per-men', 'makanan', 'noun', 'Makanan manis berukuran kecil yang diisap atau dikunyah.'],
  ['cheese', 'keju', 'ke-ju', 'makanan', 'noun', 'Olahan susu padat berwarna kuning pucat yang gurih.'],
  ['chicken', 'ayam goreng', 'a-yam go-reng', 'makanan', 'noun', 'Lauk daging unggas yang digoreng hingga gurih.'],
  ['chocolate', 'cokelat', 'co-ke-lat', 'makanan', 'noun', 'Makanan manis berwarna cokelat dari biji kakao.'],
  ['biscuits', 'biskuit', 'bis-ku-it', 'makanan', 'noun', 'Kue kering renyah yang dipanggang tipis.'],
  ['egg', 'telur', 'te-lur', 'makanan', 'noun', 'Bahan makanan lonjong bercangkang yang dihasilkan unggas.'],
  ['flour_plain', 'tepung', 'te-pung', 'makanan', 'noun', 'Bubuk halus dari gandum atau beras untuk membuat kue.'],
  ['honey', 'madu', 'ma-du', 'makanan', 'noun', 'Cairan manis alami berwarna keemasan yang dihasilkan lebah.'],
  ['ice_cream', 'es krim', 'es krim', 'makanan', 'noun', 'Makanan penutup beku yang manis dan lembut.'],
  ['jam', 'selai', 'se-lai', 'makanan', 'noun', 'Olesan manis kental dari buah yang dimasak dengan gula.'],
  ['noodles', 'mi', 'mi', 'makanan', 'noun', 'Makanan berbentuk untaian panjang dari adonan tepung.'],
  ['cooking_oil', 'minyak goreng', 'mi-nyak go-reng', 'makanan', 'noun', 'Cairan bening kekuningan untuk menggoreng makanan.'],
  ['pasta', 'pasta', 'pas-ta', 'makanan', 'noun', 'Makanan olahan tepung khas Italia yang direbus.'],
  ['pizza', 'piza', 'pi-za', 'makanan', 'noun', 'Roti bundar pipih dengan taburan saus tomat dan keju.'],
  ['rice', 'nasi', 'na-si', 'makanan', 'noun', 'Makanan pokok berwarna putih yang dimasak dari beras.'],
  ['salad', 'salad', 'sa-lad', 'makanan', 'noun', 'Campuran sayuran atau buah segar dalam satu mangkuk.'],
  ['salt', 'garam', 'ga-ram', 'makanan', 'noun', 'Kristal putih pemberi rasa asin pada masakan.'],
  ['sandwich', 'roti lapis', 'ro-ti la-pis', 'makanan', 'noun', 'Dua lembar roti yang diisi sayuran, telur, atau daging.'],
  ['sausage_roll', 'sosis', 'so-sis', 'makanan', 'noun', 'Makanan olahan daging berbentuk silinder memanjang.'],
  ['soup', 'sup', 'sup', 'makanan', 'noun', 'Masakan berkuah hangat berisi sayuran dan potongan lauk.'],
  ['sugar_white', 'gula', 'gu-la', 'makanan', 'noun', 'Butiran manis berwarna putih untuk pemanis minuman.'],
  ['toast', 'roti bakar', 'ro-ti ba-kar', 'makanan', 'noun', 'Roti tawar yang dipanggang hingga renyah kecokelatan.'],
  ['yogurt', 'yogurt', 'yo-gurt', 'makanan', 'noun', 'Olahan susu fermentasi yang kental dan segar.'],
  ['coffee', 'kopi', 'ko-pi', 'minuman', 'noun', 'Minuman hangat berwarna gelap dari biji kopi sangrai.'],
  ['apple_juice', 'jus', 'jus', 'minuman', 'noun', 'Minuman segar dari perasan atau halusan buah.'],
  ['milk', 'susu', 'su-su', 'minuman', 'noun', 'Minuman putih bergizi yang baik untuk tulang.'],
  ['milkshake', 'susu kocok', 'su-su ko-cok', 'minuman', 'noun', 'Minuman manis dingin dari susu yang dikocok dengan es krim.'],
  ['tea', 'teh', 'teh', 'minuman', 'noun', 'Minuman hangat harum hasil seduhan daun teh.'],
  ['water', 'air', 'a-ir', 'minuman', 'noun', 'Cairan bening yang kita minum setiap hari agar tidak haus.'],

  // HEWAN (Animals)
  ['ant', 'semut', 'se-mut', 'hewan', 'noun', 'Serangga kecil yang hidup berkelompok dan rajin bekerja.'],
  ['bat', 'kelelawar', 'ke-le-la-war', 'hewan', 'noun', 'Mamalia bersayap yang aktif terbang pada malam hari.'],
  ['bear', 'beruang', 'be-ru-ang', 'hewan', 'noun', 'Mamalia besar berbulu tebal yang menyukai madu dan ikan.'],
  ['bee_honey', 'lebah', 'le-bah', 'hewan', 'noun', 'Serangga bersayap penghasil madu yang hinggap di bunga.'],
  ['beetle', 'kumbang', 'kum-bang', 'hewan', 'noun', 'Serangga bertubuh keras dengan sayap pelindung.'],
  ['bird', 'burung', 'bu-rung', 'hewan', 'noun', 'Hewan bersayap dan berparuh yang dapat terbang di udara.'],
  ['buffalo', 'kerbau', 'ker-bau', 'hewan', 'noun', 'Hewan besar bertanduk lengkung yang kuat membantu petani.'],
  ['butterfly', 'kupu-kupu', 'ku-pu-ku-pu', 'hewan', 'noun', 'Serangga bersayap indah warna-warni yang hinggap di bunga.'],
  ['camel', 'unta', 'un-ta', 'hewan', 'noun', 'Hewan berpunuk yang tahan hidup di padang pasir.'],
  ['cat', 'kucing', 'ku-cing', 'hewan', 'noun', 'Hewan peliharaan berbulu lembut yang suka mengeong.'],
  ['caterpillar', 'ulat', 'u-lat', 'hewan', 'noun', 'Hewan kecil panjang pemakan daun sebelum menjadi kupu-kupu.'],
  ['chameleon', 'bunglon', 'bung-lon', 'hewan', 'noun', 'Reptil yang dapat mengubah warna kulitnya sesuai lingkungan.'],
  ['cheetah', 'citah', 'ci-tah', 'hewan', 'noun', 'Kucing besar bertutul yang mampu berlari sangat cepat.'],
  ['chicken_live', 'ayam', 'a-yam', 'hewan', 'noun', 'Unggas berkaki dua yang menghasilkan telur dan berkokok.'],
  ['cow', 'sapi', 'sa-pi', 'hewan', 'noun', 'Hewan ternak besar penghasil susu dan daging.'],
  ['crab', 'kepiting', 'ke-pi-ting', 'hewan', 'noun', 'Hewan bercangkang dengan sepasang capit yang berjalan menyamping.'],
  ['crocodile', 'buaya', 'bu-a-ya', 'hewan', 'noun', 'Reptil besar bergigi tajam yang hidup di sungai dan rawa.'],
  ['deer', 'rusa', 'ru-sa', 'hewan', 'noun', 'Hewan pemakan tumbuhan yang memiliki tanduk bercabang.'],
  ['dog', 'anjing', 'an-jing', 'hewan', 'noun', 'Hewan peliharaan setia yang dapat menggonggong.'],
  ['dolphin', 'lumba-lumba', 'lum-ba-lum-ba', 'hewan', 'noun', 'Mamalia laut cerdas yang suka melompat di permukaan air.'],
  ['donkey', 'keledai', 'ke-le-dai', 'hewan', 'noun', 'Hewan bertelinga panjang mirip kuda yang kuat membawa beban.'],
  ['dragonfly', 'capung', 'ca-pung', 'hewan', 'noun', 'Serangga bersayap bening panjang yang terbang di dekat air.'],
  ['duck', 'bebek', 'be-bek', 'hewan', 'noun', 'Unggas berparuh pipih dan berkaki selaput yang suka berenang.'],
  ['earthworm', 'cacing', 'ca-cing', 'hewan', 'noun', 'Hewan kecil lunak tak berkaki yang hidup di dalam tanah.'],
  ['elephant', 'gajah', 'ga-jah', 'hewan', 'noun', 'Mamalia darat terbesar yang memiliki belalai panjang.'],
  ['fish', 'ikan', 'i-kan', 'hewan', 'noun', 'Hewan bersirip dan berinsang yang berenang di dalam air.'],
  ['flamingo', 'flamingo', 'fla-ming-go', 'hewan', 'noun', 'Burung berkaki panjang dengan bulu berwarna merah muda.'],
  ['fly', 'lalat', 'la-lat', 'hewan', 'noun', 'Serangga kecil bersayap yang sering hinggap di makanan.'],
  ['fox', 'rubah', 'ru-bah', 'hewan', 'noun', 'Hewan berekor lebat bermoncong runcing dari hutan.'],
  ['frog', 'katak', 'ka-tak', 'hewan', 'noun', 'Hewan amfibi yang melompat di darat dan berenang di air.'],
  ['giraffe', 'jerapah', 'je-ra-pah', 'hewan', 'noun', 'Hewan tertinggi di darat yang berleher sangat panjang.'],
  ['goose', 'angsa', 'ang-sa', 'hewan', 'noun', 'Unggas air berleher panjang dan berbulu putih bersih.'],
  ['gorilla', 'gorila', 'go-ri-la', 'hewan', 'noun', 'Primata bertubuh besar dan kuat yang hidup di hutan.'],
  ['hamster', 'hamster', 'ham-ster', 'hewan', 'noun', 'Hewan pengerat kecil berbulu lembut dengan pipi tembam.'],
  ['hedgehog', 'landak', 'lan-dak', 'hewan', 'noun', 'Hewan kecil yang tubuhnya dilindungi duri-duri tajam.'],
  ['hippopotamus', 'kuda nil', 'ku-da nil', 'hewan', 'noun', 'Mamalia besar bermulut lebar yang gemar berendam di sungai.'],
  ['horse', 'kuda', 'ku-da', 'hewan', 'noun', 'Hewan berkaki empat yang kuat berlari dan dapat ditunggangi.'],
  ['jellyfish', 'ubur-ubur', 'u-bur-u-bur', 'hewan', 'noun', 'Hewan laut bertubuh lunak bening berbentuk seperti payung.'],
  ['kangaroo', 'kanguru', 'ka-ngu-ru', 'hewan', 'noun', 'Hewan berkantung yang melompat dengan kaki belakang kuat.'],
  ['koala', 'koala', 'ko-a-la', 'hewan', 'noun', 'Hewan berkantung pemanjat pohon yang memakan daun eukaliptus.'],
  ['lion', 'singa', 'si-nga', 'hewan', 'noun', 'Kucing besar berbulu tengkuk lebat yang dijuluki raja hutan.'],
  ['lizard', 'kadal', 'ka-dal', 'hewan', 'noun', 'Reptil kecil berkaki empat dan berekor panjang.'],
  ['chimpanzee', 'simpanse', 'sim-pan-se', 'hewan', 'noun', 'Primata cerdas pemanjat pohon yang hidup berkelompok di hutan.'],
  ['mouse', 'tikus', 'ti-kus', 'hewan', 'noun', 'Hewan pengerat kecil bermoncong runcing dan berekor panjang.'],
  ['ostrich', 'burung unta', 'bu-rung un-ta', 'hewan', 'noun', 'Burung terbesar di dunia yang tidak terbang namun berlari cepat.'],
  ['owl', 'burung hantu', 'bu-rung han-tu', 'hewan', 'noun', 'Burung bermata besar yang aktif berburu pada malam hari.'],
  ['panda', 'panda', 'pan-da', 'hewan', 'noun', 'Beruang berbulu hitam putih yang gemar makan bambu.'],
  ['parrot', 'burung beo', 'bu-rung be-o', 'hewan', 'noun', 'Burung berwarna cerah yang pandai menirukan suara manusia.'],
  ['peacock', 'merak', 'me-rak', 'hewan', 'noun', 'Burung berekor indah yang dapat mengembang seperti kipas.'],
  ['penguin', 'penguin', 'pe-ngu-in', 'hewan', 'noun', 'Burung hitam putih yang berenang di perairan dingin.'],
  ['prawn', 'udang', 'u-dang', 'hewan', 'noun', 'Hewan air berkulit tipis dan berkaki banyak dengan sungut panjang.'],
  ['rabbit', 'kelinci', 'ke-lin-ci', 'hewan', 'noun', 'Hewan berbulu lembut bertelinga panjang yang suka melompat.'],
  ['rhinoceros', 'badak', 'ba-dak', 'hewan', 'noun', 'Mamalia besar berkulit tebal yang memiliki cula di hidungnya.'],
  ['seahorse', 'kuda laut', 'ku-da la-ut', 'hewan', 'noun', 'Ikan kecil unik berbentuk mirip kepala kuda dan ekor melingkar.'],
  ['seal', 'anjing laut', 'an-jing la-ut', 'hewan', 'noun', 'Mamalia laut bersirip yang pandai berenang dan berjemur di pantai.'],
  ['killer_whale', 'paus pembunuh', 'pa-us pem-bu-nuh', 'hewan', 'noun', 'Mamalia laut besar berwarna hitam dan putih yang berenang cepat.'],
  ['sheep', 'domba', 'dom-ba', 'hewan', 'noun', 'Hewan ternak berbulu keriting tebal penghasil wol.'],
  ['snail', 'siput', 'si-put', 'hewan', 'noun', 'Hewan bertubuh lunak lambat yang membawa cangkang melingkar.'],
  ['snake', 'ular', 'u-lar', 'hewan', 'noun', 'Reptil panjang tak berkaki yang bergerak dengan cara melata.'],
  ['spider', 'laba-laba', 'la-ba-la-ba', 'hewan', 'noun', 'Hewan berkaki delapan yang membuat jaring tipis.'],
  ['squirrel_1a', 'tupai', 'tu-pai', 'hewan', 'noun', 'Hewan kecil berekor lebat yang lincah melompat di pepohonan.'],
  ['starfish', 'bintang laut', 'bin-tang la-ut', 'hewan', 'noun', 'Hewan laut berbentuk seperti bintang berlengan lima.'],
  ['swan', 'belibis', 'be-li-bis', 'hewan', 'noun', 'Unggas air anggun berleher jenjang yang berenang di danau.'],
  ['tiger', 'harimau', 'ha-ri-mau', 'hewan', 'noun', 'Kucing besar berbulu loreng oranye dan hitam yang kuat.'],
  ['tortoise', 'kura-kura', 'ku-ra-ku-ra', 'hewan', 'noun', 'Reptil bertempurung keras yang berjalan pelan di darat.'],
  ['turtle', 'penyu', 'pe-nyu', 'hewan', 'noun', 'Reptil laut bertempurung dengan kaki berbentuk sirip dayung.'],
  ['wolf', 'serigala', 'se-ri-ga-la', 'hewan', 'noun', 'Hewan liar mirip anjing besar yang hidup berkelompok.'],
  ['zebra', 'zebra', 'ze-bra', 'hewan', 'noun', 'Hewan mirip kuda dengan corak garis hitam dan putih.'],

  // TUMBUHAN (Plants)
  ['branch', 'ranting', 'ran-ting', 'tumbuhan', 'noun', 'Bagian cabang kecil pohon tempat tumbuhnya daun.'],
  ['bush', 'semak', 'se-mak', 'tumbuhan', 'noun', 'Tumbuhan berkayu rendah yang berdaun rimbun dekat tanah.'],
  ['cactus', 'kaktus', 'kak-tus', 'tumbuhan', 'noun', 'Tumbuhan berduri yang menyimpan air di batang hijaunya.'],
  ['flower', 'bunga', 'bu-nga', 'tumbuhan', 'noun', 'Bagian tumbuhan berkelopak indah yang harum.'],
  ['grass', 'rumput', 'rum-put', 'tumbuhan', 'noun', 'Tumbuhan berdaun pita hijau yang menutupi halaman atau padang.'],
  ['leaf', 'daun', 'da-un', 'tumbuhan', 'noun', 'Bagian tumbuhan berwarna hijau tempat memasak makanan.'],
  ['petal', 'kelopak', 'ke-lo-pak', 'tumbuhan', 'noun', 'Helai mahkota bunga yang berwarna cerah.'],
  ['plant', 'tanaman', 'ta-na-man', 'tumbuhan', 'noun', 'Tumbuhan yang dipelihara dan disiram di kebun atau pot.'],
  ['roots', 'akar', 'a-kar', 'tumbuhan', 'noun', 'Bagian tumbuhan di dalam tanah yang menyerap air.'],
  ['rose', 'mawar', 'ma-war', 'tumbuhan', 'noun', 'Bunga indah berbau harum dengan batang berduri kecil.'],
  ['seeds', 'biji', 'bi-ji', 'tumbuhan', 'noun', 'Bakal tumbuhan baru yang berada di dalam buah.'],
  ['stick', 'kayu', 'ka-yu', 'tumbuhan', 'noun', 'Batang pohon keras yang dapat digunakan untuk membuat perabot.'],
  ['stone', 'batu', 'ba-tu', 'alam', 'noun', 'Benda padat keras alami yang terdapat di sungai atau tanah.'],
  ['tree', 'pohon', 'po-hon', 'tumbuhan', 'noun', 'Tumbuhan tinggi berbatang kayu dan berdaun rimbun.'],
  ['tree_trunk', 'batang pohon', 'ba-tang po-hon', 'tumbuhan', 'noun', 'Bagian utama pohon yang kokoh menopang dahan dan daun.'],
  ['tulip', 'tulip', 'tu-lip', 'tumbuhan', 'noun', 'Bunga berbentuk cawan dengan warna-warna cerah.'],

  // TUBUH (Body Parts)
  ['ankle', 'pergelangan kaki', 'per-ge-lang-an ka-ki', 'tubuh', 'noun', 'Bagian sendi yang menghubungkan tungkai bawah dengan telapak kaki.'],
  ['arm', 'lengan', 'le-ngan', 'tubuh', 'noun', 'Anggota tubuh dari bahu hingga pergelangan tangan.'],
  ['back', 'punggung', 'pung-gung', 'tubuh', 'noun', 'Bagian belakang tubuh manusia antara bahu dan pinggang.'],
  ['brain', 'otak', 'o-tak', 'tubuh', 'noun', 'Organ di dalam kepala yang mengatur pikiran dan gerak tubuh.'],
  ['cheek', 'pipi', 'pi-pi', 'tubuh', 'noun', 'Bagian wajah di samping hidung dan di bawah mata.'],
  ['chin', 'dagu', 'da-gu', 'tubuh', 'noun', 'Bagian paling bawah pada wajah di bawah bibir.'],
  ['ear', 'telinga', 'te-li-nga', 'tubuh', 'noun', 'Indra di sisi kepala untuk mendengar suara atau memakai alat bantu.'],
  ['elbow', 'siku', 'si-ku', 'tubuh', 'noun', 'Sendi di tengah lengan yang dapat ditekuk.'],
  ['eye', 'mata', 'ma-ta', 'tubuh', 'noun', 'Indra penglihatan untuk membaca, melihat gambar, dan isyarat.'],
  ['eyebrow', 'alis', 'a-lis', 'tubuh', 'noun', 'Rambut halus melengkung tepat di atas mata.'],
  ['eyelash', 'bulu mata', 'bu-lu ma-ta', 'tubuh', 'noun', 'Rambut halus di tepi kelopak mata yang melindungi mata.'],
  ['finger', 'jari', 'ja-ri', 'tubuh', 'noun', 'Bagian ujung tangan yang digunakan untuk menunjuk dan berisyarat.'],
  ['fingernail', 'kuku', 'ku-ku', 'tubuh', 'noun', 'Lapisan keras pelindung pada ujung jari tangan atau kaki.'],
  ['foot', 'kaki', 'ka-ki', 'tubuh', 'noun', 'Anggota tubuh bagian bawah untuk berdiri dan berjalan.'],
  ['head', 'kepala', 'ke-pa-la', 'tubuh', 'noun', 'Bagian tubuh paling atas tempat mata, telinga, dan otak berada.'],
  ['heart', 'jantung', 'jan-tung', 'tubuh', 'noun', 'Organ di dada yang memompa darah ke seluruh tubuh.'],
  ['heel', 'tumit', 'tu-mit', 'tubuh', 'noun', 'Bagian belakang telapak kaki yang menyentuh lantai.'],
  ['knee', 'lutut', 'lu-tut', 'tubuh', 'noun', 'Sendi di tengah tungkai yang menekuk saat berjalan atau duduk.'],
  ['leg', 'tungkai', 'tung-kai', 'tubuh', 'noun', 'Seluruh bagian kaki dari pangkal paha hingga telapak kaki.'],
  ['mouth', 'mulut', 'mu-lut', 'tubuh', 'noun', 'Rongga di wajah untuk makan, minum, dan berbicara.'],
  ['neck', 'leher', 'le-her', 'tubuh', 'noun', 'Bagian tubuh yang menghubungkan kepala dengan bahu.'],
  ['shoulder', 'bahu', 'ba-hu', 'tubuh', 'noun', 'Bagian tubuh antara leher dan pangkal lengan.'],
  ['stomach', 'perut', 'pe-rut', 'tubuh', 'noun', 'Bagian tubuh depan di bawah dada tempat mencerna makanan.'],
  ['teeth', 'gigi', 'gi-gi', 'tubuh', 'noun', 'Bagian keras berwarna putih di dalam mulut untuk mengunyah.'],
  ['thumb', 'ibu jari', 'i-bu ja-ri', 'tubuh', 'noun', 'Jari tangan yang paling pendek dan gemuk di sisi dalam.'],
  ['toe_nail', 'kuku kaki', 'ku-ku ka-ki', 'tubuh', 'noun', 'Lapisan keras pelindung pada ujung jari kaki.'],
  ['tongue', 'lidah', 'li-dah', 'tubuh', 'noun', 'Indra pengecap lunak di dalam mulut untuk merasakan makanan.'],
  ['wrist', 'pergelangan tangan', 'per-ge-lang-an ta-ngan', 'tubuh', 'noun', 'Sendi yang menghubungkan lengan bawah dengan telapak tangan.'],

  // PAKAIAN & AKSESORI (Clothes)
  ['belt', 'ikat pinggang', 'i-kat ping-gang', 'pakaian', 'noun', 'Sabuk melingkar di pinggang agar celana atau rok terpasang rapi.'],
  ['boots', 'sepatu bot', 'se-pa-tu bot', 'pakaian', 'noun', 'Sepatu tinggi yang melindungi kaki hingga mata kaki atau betis.'],
  ['cap', 'topi', 'to-pi', 'pakaian', 'noun', 'Penutup kepala bertudung depan untuk melindungi dari terik matahari.'],
  ['coat', 'mantel', 'man-tel', 'pakaian', 'noun', 'Pakaian luar panjang dan tebal untuk menghangatkan tubuh.'],
  ['crown', 'mahkota', 'mah-ko-ta', 'pakaian', 'noun', 'Hiasan kepala berbentuk lingkaran indah yang dipakai raja atau ratu.'],
  ['dress', 'gaun', 'ga-un', 'pakaian', 'noun', 'Pakaian terusan panjang yang dipakai perempuan.'],
  ['glasses', 'kacamata', 'ka-ca-ma-ta', 'pakaian', 'noun', 'Lensa berbingkai yang dipakai di depan mata agar melihat jelas.'],
  ['gloves', 'sarung tangan', 'sa-rung ta-ngan', 'pakaian', 'noun', 'Pelindung tangan yang menutup telapak hingga jari.'],
  ['hand_bag', 'tas tangan', 'tas ta-ngan', 'pakaian', 'noun', 'Tas kecil bertali untuk membawa barang pribadi.'],
  ['helmet_pilot', 'helm', 'helm', 'pakaian', 'noun', 'Pelindung kepala keras untuk keselamatan saat berkendara.'],
  ['jacket', 'jaket', 'ja-ket', 'pakaian', 'noun', 'Baju luar berlengan panjang untuk menahan angin atau dingin.'],
  ['jeans', 'celana jins', 'ce-la-na jins', 'pakaian', 'noun', 'Celana panjang berbahan kain tebal dan kuat.'],
  ['jumper', 'sweter', 'swe-ter', 'pakaian', 'noun', 'Baju rajut berlengan panjang yang hangat dipakai saat dingin.'],
  ['necklace', 'kalung', 'ka-lung', 'pakaian', 'noun', 'Perhiasan melingkar yang dikenakan di leher.'],
  ['pocket', 'saku', 'sa-ku', 'pakaian', 'noun', 'Kantong kecil pada baju atau celana untuk menyimpan benda.'],
  ['pyjamas', 'piyama', 'pi-ya-ma', 'pakaian', 'noun', 'Setelan baju dan celana longgar yang nyaman dipakai tidur.'],
  ['ring', 'cincin', 'cin-cin', 'pakaian', 'noun', 'Perhiasan melingkar kecil yang dipakai di jari tangan.'],
  ['sandals', 'sandal', 'san-dal', 'pakaian', 'noun', 'Alas kaki terbuka bertali yang ringan untuk berjalan santai.'],
  ['scarf', 'syal', 'syal', 'pakaian', 'noun', 'Kain panjang yang dililitkan di leher untuk menghangatkan.'],
  ['school_bag', 'tas sekolah', 'tas se-ko-lah', 'pakaian', 'noun', 'Ransel untuk membawa buku dan alat tulis ke sekolah.'],
  ['shirt', 'kemeja', 'ke-me-ja', 'pakaian', 'noun', 'Baju berkerah dan berkancing di bagian depan.'],
  ['shoe_-_mans', 'sepatu', 'se-pa-tu', 'pakaian', 'noun', 'Alas kaki tertutup yang melindungi kaki saat ke sekolah.'],
  ['shorts', 'celana pendek', 'ce-la-na pen-dek', 'pakaian', 'noun', 'Celana yang panjangnya hanya sampai di atas lutut.'],
  ['skirt', 'rok', 'rok', 'pakaian', 'noun', 'Pakaian bagian bawah yang menjuntai dari pinggang ke bawah.'],
  ['socks', 'kaus kaki', 'ka-us ka-ki', 'pakaian', 'noun', 'Penutup kaki berbahan kain lembut sebelum memakai sepatu.'],
  ['sunglasses', 'kacamata hitam', 'ka-ca-ma-ta hi-tam', 'pakaian', 'noun', 'Kacamata berlensa gelap untuk melindungi mata dari silau matahari.'],
  ['t-shirt', 'kaus', 'ka-us', 'pakaian', 'noun', 'Baju santai berbahan katun lembut tanpa kerah.'],
  ['tie', 'dasi', 'da-si', 'pakaian', 'noun', 'Kain panjang yang diikat rapi di kerah kemeja seragam.'],
  ['trousers', 'celana panjang', 'ce-la-na pan-jang', 'pakaian', 'noun', 'Pakaian bawah yang menutupi kaki dari pinggang hingga mata kaki.'],
  ['umbrella', 'payung', 'pa-yung', 'pakaian', 'noun', 'Alat bertangkai yang dibuka di atas kepala saat turun hujan.'],
  ['wallet', 'dompet', 'dom-pet', 'pakaian', 'noun', 'Wadah lipat kecil untuk menyimpan uang dan kartu.'],
  ['watch', 'jam tangan', 'jam ta-ngan', 'pakaian', 'noun', 'Penunjuk waktu kecil yang dipasang melingkar di pergelangan tangan.'],

  // SEKOLAH & ALAT TULIS (School & Stationery)
  ['blackboard', 'papan tulis', 'pa-pan tu-lis', 'sekolah', 'noun', 'Bidang lebar di depan kelas tempat guru menulis pelajaran.'],
  ['bookcase', 'rak buku', 'rak bu-ku', 'sekolah', 'noun', 'Lemari bertingkat tempat menata koleksi buku bacaan.'],
  ['calculator', 'kalkulator', 'kal-ku-la-tor', 'sekolah', 'noun', 'Alat hitung elektronik bertombol angka.'],
  ['chalk', 'kapur', 'ka-pur', 'sekolah', 'noun', 'Batang putih lunak untuk menulis di papan tulis hitam.'],
  ['class_room', 'ruang kelas', 'ru-ang ke-las', 'sekolah', 'noun', 'Ruangan di sekolah tempat siswa belajar bersama guru.'],
  ['computer_1', 'komputer', 'kom-pu-ter', 'sekolah', 'noun', 'Perangkat elektronik berlayar dan papan ketik untuk belajar.'],
  ['crayon', 'krayon', 'kra-yon', 'sekolah', 'noun', 'Pensil lilin berwarna-warni untuk mewarnai gambar.'],
  ['desk', 'meja belajar', 'me-ja be-la-jar', 'sekolah', 'noun', 'Meja di kelas tempat meletakkan buku dan menulis.'],
  ['dictionary', 'kamus', 'ka-mus', 'sekolah', 'noun', 'Buku acuan yang memuat daftar kata beserta artinya.'],
  ['envelope', 'amplop', 'am-plop', 'sekolah', 'noun', 'Sampul kertas berbentuk persegi panjang untuk menyimpan surat.'],
  ['globe', 'bola dunia', 'bo-la du-ni-a', 'sekolah', 'noun', 'Model tiruan bumi berbentuk bulat yang menampilkan peta benua.'],
  ['glue', 'lem', 'lem', 'sekolah', 'noun', 'Bahan perekat untuk menempelkan kertas atau prakarya.'],
  ['letter', 'surat', 'su-rat', 'sekolah', 'noun', 'Lembar tulisan berisi pesan yang dikirim kepada orang lain.'],
  ['newspaper', 'koran', 'ko-ran', 'sekolah', 'noun', 'Lembaran berita cetak harian yang memuat informasi terbaru.'],
  ['notebook', 'buku catatan', 'bu-ku ca-tat-an', 'sekolah', 'noun', 'Buku tulis untuk mencatat materi pelajaran.'],
  ['paint_brush', 'kuas', 'ku-as', 'sekolah', 'noun', 'Alat berbulu halus bertangkai untuk melukis dengan cat air.'],
  ['paper', 'kertas', 'ker-tas', 'sekolah', 'noun', 'Lembaran tipis putih tempat menulis dan menggambar.'],
  ['paperclip', 'penjepit kertas', 'pen-je-pit ker-tas', 'sekolah', 'noun', 'Kawat kecil melengkung untuk menyatukan beberapa lembar kertas.'],
  ['pen', 'pulpen', 'pul-pen', 'sekolah', 'noun', 'Alat tulis bertinta yang mengalir lancar di atas kertas.'],
  ['pencil', 'pensil', 'pen-sil', 'sekolah', 'noun', 'Alat tulis kayu berujung grafit yang tulisannya dapat dihapus.'],
  ['pencil_case', 'tempat pensil', 'tem-pat pen-sil', 'sekolah', 'noun', 'Wadah kecil untuk menyimpan pensil, pulpen, dan penghapus.'],
  ['pencil_sharpener', 'rautan', 'ra-ut-an', 'sekolah', 'noun', 'Alat kecil berpisau untuk meruncingkan ujung pensil.'],
  ['school', 'sekolah', 'se-ko-lah', 'tempat', 'noun', 'Bangunan tempat siswa belajar bersama guru dan teman.'],
  ['scissors', 'gunting', 'gun-ting', 'sekolah', 'noun', 'Alat berbilah dua bersilang untuk memotong kertas atau kain.'],
  ['stapler', 'stapler', 'sta-pler', 'sekolah', 'noun', 'Alat penjepit kertas dengan isi kawat kecil.'],

  // RUMAH & PERABOT (Home & Furniture)
  ['arm_chair', 'sofa', 'so-fa', 'rumah', 'noun', 'Kursi empuk besar bersandaran dan berlengan untuk bersantai.'],
  ['basket', 'keranjang', 'ke-ran-jang', 'rumah', 'noun', 'Wadah anyaman atau plastik berlubang untuk menaruh barang.'],
  ['bath', 'bak mandi', 'bak man-di', 'rumah', 'noun', 'Wadah besar di kamar mandi untuk menampung air mandi.'],
  ['single_bed', 'tempat tidur', 'tem-pat ti-dur', 'rumah', 'noun', 'Perabot berkasur empuk untuk tidur dan beristirahat.'],
  ['bell', 'bel', 'bel', 'rumah', 'noun', 'Alat penanda bunyi yang berdering saat ditekan.'],
  ['blanket', 'selimut', 'se-li-mut', 'rumah', 'noun', 'Kain tebal hangat yang menutupi tubuh saat tidur.'],
  ['bowl', 'mangkuk', 'mang-kuk', 'rumah', 'noun', 'Wadah cekung bundar untuk makanan berkuah seperti sup.'],
  ['broom', 'sapu', 'sa-pu', 'rumah', 'noun', 'Alat bertangkai panjang berijuk untuk membersihkan lantai.'],
  ['bucket', 'ember', 'em-ber', 'rumah', 'noun', 'Wadah silinder bertangkai lengkung untuk menampung air.'],
  ['candle_2', 'lilin', 'li-lin', 'rumah', 'noun', 'Batang wax bersumbu yang dinyalakan untuk penerangan.'],
  ['chair', 'kursi', 'kur-si', 'rumah', 'noun', 'Perabot berkaki dan bersandaran untuk tempat duduk.'],
  ['clock', 'jam dinding', 'jam din-ding', 'rumah', 'noun', 'Alat penunjuk waktu berjarum yang digantung di dinding.'],
  ['cup_non_spill', 'cangkir', 'cang-kir', 'rumah', 'noun', 'Wadah minum bertelinga kecil untuk teh atau kopi hangat.'],
  ['cupboard', 'lemari', 'le-ma-ri', 'rumah', 'noun', 'Perabot berpintu untuk menyimpan pakaian atau perlengkapan.'],
  ['curtains', 'tirai', 'ti-rai', 'rumah', 'noun', 'Kain gantung penutup jendela agar cahaya tidak menyilaukan.'],
  ['cushion_2', 'bantal kursi', 'ban-tal kur-si', 'rumah', 'noun', 'Bantalan empuk kecil pemanis kursi tamu.'],
  ['door', 'pintu', 'pin-tu', 'rumah', 'noun', 'Papan penutup jalan masuk ke dalam ruangan atau rumah.'],
  ['fork', 'garpu', 'gar-pu', 'rumah', 'noun', 'Alat makan bergigi tajam untuk menusuk potongan makanan.'],
  ['fridge', 'kulkas', 'kul-kas', 'rumah', 'noun', 'Lemari pendingin untuk menjaga makanan dan minuman tetap segar.'],
  ['glass_,_drinking', 'gelas', 'ge-las', 'rumah', 'noun', 'Wadah minum bening tanpa pegangan untuk air atau jus.'],
  ['house', 'rumah', 'ru-mah', 'tempat', 'noun', 'Bangunan tempat tinggal keluarga yang nyaman dan aman.'],
  ['iron', 'setrika', 'se-tri-ka', 'rumah', 'noun', 'Alat pemanas logam untuk melicinkan pakaian yang kusut.'],
  ['kettle', 'teko', 'te-ko', 'rumah', 'noun', 'Wadah bercerat untuk memasak atau menuang air panas.'],
  ['key_1', 'kunci', 'kun-ci', 'rumah', 'noun', 'Alat logam bergerigi untuk membuka dan mengunci pintu.'],
  ['knife', 'pisau', 'pi-sau', 'rumah', 'noun', 'Alat dapur berbilah tajam untuk mengiris sayur dan buah.'],
  ['lamp', 'lampu', 'lam-pu', 'rumah', 'noun', 'Alat penerangan yang memancarkan cahaya di ruangan gelap.'],
  ['mirror', 'cermin', 'cer-min', 'rumah', 'noun', 'Kaca bening berlapis perak yang memantulkan bayangan wajah.'],
  ['mop', 'pel', 'pel', 'rumah', 'noun', 'Alat bertangkai dengan kain penyerap untuk membersihkan lantai basah.'],
  ['microwave', 'mikrogelombang', 'mik-ro-ge-lom-bang', 'rumah', 'noun', 'Alat elektronik dapur untuk menghangatkan makanan dengan cepat.'],
  ['saucepan', 'panci', 'pan-ci', 'rumah', 'noun', 'Wadah logam bertangkai untuk merebus air atau memasak sup.'],
  ['plate', 'piring', 'pi-ring', 'rumah', 'noun', 'Wadah bundar datar tempat meletakkan nasi dan lauk.'],
  ['pot', 'pot bunga', 'pot bu-nga', 'rumah', 'noun', 'Wadah tanah untuk menanam bunga atau tanaman hias.'],
  ['rug', 'karpet', 'kar-pet', 'rumah', 'noun', 'Hamparan kain tebal lembut sebagai alas lantai.'],
  ['soap', 'sabun', 'sa-bun', 'rumah', 'noun', 'Bahan pembersih berbusa untuk mencuci tangan dan mandi.'],
  ['spoon', 'sendok', 'sen-dok', 'rumah', 'noun', 'Alat makan cekung bergagang untuk menyuap nasi atau sup.'],
  ['stairs', 'tangga', 'tang-ga', 'rumah', 'noun', 'Susunan anak pijakan untuk naik atau turun ke lantai berbeda.'],
  ['cooker', 'kompor', 'kom-por', 'rumah', 'noun', 'Alat dapur penghasil api atau panas untuk memasak makanan.'],
  ['table', 'meja', 'me-ja', 'rumah', 'noun', 'Perabot berbidang datar berkaki empat untuk makan atau bekerja.'],
  ['toothbrush', 'sikat gigi', 'si-kat gi-gi', 'rumah', 'noun', 'Sikat kecil bergagang untuk membersihkan gigi setiap hari.'],
  ['towel', 'handuk', 'han-duk', 'rumah', 'noun', 'Kain penyerap air untuk mengeringkan tubuh setelah mandi.'],
  ['wall', 'dinding', 'din-ding', 'rumah', 'noun', 'Penyekat tegak kokoh yang membentuk ruangan rumah.'],
  ['washing_machine', 'mesin cuci', 'me-sin cu-ci', 'rumah', 'noun', 'Mesin otomatis untuk mencuci dan memeras pakaian.'],
  ['window', 'jendela', 'jen-de-la', 'rumah', 'noun', 'Bukaan berkaca pada dinding rumah agar udara dan cahaya masuk.'],

  // TRANSPORTASI (Transport)
  ['aeroplane', 'pesawat', 'pe-sa-wat', 'transportasi', 'noun', 'Kendaraan besar bersayap yang terbang tinggi di udara.'],
  ['ambulance', 'ambulans', 'am-bu-lans', 'transportasi', 'noun', 'Mobil darurat bersirene yang membawa pasien ke rumah sakit.'],
  ['bicycle', 'sepeda', 'se-pe-da', 'transportasi', 'noun', 'Kendaraan beroda dua yang digerakkan dengan cara dikayuh.'],
  ['boat', 'perahu', 'pe-ra-hu', 'transportasi', 'noun', 'Kendaraan air kecil yang melaju di sungai, danau, atau laut.'],
  ['bus_single_decker', 'bus', 'bus', 'transportasi', 'noun', 'Kendaraan jalan raya berukuran besar pengangkut banyak penumpang.'],
  ['car', 'mobil', 'mo-bil', 'transportasi', 'noun', 'Kendaraan bermesin beroda empat untuk perjalanan di jalan raya.'],
  ['fire_engine', 'pemadam kebakaran', 'pe-ma-dam ke-ba-kar-an', 'transportasi', 'noun', 'Truk merah bertangga dan selang air untuk memadamkan api.'],
  ['helicopter', 'helikopter', 'he-li-kop-ter', 'transportasi', 'noun', 'Pesawat berbaling-baling di atas yang dapat terbang tegak lurus.'],
  ['lorry', 'truk', 'truk', 'transportasi', 'noun', 'Kendaraan besar berbak luas pengangkut barang berat.'],
  ['motorcycle', 'sepeda motor', 'se-pe-da mo-tor', 'transportasi', 'noun', 'Kendaraan bermesin beroda dua yang lincah di jalan.'],
  ['police_car', 'mobil polisi', 'mo-bil po-li-si', 'transportasi', 'noun', 'Kendaraan patroli petugas keamanan berlampu sirene biru.'],
  ['rocket', 'roket', 'ro-ket', 'transportasi', 'noun', 'Wahana bertenaga pendorong kuat yang meluncur ke luar angkasa.'],
  ['taxi', 'taksi', 'tak-si', 'transportasi', 'noun', 'Mobil penumpang umum berargo yang mengantar ke tujuan.'],
  ['tractor', 'traktor', 'trak-tor', 'transportasi', 'noun', 'Kendaraan beroda besar kuat untuk membajak tanah di sawah.'],
  ['traffic_lights', 'lampu lalu lintas', 'lam-pu la-lu lin-tas', 'transportasi', 'noun', 'Lampu merah, kuning, dan hijau pengatur kendaraan di persimpangan.'],
  ['train', 'kereta api', 'ke-re-ta a-pi', 'transportasi', 'noun', 'Kendaraan panjang bergerbong yang melaju cepat di atas rel.'],
  ['wheelchair', 'kursi roda', 'kur-si ro-da', 'transportasi', 'noun', 'Kursi beroda yang membantu mobilitas penyandang disabilitas fisik.'],

  // PROFESI & KELUARGA (Professions & Family)
  ['baker_1a', 'pembuat roti', 'pem-bu-at ro-ti', 'profesi', 'noun', 'Orang yang ahli mengadon dan memanggang roti serta kue.'],
  ['carpenter_1a', 'tukang kayu', 'tu-kang ka-yu', 'profesi', 'noun', 'Pekerja terampil yang membuat meja, kursi, dan pintu dari kayu.'],
  ['cook_chef_1a', 'koki', 'ko-ki', 'profesi', 'noun', 'Juru masak profesional yang menyiapkan hidangan lezat di dapur.'],
  ['dentist_1a', 'dokter gigi', 'dok-ter gi-gi', 'profesi', 'noun', 'Dokter yang memeriksa dan merawat kesehatan gigi dan mulut.'],
  ['doctor_1a', 'dokter', 'dok-ter', 'profesi', 'noun', 'Tenaga medis yang memeriksa dan mengobati orang sakit.'],
  ['farmer_1a', 'petani', 'pe-ta-ni', 'profesi', 'noun', 'Pekerja yang menanam padi dan sayuran di sawah atau kebun.'],
  ['gardener_1a', 'tukang kebun', 'tu-kang ke-bun', 'profesi', 'noun', 'Orang yang merawat, menyiram, dan menata tanaman di taman.'],
  ['musician_1a', 'pemusik', 'pe-mu-sik', 'profesi', 'noun', 'Seniman yang mahir memainkan alat musik atau mencipta lagu.'],
  ['nurse_1a', 'perawat', 'pe-ra-wat', 'profesi', 'noun', 'Petugas kesehatan yang mendampingi dokter merawat pasien.'],
  ['pilot_1a', 'pilot', 'pi-lot', 'profesi', 'noun', 'Pengemudi ahli yang menerbangkan pesawat terbang.'],
  ['police_1a', 'polisi', 'po-li-si', 'profesi', 'noun', 'Petugas berseragam yang menjaga ketertiban dan lalu lintas.'],
  ['singer_1a', 'penyanyi', 'pe-nya-nyi', 'profesi', 'noun', 'Orang yang melantunkan lagu dengan suara merdu.'],
  ['teacher_1a', 'guru', 'gu-ru', 'profesi', 'noun', 'Pendidik yang mengajar dan membimbing siswa di sekolah.'],
  ['baby', 'bayi', 'ba-yi', 'keluarga', 'noun', 'Anak kecil yang baru lahir dan masih dalam gendongan.'],
  ['brother', 'kakak laki-laki', 'ka-kak la-ki-la-ki', 'keluarga', 'noun', 'Saudara kandung laki-laki dalam satu keluarga.'],
  ['dad_parent', 'ayah', 'a-yah', 'keluarga', 'noun', 'Orang tua laki-laki yang menyayangi dan melindungi keluarga.'],
  ['family', 'keluarga', 'ke-lu-ar-ga', 'keluarga', 'noun', 'Kesatuan orang tua dan anak yang tinggal bersama.'],
  ['grandfather', 'kakek', 'ka-kek', 'keluarga', 'noun', 'Ayah dari ayah atau ibu kita yang sudah lanjut usia.'],
  ['grandmother', 'nenek', 'ne-nek', 'keluarga', 'noun', 'Ibu dari ayah atau ibu kita yang penuh kasih sayang.'],
  ['mum_parent', 'ibu', 'i-bu', 'keluarga', 'noun', 'Orang tua perempuan yang merawat dan mendidik anak-anaknya.'],
  ['sister', 'saudara perempuan', 'sau-da-ra pe-rem-pu-an', 'keluarga', 'noun', 'Saudara kandung perempuan dalam satu keluarga.'],

  // TEMPAT & ALAM (Places, Weather, Space)
  ['bank', 'bank', 'bank', 'tempat', 'noun', 'Lembaga tempat menyimpan uang dan menabung dengan aman.'],
  ['beach', 'pantai', 'pan-tai', 'alam', 'noun', 'Tepi laut berpasir tempat ombak datang dan pergi.'],
  ['castle', 'istana', 'is-ta-na', 'tempat', 'noun', 'Bangunan megah bertembok tinggi tempat tinggal raja dahulu.'],
  ['field', 'lapangan', 'la-pang-an', 'tempat', 'noun', 'Tanah lapang terbuka yang luas untuk bermain atau berolahraga.'],
  ['back_garden', 'taman', 'ta-man', 'tempat', 'noun', 'Halaman indah yang ditanami bunga dan pepohonan rindang.'],
  ['mountains', 'gunung', 'gu-nung', 'alam', 'noun', 'Bukit alami yang sangat tinggi menjulang ke langit.'],
  ['play_area', 'taman bermain', 'ta-man ber-ma-in', 'tempat', 'noun', 'Area terbuka dengan ayunan dan perosotan untuk anak-anak.'],
  ['pond', 'kolam', 'ko-lam', 'alam', 'noun', 'Genangan air tenang berukuran sedang tempat ikan hidup.'],
  ['road', 'jalan', 'ja-lan', 'tempat', 'noun', 'Lintasan beraspal tempat kendaraan dan pejalan kaki melintas.'],
  ['shop', 'toko', 'to-ko', 'tempat', 'noun', 'Bangunan atau kios tempat menjual barang kebutuhan sehari-hari.'],
  ['cloudy', 'mendung', 'men-dung', 'alam', 'adj', 'Keadaan langit tertutup awan tebal tanda akan turun hujan.'],
  ['Earth', 'bumi', 'bu-mi', 'alam', 'noun', 'Planet tempat manusia, hewan, dan tumbuhan hidup.'],
  ['fire', 'api', 'a-pi', 'alam', 'noun', 'Nyala panas bercahaya yang membakar kayu atau kompor.'],
  ['Moon', 'bulan', 'bu-lan', 'alam', 'noun', 'Benda langit yang tampak bersinar lembut pada malam hari.'],
  ['rain', 'hujan', 'hu-jan', 'alam', 'noun', 'Titik-titik air yang turun dari awan di langit ke bumi.'],
  ['rainbow', 'pelangi', 'pe-lang-i', 'alam', 'noun', 'Lengkungan tujuh warna indah di langit setelah hujan reda.'],
  ['snow', 'salju', 'sal-ju', 'alam', 'noun', 'Butiran es putih lembut yang turun di negara bersuhu dingin.'],
  ['star', 'bintang', 'bin-tang', 'alam', 'noun', 'Benda langit yang tampak berkelip terang di malam hari.'],
  ['sun', 'matahari', 'ma-ta-ha-ri', 'alam', 'noun', 'Bintang pusat tata surya yang menerangi bumi di siang hari.'],
  ['thunder_storm', 'petir', 'pe-tir', 'alam', 'noun', 'Kilatan cahaya listrik di langit saat badai hujan lebat.'],
  ['world', 'dunia', 'du-ni-a', 'alam', 'noun', 'Seluruh permukaan bumi beserta segala isinya.'],

  // WARNA & BENTUK (Colors & Shapes)
  ['black', 'hitam', 'hi-tam', 'warna', 'adj', 'Warna paling gelap seperti malam tanpa cahaya atau arang.', 'putih'],
  ['blue', 'biru', 'bi-ru', 'warna', 'adj', 'Warna cerah seperti langit siang yang bersih dan air laut.'],
  ['brown', 'cokelat', 'co-ke-lat', 'warna', 'adj', 'Warna alami seperti kulit kayu pohon dan tanah subur.'],
  ['green', 'hijau', 'hi-jau', 'warna', 'adj', 'Warna segar seperti dedaunan pohon dan rumput di taman.'],
  ['pink', 'merah muda', 'me-rah mu-da', 'warna', 'adj', 'Warna lembut antara merah dan putih seperti bunga sakura.'],
  ['purple', 'ungu', 'u-ngu', 'warna', 'adj', 'Warna campuran merah dan biru seperti kulit terung.'],
  ['red', 'merah', 'me-rah', 'warna', 'adj', 'Warna menyala seperti apel matang dan bendera Indonesia.'],
  ['white', 'putih', 'pu-tih', 'warna', 'adj', 'Warna bersih paling terang seperti kapas dan susu segar.', 'hitam'],
  ['yellow', 'kuning', 'ku-ning', 'warna', 'adj', 'Warna cerah seperti buah pisang matang dan sinar matahari.'],
  ['circle', 'lingkaran', 'ling-kar-an', 'benda', 'noun', 'Bentuk datar bulat sempurna tanpa sudut sama sekali.'],
  ['rectangle', 'persegi panjang', 'per-se-gi pan-jang', 'benda', 'noun', 'Bangun datar bersudut empat dengan dua pasang sisi sama panjang.'],
  ['square', 'persegi', 'per-se-gi', 'benda', 'noun', 'Bangun datar dengan empat sisi sama panjang dan empat sudut siku.'],
  ['triangle_equilateral', 'segitiga', 'se-gi-ti-ga', 'benda', 'noun', 'Bangun datar yang memiliki tiga sisi dan tiga titik sudut.'],

  // ANGKA (Numbers)
  ['Zero', 'nol', 'nol', 'angka', 'num', 'Bilangan yang melambangkan keadaan kosong atau tidak ada.'],
  ['one', 'satu', 'sa-tu', 'angka', 'num', 'Bilangan pertama untuk menghitung benda tunggal.'],
  ['two', 'dua', 'du-a', 'angka', 'num', 'Bilangan setelah satu, sejumlah sepasang mata atau tangan.'],
  ['three', 'tiga', 'ti-ga', 'angka', 'num', 'Bilangan setelah dua, sejumlah sisi pada segitiga.'],
  ['four', 'empat', 'em-pat', 'angka', 'num', 'Bilangan setelah tiga, sejumlah kaki pada kursi dan meja.'],
  ['five', 'lima', 'li-ma', 'angka', 'num', 'Bilangan setelah empat, sejumlah jari pada satu telapak tangan.'],
  ['six', 'enam', 'e-nam', 'angka', 'num', 'Bilangan setelah lima, sejumlah kaki pada serangga.'],
  ['seven', 'tujuh', 'tu-juh', 'angka', 'num', 'Bilangan setelah enam, sejumlah hari dalam satu minggu.'],
  ['eight', 'delapan', 'de-la-pan', 'angka', 'num', 'Bilangan setelah tujuh, sejumlah lengan pada gurita.'],
  ['nine', 'sembilan', 'sem-bi-lan', 'angka', 'num', 'Bilangan satuan terbesar tepat sebelum sepuluh.'],
  ['ten', 'sepuluh', 'se-pu-luh', 'angka', 'num', 'Bilangan sejumlah seluruh jari pada kedua tangan kita.'],

  // BENDA, MUSIK, OLAHRAGA, ALAT (Objects, Music, Sport, Tools)
  ['ball', 'bola', 'bo-la', 'benda', 'noun', 'Benda bulat yang ditendang, dilempar, atau dipantulkan saat bermain.'],
  ['balloon', 'balon', 'ba-lon', 'benda', 'noun', 'Kantung karet lentur yang ditiup udara agar mengembang.'],
  ['battery_1', 'baterai', 'ba-te-rai', 'benda', 'noun', 'Sumber energi kecil penyimpan listrik untuk senter atau mainan.'],
  ['camera', 'kamera', 'ka-me-ra', 'benda', 'noun', 'Alat elektronik berlensa untuk mengambil foto dan merekam video.'],
  ['doll', 'boneka', 'bo-ne-ka', 'benda', 'noun', 'Mainan berbentuk anak atau hewan berbahan kain lembut.'],
  ['drum', 'drum', 'drum', 'benda', 'noun', 'Alat musik perkusi berbentuk tabung yang dipukul dengan stik.'],
  ['flute', 'seruling', 'se-ru-ling', 'benda', 'noun', 'Alat musik tiup berlubang yang menghasilkan nada merdu.'],
  ['present', 'hadiah', 'ha-di-ah', 'benda', 'noun', 'Bingkisan berbungkus pita yang diberikan sebagai tanda kasih.'],
  ['guitar', 'gitar', 'gi-tar', 'benda', 'noun', 'Alat musik berdawai enam yang dimainkan dengan cara dipetik.'],
  ['hammer', 'palu', 'pa-lu', 'benda', 'noun', 'Alat pertukangan berkepala besi untuk memukul paku.'],
  ['kite', 'layang-layang', 'la-yang-la-yang', 'benda', 'noun', 'Mainan rangka ringan bertali benang yang diterbangkan angin.'],
  ['magnet', 'magnet', 'mag-net', 'benda', 'noun', 'Logam yang memiliki daya tarik terhadap besi dan baja.'],
  ['microphone', 'mikrofon', 'mik-ro-fon', 'benda', 'noun', 'Alat pengeras suara yang menangkap bunyi saat berbicara atau bernyanyi.'],
  ['mobile_phone', 'ponsel', 'pon-sel', 'benda', 'noun', 'Telepon genggam pintar untuk mengirim pesan dan video.'],
  ['nail', 'paku', 'pa-ku', 'benda', 'noun', 'Batang logam kecil berujung runcing untuk menyambung kayu.'],
  ['piano', 'piano', 'pi-a-no', 'benda', 'noun', 'Alat musik bertuts hitam dan putih yang ditekan dengan jari.'],
  ['string', 'tali', 'ta-li', 'benda', 'noun', 'Untaian serat panjang yang kuat untuk mengikat benda.'],
  ['saw', 'gergaji', 'ger-ga-ji', 'benda', 'noun', 'Alat berbilah besi bergerigi untuk memotong kayu.'],
  ['screwdriver', 'obeng', 'o-beng', 'benda', 'noun', 'Alat bertangkai dengan ujung pipih atau silang untuk memutar sekrup.'],
  ['slide', 'perosotan', 'pe-ro-sot-an', 'benda', 'noun', 'Wahana papan miring licin di taman untuk meluncur turun.'],
  ['swing', 'ayunan', 'a-yun-an', 'benda', 'noun', 'Tempat duduk bertali gantung di taman untuk berayun maju mundur.'],
  ['teddy_bear', 'boneka beruang', 'bo-ne-ka be-ru-ang', 'benda', 'noun', 'Mainan beruang berbulu halus yang sering dipeluk anak-anak.'],
  ['thermometer', 'termometer', 'ter-mo-me-ter', 'benda', 'noun', 'Alat medis berskala angka untuk mengukur suhu tubuh.'],
  ['watering_can', 'gembor', 'gem-bor', 'benda', 'noun', 'Wadah air bercorong berlubang banyak untuk menyiram tanaman.'],
  // Additional tools, science, sport, stationery, and food items to exceed 520+
  ['atom', 'atom', 'a-tom', 'benda', 'noun', 'Partikel sangat kecil penyusun segala benda di alam semesta.'],
  ['beaker_1', 'gelas ukur', 'ge-las u-kur', 'sekolah', 'noun', 'Wadah kaca berskala di laboratorium untuk mengukur volume cairan.'],
  ['microscope', 'mikroskop', 'mik-ro-skop', 'sekolah', 'noun', 'Alat optik pembesar untuk mengamati benda yang sangat kecil.'],
  ['test_tube', 'tabung reaksi', 'ta-bung re-ak-si', 'sekolah', 'noun', 'Tabung kaca kecil di laboratorium untuk mencampur bahan percobaan.'],
  ['planets', 'planet', 'pla-net', 'alam', 'noun', 'Benda langit besar yang mengorbit mengelilingi matahari.'],
  ['satellite', 'satelit', 'sa-te-lit', 'alam', 'noun', 'Wahana atau benda langit yang mengitari planet di luar angkasa.'],
  ['comet', 'komet', 'ko-met', 'alam', 'noun', 'Bintang berekor dari es dan debu yang melintas di tata surya.'],
  ['badminton_racket', 'raket', 'ra-ket', 'benda', 'noun', 'Alat pemukul berjaring senar untuk bermain bulu tangkis.'],
  ['shuttlecock', 'kok', 'kok', 'benda', 'noun', 'Bola berbulu ringan yang dipukul dalam permainan bulu tangkis.'],
  ['basketball_ball', 'bola basket', 'bo-la bas-ket', 'benda', 'noun', 'Bola besar berwarna oranye yang dipantulkan ke dalam keranjang.'],
  ['football', 'bola sepak', 'bo-la se-pak', 'benda', 'noun', 'Bola bundar bermotif segi lima yang ditendang di lapangan.'],
  ['medal', 'medali', 'me-da-li', 'benda', 'noun', 'Lencana penghargaan bertali yang dikalungkan kepada pemenang.'],
  ['tennis', 'tenis', 'te-nis', 'benda', 'noun', 'Olahraga memukul bola kecil melewati net dengan raket.'],
  ['volleyball', 'bola voli', 'bo-la vo-li', 'benda', 'noun', 'Olahraga memukul bola melambung melewati jaring tinggi.'],
  ['wheelbarrow', 'gerobak dorong', 'ge-ro-bak do-rong', 'benda', 'noun', 'Alat angkut beroda satu di depan untuk membawa tanah atau pasir.'],
  ['rake', 'garu', 'ga-ru', 'benda', 'noun', 'Alat kebun bergigi banyak untuk mengumpulkan daun kering.'],
  ['hoe', 'cangkul', 'cang-kul', 'benda', 'noun', 'Alat pertanian bermata lebar untuk menggali dan menggemburkan tanah.'],
  ['hose', 'selang air', 'se-lang a-ir', 'benda', 'noun', 'Pipa lentur panjang untuk mengalirkan air saat menyiram tanaman.'],
  ['lawnmower', 'mesin rumput', 'me-sin rum-put', 'benda', 'noun', 'Alat beroda untuk memotong rumput halaman agar rapi.'],
  ['spade', 'sekop', 'se-kop', 'benda', 'noun', 'Alat bertangkai dengan bilah datar untuk menyendok pasir atau tanah.'],
  ['bolt', 'baut', 'ba-ut', 'benda', 'noun', 'Batang logam berulir yang dipasangkan dengan mur.'],
  ['chisel', 'pahat', 'pa-hat', 'benda', 'noun', 'Alat pertukangan berujung tajam pipih untuk mengukir kayu.'],
  ['drill_electric', 'bor listrik', 'bor lis-trik', 'benda', 'noun', 'Alat mesin berputar untuk membuat lubang pada kayu atau tembok.'],
  ['pliers', 'tang', 'tang', 'benda', 'noun', 'Alat penjepit logam untuk memotong atau membengkokkan kawat.'],
  ['sandpaper', 'amplas', 'am-plas', 'benda', 'noun', 'Kertas kasar untuk menghaluskan permukaan kayu.'],
  ['wrench', 'kunci pas', 'kun-ci pas', 'benda', 'noun', 'Alat logam untuk mengencangkan dan melonggarkan mur atau baut.'],
  ['calendar', 'kalender', 'ka-len-der', 'sekolah', 'noun', 'Daftar tanggal, hari, dan bulan dalam satu tahun.'],
  ['certificate', 'sertifikat', 'ser-ti-fi-kat', 'sekolah', 'noun', 'Surat penghargaan resmi tanda kelulusan atau prestasi.'],
  ['clipboard', 'papan jalan', 'pa-pan ja-lan', 'sekolah', 'noun', 'Papan alas tulis berpenjepit di bagian atasnya.'],
  ['glue_stick', 'lem batang', 'lem ba-tang', 'sekolah', 'noun', 'Perekat padat berbentuk tabung putar yang praktis untuk kertas.'],
  ['notepad', 'buku memo', 'bu-ku me-mo', 'sekolah', 'noun', 'Buku saku kecil untuk menulis catatan singkat.'],
  ['tape_measure', 'meteran', 'me-ter-an', 'benda', 'noun', 'Pita pengukur panjang yang dapat digulung rapi.'],
  ['ambulance', 'ambulans', 'am-bu-lans', 'transportasi', 'noun', 'Mobil darurat bersirene pengangkut pasien.'],
  ['canoe', 'kano', 'ka-no', 'transportasi', 'noun', 'Perahu ramping kecil yang digerakkan dengan dayung.'],
  ['ferry', 'kapal feri', 'ka-pal fe-ri', 'transportasi', 'noun', 'Kapal besar penyeberangan penumpang dan kendaraan antarpulau.'],
  ['parachute', 'parasut', 'pa-ra-sut', 'benda', 'noun', 'Payung udara lebar dari kain ringan untuk mendarat dari ketinggian.'],
  ['steam_train', 'kereta uap', 'ke-re-ta u-ap', 'transportasi', 'noun', 'Kereta api klasik bertenaga uap air yang mengepulkan asap.'],
  ['toaster', 'pemanggang roti', 'pe-mang-gang ro-ti', 'rumah', 'noun', 'Alat dapur listrik untuk memanggang irisan roti tawar.'],
  ['blender_drinks', 'blender', 'blen-der', 'rumah', 'noun', 'Alat dapur bermata pisau putar untuk menghaluskan buah menjadi jus.'],
  ['can_opener', 'pembuka kaleng', 'pem-bu-ka ka-leng', 'rumah', 'noun', 'Alat dapur untuk memotong tutup kaleng makanan dengan aman.'],
  ['vacuum_cleaner_1', 'penyedot debu', 'pe-nye-dot de-bu', 'rumah', 'noun', 'Alat elektronik rumah tangga untuk menghisap debu di karpet dan lantai.'],
  ['clothes_hanger', 'gantungan baju', 'gan-tung-an ba-ju', 'rumah', 'noun', 'Alat berbentuk bahu segitiga untuk menggantung pakaian di lemari.'],
  ['bin_bag', 'kantong sampah', 'kan-tong sam-pah', 'rumah', 'noun', 'Plastik besar tempat mengumpulkan sampah rumah tangga.'],
  ['first_aid_box', 'kotak P3K', 'ko-tak P3K', 'rumah', 'noun', 'Kotak berisi perban dan obat ringan untuk pertolongan pertama.'],
  ['stethoscope', 'stetoskop', 'ste-to-skop', 'benda', 'noun', 'Alat medis dokter untuk mendengarkan detak jantung dan napas.'],
  ['syringe', 'alat suntik', 'a-lat sun-tik', 'benda', 'noun', 'Alat medis berjarum halus untuk memasukkan obat atau vaksin.'],
  ['recycle_logo', 'daur ulang', 'da-ur u-lang', 'alam', 'noun', 'Proses mengolah kembali sampah plastik atau kertas menjadi barang berguna.'],
  ['art_room', 'ruang seni', 'ru-ang se-ni', 'sekolah', 'noun', 'Ruangan di sekolah tempat siswa menggambar, melukis, dan berkarya.'],
  ['music_room', 'ruang musik', 'ru-ang mu-sik', 'sekolah', 'noun', 'Ruangan tempat berlatih memainkan alat musik dan bernyanyi.'],
  ['science_room', 'laboratorium', 'la-bo-ra-to-ri-um', 'sekolah', 'noun', 'Ruangan khusus di sekolah untuk melakukan percobaan sains.'],
  ['apron', 'celemek', 'ce-le-mek', 'pakaian', 'noun', 'Kain pelindung bagian depan baju saat memasak atau melukis.'],
  ['bow_tie', 'dasi kupu-kupu', 'da-si ku-pu-ku-pu', 'pakaian', 'noun', 'Dasi berbentuk pita simetris yang dipasang di kerah kemeja.'],
  ['earrings', 'anting', 'an-ting', 'pakaian', 'noun', 'Perhiasan kecil yang dipasang pada daun telinga.'],
  ['bracelet_1', 'gelang', 'ge-lang', 'pakaian', 'noun', 'Perhiasan melingkar yang dikenakan di pergelangan tangan.'],
  ['gloves', 'sarung tangan', 'sa-rung ta-ngan', 'pakaian', 'noun', 'Pelindung tangan berbahan kain atau karet.'],
  ['beehive', 'sarang lebah', 'sa-rang le-bah', 'alam', 'noun', 'Rumah tempat koloni lebah membuat madu.'],
  ['spiders_web', 'jaring laba-laba', 'ja-ring la-ba-la-ba', 'alam', 'noun', 'Anyaman benang halus berbentuk melingkar buatan laba-laba.'],
  ['nest', 'sarang burung', 'sa-rang bu-rung', 'alam', 'noun', 'Tempat bertelur dari ranting dan daun kering di atas pohon.'],
  ['aquarium', 'akuarium', 'a-ku-a-ri-um', 'rumah', 'noun', 'Wadah kaca berisi air tempat memelihara ikan hias.'],
  ['goldfish', 'ikan mas', 'i-kan mas', 'hewan', 'noun', 'Ikan hias berwarna oranye keemasan yang dipelihara di akuarium.'],
  ['dolphin', 'lumba-lumba', 'lum-ba-lum-ba', 'hewan', 'noun', 'Mamalia laut cerdas yang ramah dan pandai melompat.'],
  ['crab', 'kepiting', 'ke-pi-ting', 'hewan', 'noun', 'Hewan bercangkang dengan sepasang capit kuat.'],
  ['caterpillar', 'ulat', 'u-lat', 'hewan', 'noun', 'Larva beruas pemakan daun sebelum berubah menjadi kupu-kupu.'],
  ['antelope', 'antelop', 'an-te-lop', 'hewan', 'noun', 'Hewan mamalia bertanduk ramping yang berlari gesit di padang rumput.'],
  ['camel', 'unta', 'un-ta', 'hewan', 'noun', 'Hewan berpunuk yang tangguh berjalan di gurun pasir.'],
  ['polar_bear', 'beruang kutub', 'be-ru-ang ku-tub', 'hewan', 'noun', 'Beruang berbulu putih tebal yang hidup di daerah bersalju.'],
  ['reindeer', 'rusa kutub', 'ru-sa ku-tub', 'hewan', 'noun', 'Rusa bertanduk besar yang hidup di wilayah dingin utara.'],
  ['bee_bumble', 'lebah dengung', 'le-bah de-ngung', 'hewan', 'noun', 'Lebah berbulu besar yang membantu penyerbukan bunga.'],
  ['clover', 'semanggi', 'se-mang-gi', 'tumbuhan', 'noun', 'Tanaman kecil berdaun tiga atau empat helai yang tumbuh di rumput.'],
  ['daisy', 'bunga aster', 'bu-nga as-ter', 'tumbuhan', 'noun', 'Bunga kecil berkelopak putih dengan bagian tengah kuning cerah.'],
  ['acorn', 'biji ek', 'bi-ji ek', 'tumbuhan', 'noun', 'Buah kecil bertopi keras dari pohon ek.'],
  ['pine_cone', 'buah pinus', 'bu-ah pi-nus', 'tumbuhan', 'noun', 'Kerucut berkayu bersisik dari pohon pinus.'],
  ['mushroom', 'jamur', 'ja-mur', 'tumbuhan', 'noun', 'Tumbuhan bertudung seperti payung yang tumbuh di tempat lembap.'],

  // KATA KERJA (Verbs)
  ['ask_,_to', 'bertanya', 'ber-ta-nya', 'kerja', 'verb', 'Meminta keterangan atau penjelasan kepada guru atau teman.', 'menjawab'],
  ['bake_,_to', 'memanggang', 'me-mang-gang', 'kerja', 'verb', 'Memasak adonan kue atau roti di dalam oven panas.'],
  ['blow_,_to', 'meniup', 'me-ni-up', 'kerja', 'verb', 'Menghembuskan napas dari mulut untuk menggerakkan balon atau lilin.'],
  ['bounce_,_to', 'memantul', 'me-man-tul', 'kerja', 'verb', 'Gerakan bola yang kembali naik setelah mengenai lantai.'],
  ['break_,_to', 'memecahkan', 'me-me-cah-kan', 'kerja', 'verb', 'Membuat benda rapuh terbelah menjadi beberapa bagian.'],
  ['brush_teeth_,_to', 'menyikat gigi', 'me-nyi-kat gi-gi', 'kerja', 'verb', 'Membersihkan gigi memakai sikat dan pasta gigi secara teratur.'],
  ['build_,_to', 'membangun', 'mem-ba-ngun', 'kerja', 'verb', 'Menyusun balok atau bahan bangunan menjadi struktur utuh.'],
  ['carry_,_to', 'membawa', 'mem-ba-wa', 'kerja', 'verb', 'Memegang dan memindahkan barang dari satu tempat ke tempat lain.'],
  ['catch_,_to', 'menangkap', 'me-nang-kap', 'kerja', 'verb', 'Menghentikan dan memegang bola yang melayang dengan kedua tangan.', 'melempar'],
  ['chop_,_to', 'memotong', 'me-mo-tong', 'kerja', 'verb', 'Membelah bahan makanan menggunakan pisau di talenan.'],
  ['clap_hands_,_to', 'bertepuk tangan', 'ber-te-puk ta-ngan', 'kerja', 'verb', 'Menyatukan kedua telapak tangan berulang kali sebagai tanda gembira.'],
  ['clean_hands', 'mencuci tangan', 'men-cu-ci ta-ngan', 'kerja', 'verb', 'Membersihkan kedua tangan dengan air mengalir dan sabun.'],
  ['climb_tree_,_to', 'memanjat', 'me-man-jat', 'kerja', 'verb', 'Bergerak naik ke atas batang pohon atau tangga dengan tangan dan kaki.'],
  ['close_,_to', 'menutup', 'me-nu-tup', 'kerja', 'verb', 'Merapatkan kembali pintu, buku, atau kotak agar tertutup.', 'membuka'],
  ['cook_,_to', 'memasak', 'me-ma-sak', 'kerja', 'verb', 'Mengolah bahan makanan mentah dengan api hingga matang.'],
  ['count_,_to', 'menghitung', 'meng-hi-tung', 'kerja', 'verb', 'Menyebutkan angka secara berurutan untuk mengetahui jumlah benda.'],
  ['cut_,_to', 'menggunting', 'meng-gun-ting', 'kerja', 'verb', 'Memisahkan kertas atau kain menggunakan gunting.'],
  ['dance_,_to', 'menari', 'me-na-ri', 'kerja', 'verb', 'Menggerakkan badan secara berirama mengikuti alunan musik.'],
  ['dig_,_to', 'menggali', 'meng-ga-li', 'kerja', 'verb', 'Membuat lubang di tanah menggunakan sekop atau cangkul.'],
  ['draw_,_to', 'menggambar', 'meng-gam-bar', 'kerja', 'verb', 'Membuat coretan bentuk benda atau pemandangan di atas kertas.'],
  ['drink_,_to', 'minum', 'mi-num', 'kerja', 'verb', 'Memasukkan air atau susu ke dalam mulut untuk menghilangkan haus.'],
  ['drive_,_to', 'menyetir', 'me-nye-tir', 'kerja', 'verb', 'Mengemudikan mobil atau bus dengan memegang setir.'],
  ['eat_,_to', 'makan', 'ma-kan', 'kerja', 'verb', 'Mengunyah dan menelan makanan untuk memberi tenaga pada tubuh.'],
  ['fall_over_,_to', 'terjatuh', 'ter-ja-tuh', 'kerja', 'verb', 'Meluncur turun ke lantai secara tidak sengaja karena terpeleset.'],
  ['feed_cat_,_to', 'memberi makan', 'mem-be-ri ma-kan', 'kerja', 'verb', 'Menyediakan makanan untuk hewan peliharaan agar tidak lapar.'],
  ['fold_clothes_,_to', 'melipat', 'me-li-pat', 'kerja', 'verb', 'Menekuk baju atau kertas menjadi rapi dan ringkas.'],
  ['give_,_to', 'memberi', 'mem-be-ri', 'kerja', 'verb', 'Menyerahkan suatu benda dengan tulus kepada orang lain.', 'menerima'],
  ['hear_,_to', 'mendengar', 'men-de-ngar', 'kerja', 'verb', 'Menangkap bunyi atau suara melalui telinga.'],
  ['help_,_to', 'menolong', 'me-no-long', 'kerja', 'verb', 'Membantu teman atau keluarga yang sedang kesulitan.'],
  ['hug_,_to', 'memeluk', 'me-me-luk', 'kerja', 'verb', 'Merangkul orang terdekat dengan kedua tangan sebagai tanda sayang.'],
  ['iron_,_to', 'menyetrika', 'me-nye-tri-ka', 'kerja', 'verb', 'Merapikan pakaian yang kusut menggunakan setrika hangat.'],
  ['jump_,_to', 'melompat', 'me-lom-pat', 'kerja', 'verb', 'Mengangkat tubuh ke udara dengan tolakan kedua kaki.'],
  ['kick_ball_1_,_to', 'menendang', 'me-nen-dang', 'kerja', 'verb', 'Mengayunkan kaki untuk mendorong bola melaju kencang.'],
  ['laughing_lady', 'tertawa', 'ter-ta-wa', 'kerja', 'verb', 'Ekspresi gembira karena mendengar atau melihat hal lucu.'],
  ['look_,_to', 'melihat', 'me-li-hat', 'kerja', 'verb', 'Menggunakan mata untuk mengamati gambar atau benda di sekitar.'],
  ['open_,_to', 'membuka', 'mem-bu-ka', 'kerja', 'verb', 'Menggerakkan pintu, jendela, atau buku agar terbuka.', 'menutup'],
  ['paint_,_to', 'melukis', 'me-lu-kis', 'kerja', 'verb', 'Memberi warna pada gambar menggunakan kuas dan cat.'],
  ['play_,_to', 'bermain', 'ber-ma-in', 'kerja', 'verb', 'Melakukan kegiatan gembira bersama teman saat jam istirahat.'],
  ['point_,_to', 'menunjuk', 'me-nun-juk', 'kerja', 'verb', 'Mengarahkan jari telunjuk ke arah benda yang dimaksud.'],
  ['pour_,_to', 'menuang', 'me-nu-ang', 'kerja', 'verb', 'Mengalirkan air atau susu dari teko ke dalam gelas.'],
  ['pull_,_to', 'menarik', 'me-na-rik', 'kerja', 'verb', 'Menggerakkan benda mendekat ke arah tubuh kita.', 'mendorong'],
  ['push_,_to', 'mendorong', 'men-do-rong', 'kerja', 'verb', 'Memberi tenaga ke depan untuk menjauhkan benda.', 'menarik'],
  ['read_,_to', 'membaca', 'mem-ba-ca', 'kerja', 'verb', 'Melihat dan memahami rangkaian kata pada buku atau layar.'],
  ['ride_horse_,_to', 'menunggang', 'me-nung-gang', 'kerja', 'verb', 'Duduk di atas punggung kuda atau sepeda untuk melaju.'],
  ['run_,_to', 'berlari', 'ber-la-ri', 'kerja', 'verb', 'Melangkahkan kaki dengan cepat melebihi kecepatan berjalan.'],
  ['share_,_to', 'berbagi', 'ber-ba-gi', 'kerja', 'verb', 'Memberikan sebagian makanan atau mainan kepada teman.'],
  ['shout_,_to', 'berteriak', 'ber-te-ri-ak', 'kerja', 'verb', 'Mengeluarkan suara keras memanggil dari jarak jauh.'],
  ['sing_,_to', 'bernyanyi', 'ber-nya-nyi', 'kerja', 'verb', 'Melantunkan syair lagu dengan nada dan irama.'],
  ['sit_,_to', 'duduk', 'du-duk', 'kerja', 'verb', 'Meletakkan tubuh di atas kursi atau lantai dengan tenang.', 'berdiri'],
  ['sleep_male_,_to', 'tidur', 'ti-dur', 'kerja', 'verb', 'Mengistirahatkan tubuh dan memejamkan mata pada malam hari.', 'terjaga'],
  ['smile_,_to', 'tersenyum', 'ter-se-nyum', 'kerja', 'verb', 'Melengkungkan bibir dengan ramah sebagai tanda hati senang.'],
  ['stand_,_to', 'berdiri', 'ber-di-ri', 'kerja', 'verb', 'Menegakkan tubuh bertumpu pada kedua kaki.', 'duduk'],
  ['swim_,_to', 'berenang', 'be-re-nang', 'kerja', 'verb', 'Menggerakkan tangan dan kaki agar tubuh melaju di dalam air.'],
  ['throw_away_,_to', 'membuang', 'mem-bu-ang', 'kerja', 'verb', 'Melempar sampah ke tempat sampah agar lingkungan tetap bersih.'],
  ['tidy_up_,_to', 'merapikan', 'me-ra-pi-kan', 'kerja', 'verb', 'Menata kembali buku dan mainan pada tempatnya semula.'],
  ['touch_,_to', 'menyentuh', 'me-nyen-tuh', 'kerja', 'verb', 'Meraba permukaan benda dengan ujung jari tangan.'],
  ['wait_,_to', 'menunggu', 'me-nung-gu', 'kerja', 'verb', 'Berdiam dengan sabar hingga giliran atau teman datang.'],
  ['walk_,_to', 'berjalan', 'ber-ja-lan', 'kerja', 'verb', 'Melangkahkan kaki secara bergantian dengan tempo santai.'],
  ['wash_clothes_,_to', 'mencuci', 'men-cu-ci', 'kerja', 'verb', 'Membersihkan pakaian kotor dengan air dan sabun.'],
  ['water_plants_,_to', 'menyiram', 'me-nyi-ram', 'kerja', 'verb', 'Menuangkan air ke tanaman agar tumbuh subur dan segar.'],
  ['write_,_to', 'menulis', 'me-nu-lis', 'kerja', 'verb', 'Membuat huruf dan kata di atas kertas menggunakan pensil.'],

  // KATA SIFAT, PERASAAN & POSISI (Adjectives, Feelings, Positions & Antonyms)
  ['above', 'di atas', 'di a-tas', 'posisi', 'adv', 'Posisi benda yang berada lebih tinggi dari benda lain.', 'di bawah'],
  ['after', 'sesudah', 'se-su-dah', 'posisi', 'adv', 'Waktu atau urutan yang datang setelah peristiwa sebelumnya.', 'sebelum'],
  ['angry_lady', 'marah', 'ma-rah', 'perasaan', 'adj', 'Perasaan kesal saat menghadapi sesuatu yang tidak menyenangkan.'],
  ['awake', 'terjaga', 'ter-ja-ga', 'sifat', 'adj', 'Keadaan mata terbuka dan sadar penuh setelah bangun tidur.', 'tidur'],
  ['bad', 'buruk', 'bu-ruk', 'sifat', 'adj', 'Keadaan yang kurang baik atau tidak menyenangkan.', 'baik'],
  ['before', 'sebelum', 'se-be-lum', 'posisi', 'adv', 'Waktu atau urutan yang lebih awal mendahului lainnya.', 'sesudah'],
  ['behind', 'di belakang', 'di be-la-kang', 'posisi', 'adv', 'Posisi benda yang berada di sisi punggung benda lain.', 'di depan'],
  ['below', 'di bawah', 'di ba-wah', 'posisi', 'adv', 'Posisi benda yang berada lebih rendah di bawah benda lain.', 'di atas'],
  ['between', 'di antara', 'di an-ta-ra', 'posisi', 'adv', 'Posisi benda yang berada di tengah-tengah dua benda.'],
  ['bright', 'terang', 'te-rang', 'sifat', 'adj', 'Keadaan ruangan penuh cahaya sehingga semua terlihat jelas.', 'gelap'],
  ['broken', 'rusak', 'ru-sak', 'sifat', 'adj', 'Keadaan benda yang pecah atau tidak dapat berfungsi lagi.'],
  ['clean_room', 'bersih', 'ber-sih', 'sifat', 'adj', 'Keadaan rapi dan bebas dari kotoran atau debu.', 'kotor'],
  ['closed', 'tertutup', 'ter-tu-tup', 'sifat', 'adj', 'Keadaan pintu atau kotak yang tidak memiliki celah terbuka.', 'terbuka'],
  ['drink_cold', 'dingin', 'di-ngin', 'sifat', 'adj', 'Suhu rendah seperti es batu atau udara pegunungan pagi.', 'panas'],
  ['blue_dark', 'gelap', 'ge-lap', 'sifat', 'adj', 'Keadaan tanpa cahaya seperti malam hari saat lampu padam.', 'terang'],
  ['dirty', 'kotor', 'ko-tor', 'sifat', 'adj', 'Keadaan benda yang terkena noda lumpur atau debu.', 'bersih'],
  ['down', 'turun', 'tu-run', 'posisi', 'adv', 'Arah gerakan menuju tempat yang lebih rendah.', 'naik'],
  ['dry', 'kering', 'ke-ring', 'sifat', 'adj', 'Keadaan tidak mengandung air atau sudah dijemur matahari.', 'basah'],
  ['empty', 'kosong', 'ko-song', 'sifat', 'adj', 'Keadaan wadah yang tidak berisi apa pun di dalamnya.', 'penuh'],
  ['fast_2', 'cepat', 'ce-pat', 'sifat', 'adj', 'Gerakan melaju dalam waktu singkat seperti kereta ekspres.', 'lambat'],
  ['fat', 'gemuk', 'ge-muk', 'sifat', 'adj', 'Bentuk tubuh atau benda yang besar dan berisi.', 'kurus'],
  ['full', 'penuh', 'pe-nuh', 'sifat', 'adj', 'Keadaan wadah yang sudah terisi hingga batas paling atas.', 'kosong'],
  ['good', 'baik', 'ba-ik', 'sifat', 'adj', 'Perilaku ramah, jujur, dan terpuji terhadap sesama.', 'buruk'],
  ['happy_lady', 'senang', 'se-nang', 'perasaan', 'adj', 'Perasaan gembira dan ceria dengan senyuman lebar.', 'sedih'],
  ['hard', 'keras', 'ke-ras', 'sifat', 'adj', 'Sifat benda padat seperti batu yang tidak mudah ditekan.', 'lunak'],
  ['heavy', 'berat', 'be-rat', 'sifat', 'adj', 'Benda bermassa besar yang membutuhkan tenaga kuat untuk diangkat.', 'ringan'],
  ['high', 'tinggi', 'ting-gi', 'sifat', 'adj', 'Ukuran jarak dari bawah ke atas yang jauh seperti gunung.', 'rendah'],
  ['hot', 'panas', 'pa-nas', 'sifat', 'adj', 'Suhu tinggi seperti air mendidih atau sinar terik matahari.', 'dingin'],
  ['hungry', 'lapar', 'la-par', 'perasaan', 'adj', 'Rasa ingin segera makan karena perut masih kosong.', 'kenyang'],
  ['in_front', 'di depan', 'di de-pan', 'posisi', 'adv', 'Posisi benda yang berada tepat di muka benda lain.', 'di belakang'],
  ['large', 'besar', 'be-sar', 'sifat', 'adj', 'Ukuran benda yang luas atau melebihi ukuran rata-rata.', 'kecil'],
  ['left', 'kiri', 'ki-ri', 'posisi', 'adv', 'Arah sisi sebelah kiri tubuh kita.', 'kanan'],
  ['light', 'ringan', 'ri-ngan', 'sifat', 'adj', 'Benda bermassa kecil seperti bulu yang mudah diangkat.', 'berat'],
  ['little', 'kecil', 'ke-cil', 'sifat', 'adj', 'Ukuran benda yang mungil seperti semut atau kancing.', 'besar'],
  ['long', 'panjang', 'pan-jang', 'sifat', 'adj', 'Ukuran jarak dari ujung ke ujung yang jauh seperti penggaris.', 'pendek'],
  ['loud', 'nyaring', 'nya-ring', 'sifat', 'adj', 'Suara yang terdengar sangat kuat dan jelas.', 'tenang'],
  ['noisy', 'ramai', 'ra-mai', 'sifat', 'adj', 'Suasana penuh aktivitas dan bunyi banyak orang.', 'tenang'],
  ['old_object', 'lama', 'la-ma', 'sifat', 'adj', 'Keadaan benda yang sudah berusia tua atau sering dipakai.'],
  ['open', 'terbuka', 'ter-bu-ka', 'sifat', 'adj', 'Keadaan pintu atau buku yang tidak tertutup.', 'tertutup'],
  ['outside', 'di luar', 'di lu-ar', 'posisi', 'adv', 'Posisi di halaman terbuka di luar ruangan bangunan.'],
  ['quiet', 'tenang', 'te-nang', 'sifat', 'adj', 'Suasana damai tanpa keributan seperti di perpustakaan.', 'ramai'],
  ['right', 'kanan', 'ka-nan', 'posisi', 'adv', 'Arah sisi sebelah kanan tubuh kita.', 'kiri'],
  ['sad_lady', 'sedih', 'se-dih', 'perasaan', 'adj', 'Perasaan murung dan berduka saat kehilangan sesuatu.', 'senang'],
  ['afraid_lady', 'takut', 'ta-kut', 'perasaan', 'adj', 'Perasaan gentar menghadapi hal yang mengagetkan.'],
  ['sharp', 'tajam', 'ta-jam', 'sifat', 'adj', 'Ujung pensil atau bilah pisau yang sangat runcing.'],
  ['short_2', 'pendek', 'pen-dek', 'sifat', 'adj', 'Ukuran jarak atau tinggi yang tidak panjang.', 'panjang'],
  ['smooth', 'halus', 'ha-lus', 'sifat', 'adj', 'Permukaan benda yang rata dan lembut saat diraba.'],
  ['soft', 'lunak', 'lu-nak', 'sifat', 'adj', 'Sifat benda empuk seperti bantal yang mudah ditekan.', 'keras'],
  ['strong', 'kuat', 'ku-at', 'sifat', 'adj', 'Memiliki tenaga besar untuk mengangkat beban berat.'],
  ['tall', 'tinggi', 'ting-gi', 'sifat', 'adj', 'Ukuran tubuh atau bangunan yang menjulang ke atas.', 'pendek'],
  ['thick', 'tebal', 'te-bal', 'sifat', 'adj', 'Ukuran buku atau kain yang berlapis banyak.', 'tipis'],
  ['thin_2', 'tipis', 'ti-pis', 'sifat', 'adj', 'Ukuran lembaran kertas atau kain yang tidak tebal.', 'tebal'],
  ['thirsty', 'haus', 'ha-us', 'perasaan', 'adj', 'Rasa kering di tenggorokan yang membutuhkan air minum.'],
  ['up', 'naik', 'na-ik', 'posisi', 'adv', 'Arah gerakan menuju tempat yang lebih tinggi.', 'turun'],
  ['wet', 'basah', 'ba-sah', 'sifat', 'adj', 'Keadaan benda yang terkena air hujan atau basuhan air.', 'kering'],
  ['young', 'muda', 'mu-da', 'sifat', 'adj', 'Usia anak-anak atau remaja yang penuh semangat.'],
];

function main() {
  const csvMap = loadCsvSymbols();
  const missing = [];
  const entries = [];
  const usedSlugs = new Set();

  for (const row of CURATED) {
    const [symbolEn, word, syllables, category, pos, clue, antonym] = row;
    if (!csvMap.has(symbolEn)) {
      missing.push(symbolEn);
      continue;
    }
    let slug = toSlug(word);
    if (usedSlugs.has(slug)) {
      slug = `${slug}-${toSlug(symbolEn)}`;
    }
    usedSlugs.add(slug);

    entries.push({
      id: `mb-${slug}`,
      symbolEn,
      slug,
      word,
      syllables,
      category,
      pos,
      clue,
      ...(antonym ? { antonym } : {}),
    });
  }

  if (missing.length > 0) {
    console.warn(`Warning: ${missing.length} symbolEn keys not found in symbol-info.csv:`, missing);
  }

  fs.mkdirSync(OUT_SVG_DIR, { recursive: true });
  for (const file of fs.readdirSync(OUT_SVG_DIR)) {
    if (file.endsWith('.svg')) {
      fs.unlinkSync(path.join(OUT_SVG_DIR, file));
    }
  }

  let copied = 0;
  for (const entry of entries) {
    const zipEntry = `EN-symbols/${entry.symbolEn}.svg`;
    const rawSvg = execFileSync('unzip', ['-p', ZIP_PATH, zipEntry], { encoding: 'utf8' });
    const normalized = normalizeSvg(rawSvg);
    fs.writeFileSync(path.join(OUT_SVG_DIR, `${entry.slug}.svg`), normalized, 'utf8');
    copied++;
  }

  const tsLines = [
    `import type { WordEntry } from '../../lib/literacy/types';`,
    '',
    'export interface MulberryEntry extends WordEntry {',
    "  pos: 'noun' | 'verb' | 'adj' | 'adv' | 'num';",
    '  antonym?: string;',
    '}',
    '',
    'export const MULBERRY_BANK: MulberryEntry[] = [',
  ];

  for (const entry of entries) {
    const obj = {
      id: entry.id,
      word: entry.word,
      category: entry.category,
      syllables: entry.syllables,
      photoUrl: `/symbols/mulberry/${entry.slug}.svg`,
      synonyms: [entry.clue],
      distractors: [],
      clue: entry.clue,
      pos: entry.pos,
      ...(entry.antonym ? { antonym: entry.antonym } : {}),
    };
    tsLines.push(`  ${JSON.stringify(obj)},`);
  }
  tsLines.push('];');
  tsLines.push('');

  fs.writeFileSync(OUT_TS_PATH, tsLines.join('\n'), 'utf8');
  console.log(`Imported ${copied} Mulberry SVGs to ${OUT_SVG_DIR}`);
  console.log(`Generated ${entries.length} entries in ${OUT_TS_PATH}`);
}

main();
