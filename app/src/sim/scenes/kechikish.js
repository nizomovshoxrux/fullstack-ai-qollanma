// Kechikish shkalasi: logarifmik ustunlar
import { isNarrow } from '../ekran.js'
const R = [['L1 kesh', 0, '1 ns', '1 soniya', 'violet'], ['RAM', 2, '100 ns', '1,5 daqiqa', 'violet'], ['NVMe disk', 4.7, '50 µs', '14 soat', 'blue'], ['Bir data-markaz', 5.7, '0,5 ms', '6 kun', 'teal'], ['Redis GET', 5.85, '0,7 ms', '8 kun', 'teal'], ['Baza: 1 qator', 6.18, '1,5 ms', '17 kun', 'amber'], ['Toshkent → Frankfurt', 7.93, '85 ms', '2,7 yil', 'coral'], ['Claude: 1-token', 8.9, '0,8 s', '25 yil', 'coral']]
export default {
  kind: 'blocks', title: 'Nima qancha vaqt oladi?', start: 7, cam: { h: 440, az: -.3, el: .34, floor: .7, pad: { x: 30, t: 30, b: 14 } },
  intro: 'Kompyuterda har amalning o‘z tezligi bor. Farq shunchalik kattaki, sonlar bilan his qilib bo‘lmaydi. Shuning uchun eng tezini **1 soniya** deb olamiz va qolganlarini shunga nisbatan ko‘ramiz. Har keyingi ustun oldingisidan ancha sekin.',
  watch: ['Eng katta farq qaysi ikkisi orasida?', 'Qaysi birini kod yozib tezlashtirib bo‘lmaydi?'],
  steps: [
    { t: 'Protsessor keshi — 1 ns', d: 'Protsessorning o‘z ichidagi juda tez xotirasi: 1 nanosoniya. Buni **1 soniya** deb olamiz.' },
    { t: 'RAM — 100 ns', d: 'Operativ xotira (RAM): dasturingizdagi o‘zgaruvchilar shu yerda. Bizning o‘lchovda bir yarim **daqiqa**.' },
    { t: 'NVMe disk — 50 µs', d: 'Disk: fayl va bazadagi ma’lumot. **14 soat**. Kerakli ma’lumot xotirada bo‘lmasa, shu yerdan o‘qiladi.' },
    { t: 'Qo‘shni server — 0,5 ms', d: 'Yonidagi boshqa server: **6 kun**. Tarmoqqa chiqish xotiradan besh ming marta sekin.' },
    { t: 'Redis — 0,7 ms', d: 'Redis — xotirada ishlaydigan tez ombor: **8 kun**. Uning o‘zi tez, vaqtning deyarli hammasi yo‘lga ketadi. Shuning uchun 100 ta alohida so‘rov o‘rniga bittada so‘rang.' },
    { t: 'Baza, bitta qator — 1,5 ms', d: 'Bazadan bitta qator: **17 kun**. Sikl ichida 100 marta so‘ralsa, 150 millisekund ketadi — sahifa sekinlashishining eng ko‘p sababi.' },
    { t: 'Toshkent → Frankfurt — 85 ms', d: 'Toshkentdan Frankfurtga borib kelish: **2,7 yil**. Bu yorug‘lik tezligi, kod bilan tuzatib bo‘lmaydi. Yagona yo‘l — javobni yaqinroq joydan berish (CDN).', ask: { q: 'Sahifa Frankfurtdagi serverga birin-ketin 6 ta so‘rov yuboryapti. Kamida qancha kutiladi?', o: ['85 ms', '510 ms', '170 ms'], a: 1, w: '6 × 85. Hammasini birdan yuborsangiz yoki bitta so‘rovga yig‘sangiz — 85 ms. Bazani tezlashtirish bu yerda yordam bermaydi.' } },
    { t: 'Claude, birinchi token — 0,8 s', d: 'Claude’ning birinchi so‘zi: **25 yil**. Foydalanuvchini jim kutdirmang: javobni yozilgan sari ko‘rsating yoki ishni fonga o‘tkazing.' },
  ],
  end: { t: 'Uch xulosa', d: 'Uch xulosa: tarmoqqa kamroq chiqing, javobni foydalanuvchiga yaqin joydan bering, AI javobini bo‘lak-bo‘lak ko‘rsating.' },
  draw: i => R.map(([l, h, t, h2, c], k) => { const on = k === i, seen = k <= i; return { id: 'k' + k, p: [(k - 3.5) * 1.28, 0, 0], z: [1.0, seen ? .22 + h * .47 : .12, 1.0], c: on ? c : seen ? c : 'body2', g: on ? .22 : 0, o: 1, l: on || (seen && k % 2 === i % 2) ? l : seen || isNarrow() ? null : l, ls: on ? `${t} ≈ ${h2}` : null, lc: on ? 'on' : 'sm', la: 1, k: 2.4 } }),
}
