// Buyruqlar izohi: terminal ostidagi “nima degani?” paneli va `man` uchun.
// { d: vazifasi, o: { bayroq: izoh }, a: argument izohi }
export const DOC = {
  pwd: { d: 'joriy papkaning to‘liq yo‘lini ko‘rsatadi' },
  ls: { d: 'papkadagi fayllar ro‘yxati', o: { '-l': 'batafsil: ruxsat, egasi, hajm, vaqt', '-a': 'yashirin fayllar ham (nomi nuqtadan boshlanadi)', '-A': 'yashirinlar ham, lekin . va .. siz', '-h': 'hajmni odam o‘qiydigan qilib (K, M)', '-R': 'ichki papkalar bilan', '-t': 'yangi o‘zgarganlari birinchi', '-r': 'teskari tartib', '-S': 'kattalari birinchi', '-1': 'har qatorga bitta', '-d': 'papkaning o‘zi, ichi emas' }, a: 'qaysi papka yoki fayl' },
  cd: { d: 'boshqa papkaga o‘tadi', a: 'manzil: `..` — yuqoriga, `~` — uy papkasi, `-` — oldingi joy' },
  mkdir: { d: 'papka yaratadi', o: { '-p': 'oradagi papkalarni ham yaratadi, bor bo‘lsa xato bermaydi', '-v': 'nima yaratganini aytadi' }, a: 'yangi papka' },
  touch: { d: 'bo‘sh fayl yaratadi (bor bo‘lsa vaqtini yangilaydi)', a: 'fayl' },
  cat: { d: 'fayl mazmunini chiqaradi', o: { '-n': 'qator raqamlari bilan' }, a: 'fayl' },
  less: { d: 'faylni varaqlab o‘qish (chiqish — q)', a: 'fayl' },
  echo: { d: 'matnni chiqaradi', o: { '-n': 'oxirida yangi qatorsiz', '-e': '`\\n`, `\\t` kabi belgilarni tushunadi' }, a: 'matn' },
  printf: { d: 'matnni qolip bo‘yicha chiqaradi', a: 'qolip va qiymatlar' },
  cp: { d: 'nusxa oladi', o: { '-r': 'papkani ichi bilan', '-v': 'nima qilganini aytadi', '-a': 'ruxsat va vaqtlarni saqlab' }, a: 'manba, so‘ng manzil' },
  mv: { d: 'ko‘chiradi yoki nomini o‘zgartiradi', o: { '-v': 'nima qilganini aytadi', '-n': 'bor faylni ustiga yozmaydi' }, a: 'manba, so‘ng manzil' },
  rm: { d: 'o‘chiradi — savat yo‘q, qaytmaydi', o: { '-r': 'papkani ichi bilan', '-f': 'so‘ramasdan, yo‘q bo‘lsa xatosiz', '-i': 'har birini so‘rab', '-v': 'nima o‘chirganini aytadi' }, a: 'nima o‘chadi' },
  rmdir: { d: 'bo‘sh papkani o‘chiradi', a: 'papka' },
  ln: { d: 'havola yaratadi', o: { '-s': 'simvolik havola (yorliq)' }, a: 'asl fayl, so‘ng havola nomi' },
  tree: { d: 'papkani daraxt ko‘rinishida chizadi', o: { '-a': 'yashirinlar bilan', '-L': 'necha qavat' } },
  head: { d: 'boshidagi qatorlar (standart 10)', o: { '-n': 'nechta qator' }, a: 'fayl' },
  tail: { d: 'oxiridagi qatorlar (standart 10)', o: { '-n': 'nechta qator', '-f': 'yangi qatorlarni kuzatib turadi' }, a: 'fayl' },
  wc: { d: 'sanaydi: qator, so‘z, bayt', o: { '-l': 'faqat qatorlar', '-w': 'faqat so‘zlar', '-c': 'faqat baytlar' }, a: 'fayl' },
  grep: { d: 'naqshga mos qatorlarni topadi', o: { '-i': 'katta-kichik harfni farqlamaydi', '-n': 'qator raqami bilan', '-v': 'mos KELMAGANLARINI', '-c': 'faqat sonini', '-r': 'papka ichini to‘liq', '-l': 'faqat fayl nomlarini', '-E': 'kengaytirilgan regex: `|`, `+`, `()`', '-o': 'faqat mos kelgan bo‘lakni', '-w': 'butun so‘z', '-q': 'jim: faqat chiqish kodi', '-A': 'keyingi N qator bilan', '-B': 'oldingi N qator bilan', '-C': 'atrofidagi N qator bilan', '--include': 'faqat shu nomdagi fayllar' }, a: 'naqsh, so‘ng fayllar' },
  sort: { d: 'qatorlarni saralaydi', o: { '-n': 'son sifatida', '-r': 'teskari', '-u': 'takrorlarsiz', '-k': 'qaysi ustun bo‘yicha', '-t': 'ustunlar ajratkichi', '-h': '10K, 2M kabi hajmlar' }, a: 'fayl' },
  uniq: { d: 'ketma-ket takrorlarni birlashtiradi (avval sort kerak)', o: { '-c': 'har biri necha marta', '-d': 'faqat takrorlanganlar' } },
  cut: { d: 'har qatordan ustun kesadi', o: { '-d': 'ajratkich', '-f': 'qaysi ustunlar', '-c': 'qaysi belgilar' } },
  tr: { d: 'belgilarni almashtiradi', o: { '-d': 'shu belgilarni o‘chiradi', '-s': 'takrorini bittaga tushiradi' }, a: 'nimadan nimaga' },
  sed: { d: 'matnni qoida bo‘yicha o‘zgartiradi', o: { '-i': 'faylning o‘zini o‘zgartiradi', '-n': 'faqat `p` buyurganini chiqaradi', '-E': 'kengaytirilgan regex' }, a: 'qoida: `s/eski/yangi/g`' },
  awk: { d: 'ustunlar bilan ishlaydi: `$1` — birinchi ustun', o: { '-F': 'ustun ajratkichi' }, a: 'dastur: `shart { amal }`' },
  find: { d: 'fayllarni shart bo‘yicha qidiradi', o: { '-name': 'nomi (naqsh, tirnoqda)', '-type': 'f — fayl, d — papka', '-size': 'hajmi: `+10M` — kattaroq', '-mtime': 'necha kun oldin o‘zgargan', '-delete': 'topilganini o‘chiradi', '-exec': 'har biriga buyruq', '-maxdepth': 'necha qavat pastga' }, a: 'qayerdan' },
  xargs: { d: 'kirishdagi qatorlarni buyruqqa argument qilib beradi', o: { '-n': 'bir chaqiruvda nechta', '-I': 'o‘rniga qo‘yish belgisi' }, a: 'bajariladigan buyruq' },
  tee: { d: 'oqimni faylga ham yozadi, keyingisiga ham uzatadi', o: { '-a': 'fayl oxiriga qo‘shadi' }, a: 'fayl' },
  diff: { d: 'ikki faylning farqi', o: { '-u': 'git ko‘rinishida' } },
  chmod: { d: 'fayl ruxsatini o‘zgartiradi', o: { '-R': 'papka ichidagilarni ham' }, a: 'ruxsat (`+x`, `644`), so‘ng fayl' },
  chown: { d: 'fayl egasini o‘zgartiradi (sudo kerak)', a: 'yangi egasi, so‘ng fayl' },
  sudo: { d: 'keyingi buyruqni root (administrator) nomidan bajaradi' },
  whoami: { d: 'siz kimsiz: foydalanuvchi nomi' }, id: { d: 'foydalanuvchi va guruh raqamlari' },
  ps: { d: 'ishlayotgan jarayonlar', o: { aux: 'hamma foydalanuvchiniki, batafsil', '-ef': 'hammasi, ota jarayoni bilan' } },
  kill: { d: 'jarayonga to‘xta signalini yuboradi', o: { '-9': 'SIGKILL — majburan, tozalashga imkon bermay', '-15': 'SIGTERM — odatdagi, xushmuomala' }, a: 'PID — jarayon raqami' },
  pkill: { d: 'nomi bo‘yicha jarayonlarni to‘xtatadi' }, jobs: { d: 'shu terminal fonidagi ishlar' }, top: { d: 'eng ko‘p resurs yeyayotgan jarayonlar' },
  lsof: { d: 'ochiq fayl va portlar', o: { '-i': 'tarmoq ulanishlari: `:3000` — shu port' } }, ss: { d: 'tinglanayotgan portlar', o: { '-t': 'TCP', '-l': 'tinglovchilar', '-n': 'raqam bilan', '-p': 'qaysi jarayon' } },
  env: { d: 'muhit o‘zgaruvchilari' }, export: { d: 'o‘zgaruvchini bola jarayonlarga ham ko‘rinadigan qiladi' }, unset: { d: 'o‘zgaruvchini o‘chiradi' },
  which: { d: 'buyruq qaysi fayldan ishga tushadi' }, type: { d: 'buyruq nima ekanini aytadi: dastur, builtin yoki alias' }, alias: { d: 'buyruqqa qisqa nom beradi' }, history: { d: 'ilgari yozilgan buyruqlar' },
  date: { d: 'sana va vaqt', a: 'ko‘rinishi: `+%F`' }, sleep: { d: 'N soniya kutadi' }, clear: { d: 'ekranni tozalaydi (Ctrl+L)' }, man: { d: 'buyruq qo‘llanmasi' }, seq: { d: 'sonlar ketma-ketligi' },
  bash: { d: 'skriptni bajaradi', o: { '-x': 'har buyruqni ko‘rsatib', '-c': 'satrdagi buyruqni' }, a: 'skript fayli' }, source: { d: 'faylni shu shell’ning o‘zida bajaradi' }, test: { d: 'shartni tekshiradi' }, read: { d: 'kirishdan bitta qator o‘qiydi' }, set: { d: 'shell sozlamalari', o: { '-e': 'xatoda to‘xtash', '-u': 'yo‘q o‘zgaruvchi — xato', '-o': 'nomli sozlama (pipefail)', '-x': 'buyruqlarni ko‘rsatish' } }, exit: { d: 'shell’dan chiqish kodi bilan chiqadi' },
  curl: { d: 'HTTP so‘rov yuboradi', o: { '-I': 'faqat sarlavhalar (HEAD)', '-i': 'sarlavha va tana', '-s': 'jarayon ko‘rsatkichisiz', '-X': 'metod', '-d': 'tana (POST)', '-H': 'sarlavha qo‘shadi', '-L': 'redirect ortidan boradi', '-o': 'faylga yozadi', '-v': 'butun muloqotni ko‘rsatadi', '-f': '4xx/5xx da xato kodi bilan chiqadi', '--json': 'JSON tana bilan POST' }, a: 'manzil (URL)' },
  ping: { d: 'server javob beradimi va qancha vaqtda', o: { '-c': 'necha marta' } }, dig: { d: 'DNS yozuvlarini so‘raydi', o: { '+short': 'faqat javob' }, a: 'domen' },
  ssh: { d: 'boshqa kompyuterga xavfsiz ulanish' }, 'ssh-keygen': { d: 'SSH kalit juftligini yaratadi', o: { '-t': 'kalit turi (ed25519)', '-C': 'izoh, odatda email' } },
  sha256sum: { d: 'faylning SHA-256 xeshi' }, base64: { d: 'baytlarni matnga aylantiradi', o: { '-d': 'teskarisi' } }, xxd: { d: 'fayl baytlari (hex)' }, stat: { d: 'fayl haqida to‘liq ma’lumot' }, file: { d: 'fayl turi' }, du: { d: 'papka qancha joy olgan', o: { '-s': 'jami', '-h': 'odam o‘qiydigan' } }, df: { d: 'diskda qancha joy bor', o: { '-h': 'odam o‘qiydigan' } },
  nano: { d: 'oddiy matn muharriri', a: 'fayl' }, vim: { d: 'matn muharriri', a: 'fayl' },
}

export const GIT = {
  init: { d: 'shu papkada yangi repo boshlaydi (`.git` papkasi)', o: { '-b': 'birinchi branch nomi', '--bare': 'ish papkasisiz (server uchun)' } },
  clone: { d: 'masofaviy repo’ni tarixi bilan ko‘chirib oladi', o: { '--depth': 'faqat oxirgi N commit' }, a: 'manzil' },
  config: { d: 'sozlamalarni ko‘radi yoki o‘zgartiradi', o: { '--global': 'shu kompyuterdagi hamma repo uchun', '--list': 'hammasini ko‘rsatadi', '--unset': 'o‘chiradi' } },
  status: { d: 'hozirgi holat: nima o‘zgardi, nima tayyor', o: { '-s': 'qisqa ko‘rinish', '-b': 'branch bilan' } },
  add: { d: 'o‘zgarishni index’ga (keyingi commit’ga) qo‘shadi', o: { '-A': 'hammasini, o‘chirilganlarni ham', '-u': 'faqat kuzatilayotganlarini', '-p': 'bo‘laklab tanlab' }, a: 'fayl yoki `.` — hammasi' },
  commit: { d: 'index’dagi holatni tarixga yozadi', o: { '-m': 'xabar', '-a': 'kuzatilayotgan o‘zgarishlarni avval qo‘shadi', '--amend': 'oxirgi commit o‘rniga yangisini yozadi', '--no-edit': 'xabarni o‘zgartirmaydi', '--allow-empty': 'o‘zgarishsiz commit', '--fixup': 'keyin birlashtiriladigan tuzatish', '--no-verify': 'hook’larni chetlab o‘tadi' } },
  log: { d: 'commitlar tarixi', o: { '--oneline': 'har biri bitta qatorda', '--graph': 'shoxlarni chizib', '--all': 'hamma branch', '-n': 'nechta', '-p': 'o‘zgarishlari bilan', '--stat': 'qaysi fayllar', '--author': 'muallif bo‘yicha', '--grep': 'xabar bo‘yicha', '-S': 'shu matn qo‘shilgan/o‘chirilgan commitlar', '--follow': 'fayl nomi o‘zgarsa ham' } },
  diff: { d: 'farqni ko‘rsatadi: standart — ish papkasi va index orasi', o: { '--staged': 'index va oxirgi commit orasi', '--cached': '--staged bilan bir xil', '--stat': 'faqat hisobot', '--name-only': 'faqat nomlar' } },
  show: { d: 'bitta commit’ni to‘liq ko‘rsatadi', a: 'commit yoki `commit:fayl`' },
  branch: { d: 'branch’lar ro‘yxati yoki yangisini yaratish', o: { '-d': 'birlashtirilganini o‘chiradi', '-D': 'majburan o‘chiradi', '-m': 'nomini o‘zgartiradi', '-a': 'masofaviylar bilan', '-v': 'oxirgi commit bilan', '-vv': 'upstream bilan', '--show-current': 'hozirgisi' } },
  switch: { d: 'boshqa branch’ga o‘tadi', o: { '-c': 'yangi yaratib o‘tadi', '--detach': 'branch’siz, commit’ning o‘ziga', '-': 'oldingi branch’ga' }, a: 'branch' },
  checkout: { d: 'branch’ga o‘tadi yoki faylni tiklaydi (eski, ikki vazifali buyruq)', o: { '-b': 'yangi branch yaratib o‘tadi', '--': 'shundan keyin fayllar', '--ours': 'konfliktda bizning variant', '--theirs': 'konfliktda ularning varianti' } },
  merge: { d: 'boshqa branch’ni hozirgisiga qo‘shadi', o: { '--no-ff': 'fast-forward bo‘lsa ham merge commit', '--ff-only': 'faqat fast-forward', '--squash': 'hammasini bitta o‘zgarish qilib', '--abort': 'konfliktdan voz kechish', '-m': 'xabar' }, a: 'qo‘shiladigan branch' },
  rebase: { d: 'commitlaringizni boshqa asos ustiga qaytadan qo‘yadi', o: { '-i': 'interaktiv: tartib, birlashtirish, o‘chirish', '--continue': 'konflikt yechildi, davom', '--abort': 'boshlang‘ich holatga', '--skip': 'shu commit’ni tashlab', '--onto': 'aniq asos' }, a: 'yangi asos' },
  'cherry-pick': { d: 'bitta commit’ni shu yerga nusxalaydi', o: { '--continue': 'davom', '--abort': 'bekor qilish', '-x': 'manba xeshini xabarga yozadi' }, a: 'commit' },
  revert: { d: 'commit’ni bekor qiluvchi YANGI commit yaratadi', o: { '--no-edit': 'tayyor xabar bilan' }, a: 'bekor qilinadigan commit' },
  reset: { d: 'branch’ni boshqa commit’ga suradi', o: { '--soft': 'faqat branch suriladi, o‘zgarishlar index’da qoladi', '--mixed': 'index ham tozalanadi (standart)', '--hard': 'ish papkasi ham — saqlanmagan ishlar yo‘qoladi' }, a: 'qayerga: `HEAD~1` — bitta orqaga' },
  restore: { d: 'faylni tiklaydi', o: { '--staged': 'index’dan chiqaradi, faylga tegmaydi', '--source': 'qaysi commit’dan' }, a: 'fayl' },
  stash: { d: 'tugallanmagan ishni vaqtincha chetga oladi', o: { pop: 'qaytarib oladi', list: 'ro‘yxat', '-u': 'yangi fayllar bilan', '-m': 'izoh', apply: 'qaytaradi, lekin o‘chirmaydi', drop: 'o‘chiradi' } },
  tag: { d: 'commit’ga nom (versiya) beradi', o: { '-a': 'izohli tag', '-m': 'izoh', '-d': 'o‘chiradi' } },
  remote: { d: 'masofaviy repo manzillari', o: { '-v': 'manzillari bilan', add: 'yangisini qo‘shadi' } },
  fetch: { d: 'masofaviy commitlarni oladi, sizning branch’ingizga tegmaydi', o: { '--prune': 'o‘chirilgan masofaviy branch’larni tozalaydi' } },
  pull: { d: 'fetch + merge (yoki rebase)', o: { '--rebase': 'merge o‘rniga rebase', '--ff-only': 'faqat fast-forward' } },
  push: { d: 'commitlaringizni masofaviy repo’ga yuboradi', o: { '-u': 'upstream’ni eslab qoladi', '--force': 'majburan: begona commitlarni o‘chirib yuborishi mumkin', '--force-with-lease': 'majburan, lekin birov yozgan bo‘lsa to‘xtaydi', '--delete': 'masofaviy branch’ni o‘chiradi', '--tags': 'taglar bilan' } },
  reflog: { d: 'HEAD qayerlarda bo‘lgani — “yo‘qolgan” commit shu yerdan topiladi' },
  blame: { d: 'har qatorni oxirgi kim va qachon o‘zgartirgan', a: 'fayl' },
  bisect: { d: 'xato qaysi commit’da kelganini yarmidan bo‘lib qidiradi', o: { start: 'boshlash', good: 'bu yerda ishlaydi', bad: 'bu yerda buzuq', run: 'tekshiruvni avtomatlashtirish', reset: 'tugatish' } },
  rm: { d: 'faylni o‘chirib, buni index’ga yozadi', o: { '--cached': 'faqat kuzatuvdan chiqaradi, fayl qoladi' } }, mv: { d: 'fayl nomini git bilan birga o‘zgartiradi' }, clean: { d: 'kuzatilmayotgan fayllarni o‘chiradi', o: { '-n': 'faqat ko‘rsatadi', '-f': 'rostdan o‘chiradi', '-d': 'papkalarni ham' } },
  'cat-file': { d: 'git obyektining ichini ko‘rsatadi', o: { '-p': 'o‘qiladigan ko‘rinishda', '-t': 'turi: blob, tree, commit' } }, 'hash-object': { d: 'fayl mazmunining git xeshi' }, 'ls-files': { d: 'index’dagi fayllar', o: { '-s': 'xeshlari bilan' } }, 'rev-parse': { d: 'nomni to‘liq xeshga aylantiradi' }, 'ls-tree': { d: 'commit’dagi papka mazmuni' }, 'merge-base': { d: 'ikki branch’ning umumiy ajdodi' },
}

const OPS = { '|': 'chap buyruqning natijasi — o‘ngdagisiga kirish bo‘ladi', '>': 'natijani faylga yozadi (eskisi o‘chadi)', '>>': 'natijani fayl oxiriga qo‘shadi', '<': 'fayl mazmuni — buyruqqa kirish', '2>': 'xato xabarlarini shu yerga', '2>&1': 'xatolar ham oddiy natija bilan birga', '&&': 'chapdagisi muvaffaqiyatli bo‘lsagina keyingisi', '||': 'chapdagisi yiqilsagina keyingisi', ';': 'keyingisi har holda bajariladi', '&': 'fonda ishlaydi, terminal bo‘shaydi', '<<': 'keyingi qatorlar — belgigacha — kirish bo‘ladi', '<<<': 'shu matnning o‘zi — kirish', '&>': 'natija ham, xato ham faylga' }

// satrni bo‘laklarga ajratib izohlaydi: [{ s: matn, d: izoh, k: tur }]
export function explain(line) {
  const out = [], re = /\s+|(2>&1|&>|&&|\|\||>>|<<<|<<-?|2>>?|[|;<>&])|((?:"(?:\\.|[^"\\])*"|'[^']*'|\\.|\$\([^)]*\)|[^\s|;<>&"'\\])+)/g
  let m, head = null, sub = null, target = false
  while ((m = re.exec(line))) {
    if (m[1]) { out.push({ s: m[1], d: OPS[m[1]] || '', k: 'op' }); if (/^(\||;|&&|\|\||&)$/.test(m[1])) { head = sub = null } else target = m[1] !== '2>&1'; continue }
    const w = m[2]; if (!w) continue
    if (target) { out.push({ s: w, d: w === '/dev/null' ? '“hech qayer”: yozilgan narsa yo‘qoladi' : 'fayl', k: 'arg' }); target = false; continue }
    if (!head) {
      if (/^[A-Za-z_]\w*=/.test(w)) { out.push({ s: w, d: 'o‘zgaruvchi', k: 'arg' }); continue }
      head = w; const D = DOC[w]; out.push({ s: w, d: w === 'git' ? 'versiyalar nazorati' : D ? D.d : w.startsWith('./') ? 'shu papkadagi dasturni ishga tushiradi' : '', k: 'cmd' }); if (w === 'sudo' || w === 'xargs') head = null; continue
    }
    if (head === 'git' && !sub && w[0] !== '-') { sub = w; out.push({ s: w, d: GIT[w] ? GIT[w].d : '', k: 'cmd' }); continue }
    const D = head === 'git' ? GIT[sub] : DOC[head], key = w.split('=')[0], O = (D && D.o) || {}
    if (O[key]) { out.push({ s: w, d: O[key], k: 'opt' }); continue }
    if (/^-[A-Za-z0-9]{2,}$/.test(w) && D && ![...w.slice(1)].every(c => /\d/.test(c))) { const l = [...w.slice(1)].map(c => ['-' + c, O['-' + c]]); if (l.some(x => x[1])) { l.forEach(([s, d]) => d && out.push({ s, d, k: 'opt' })); continue } }
    if (/^-\d+$/.test(w)) { out.push({ s: w, d: `${w.slice(1)} ta`, k: 'opt' }); continue }
    if (w === '.') { out.push({ s: w, d: 'shu papka', k: 'arg' }); continue }
    out.push({ s: w, d: /^\$\(/.test(w) ? 'ichidagi buyruq natijasi shu yerga qo‘yiladi' : /[*?]/.test(w) && !/^['"]/.test(w) ? 'naqsh: shell uni mos fayl nomlariga yoyadi' : /^HEAD/.test(w) ? 'hozirgi commit' + (/[~^]/.test(w) ? 'dan orqaga' : '') : /^\$/.test(w) ? 'o‘zgaruvchi qiymati' : '', k: w[0] === '-' ? 'opt' : 'arg' })
  }
  return out
}

export function man(name) {
  const [c, s] = (name || '').split('-').length > 1 && name.startsWith('git-') ? ['git', name.slice(4)] : [name]
  const D = c === 'git' && s ? GIT[s] : DOC[c]
  if (c === 'git' && !s) return 'GIT — versiyalar nazorati\n\n' + Object.entries(GIT).map(([k, v]) => `  ${k.padEnd(12)} ${v.d}`).join('\n') + '\n\nBatafsil: man git-commit'
  if (!D) return null
  const strip = x => x.replace(/`/g, '')
  return `${name.toUpperCase()}\n    ${name} — ${strip(D.d)}\n` + (D.a ? `\nARGUMENT\n    ${strip(D.a)}\n` : '') + (D.o ? '\nBAYROQLAR\n' + Object.entries(D.o).map(([k, v]) => `    ${k.padEnd(12)} ${strip(v)}`).join('\n') : '')
}
