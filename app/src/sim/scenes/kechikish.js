// Kechikish shkalasi: logarifmik ustunlar
import { isNarrow } from '../player.js'
const R = [['L1 kesh', 0, '1 ns', '1 soniya', 'violet'], ['RAM', 2, '100 ns', '1,5 daqiqa', 'violet'], ['NVMe disk', 4.7, '50 µs', '14 soat', 'blue'], ['Bir data-markaz', 5.7, '0,5 ms', '6 kun', 'teal'], ['Redis GET', 5.85, '0,7 ms', '8 kun', 'teal'], ['Baza: 1 qator', 6.18, '1,5 ms', '17 kun', 'amber'], ['Toshkent → Frankfurt', 7.93, '85 ms', '2,7 yil', 'coral'], ['Claude: 1-token', 8.9, '0,8 s', '25 yil', 'coral']]
export default {
  kind: 'blocks', title: 'Kechikish zinapoyasi', start: 7, cam: { h: 440, az: -.3, el: .34, floor: .7, pad: { x: 30, t: 30, b: 14 } },
  intro: 'Balandlik — **logarifmik**: har bir birlik balandlik — o‘n baravar sekin. His qilish uchun: agar protsessor keshi 1 soniya bo‘lsa, qolganlari qancha bo‘lardi?',
  watch: ['Eng katta sakrash qayerda?', 'Qaysi biriga kod bilan ta’sir qilib bo‘lmaydi?'],
  steps: [
    { t: 'Protsessor keshi — 1 ns', d: 'O‘lchov birligimiz: **1 soniya** deb olaylik.' },
    { t: 'RAM — 100 ns', d: 'Bir yarim **daqiqa**. Oddiy `Map` dan o‘qish shu yerda.' },
    { t: 'NVMe disk — 50 µs', d: '**14 soat**. Bazada indeks RAM’ga sig‘masa, har qidiruv shu zinaga tushadi.' },
    { t: 'Qo‘shni server — 0,5 ms', d: '**6 kun**. Tarmoqqa birinchi chiqish: xotiradan besh ming marta sekin.' },
    { t: 'Redis — 0,7 ms', d: '**8 kun**. Redis tez — lekin vaqtning deyarli hammasi tarmoqda. Shuning uchun 100 ta `GET` o‘rniga bitta `MGET`.' },
    { t: 'Baza, bitta qator — 1,5 ms', d: '**17 kun**. Sikl ichida 100 marta — 150 ms: N+1 muammosi aynan shu yerda tug‘iladi.' },
    { t: 'Toshkent → Frankfurt — 85 ms', d: '**2,7 yil**. Yorug‘lik tezligi: kod bilan tuzatib bo‘lmaydi. Yagona yo‘l — yaqinroq javob berish: CDN yoki yaqin region.', ask: { q: 'Sahifa Frankfurtdagi API’ga ketma-ket 6 ta so‘rov yuboryapti. Kamida qancha kutiladi?', o: ['85 ms', '510 ms', '170 ms'], a: 1, w: '6 × 85. Parallel yuborsangiz yoki bitta so‘rovga yig‘sangiz — 85 ms. Bazani tezlashtirish bu yerda **yordam bermaydi**.' } },
    { t: 'Claude, birinchi token — 0,8 s', d: '**25 yil**. Bazadan 500 marta sekin. Uni sinxron zanjirga qo‘ysangiz, butun javob vaqtini u belgilaydi — shuning uchun oqim (stream) yoki fon.' },
  ],
  end: { t: 'Uch xulosa', d: 'Tarmoqqa chiqishni kamaytiring. Masofani CDN bilan qisqartiring. AI’ni kutdirmang — oqim bilan ko‘rsating.' },
  draw: i => R.map(([l, h, t, h2, c], k) => { const on = k === i, seen = k <= i; return { id: 'k' + k, p: [(k - 3.5) * 1.28, 0, 0], z: [1.0, seen ? .22 + h * .47 : .12, 1.0], c: on ? c : seen ? c : 'body2', g: on ? .22 : 0, o: 1, l: on || (seen && k % 2 === i % 2) ? l : seen || isNarrow() ? null : l, ls: on ? `${t} ≈ ${h2}` : null, lc: on ? 'on' : 'sm', la: 1, k: 2.4 } }),
}
