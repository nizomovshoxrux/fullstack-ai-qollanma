// DDoS: minglab qurilmadan kelgan so‘rovlar va uch bosqichli himoya
const nodes = {
  b: { label: 'Botnet', sub: '90 000 qurilma', icon: 'bug', x: 6, y: 22, mx: 22, my: 9, c: 'coral' },
  u: { label: 'Xaridor', sub: 'haqiqiy odam', icon: 'phone', x: 7, y: 88, mx: 78, my: 11, c: 'blue' },
  c: { label: 'CDN', sub: '300 ta shahar', icon: 'cloud', x: 38, y: 50, mx: 26, my: 42, c: 'cyan' },
  w: { label: 'WAF va limit', sub: 'kimga yo‘l berish', icon: 'shield', x: 66, y: 20, mx: 76, my: 56, c: 'green' },
  s: { label: 'Serveringiz', sub: '2 000 so‘rov/s', icon: 'server', x: 93, y: 58, mx: 30, my: 84, c: 'teal' },
}
const kinds = { x: ['Soxta so‘rov', 'coral'], q: ['Haqiqiy so‘rov', 'blue'], ok: ['Himoya', 'green'] }
export default {
  title: 'DDoS: do‘kon eshigida 90 000 soxta xaridor', nodes, kinds,
  intro: 'Do‘kon eshigiga ming kishi kelib, hech narsa olmay, sotuvchini savolga tutsa, haqiqiy xaridor kira olmaydi. **DDoS** shunaqa: hech narsa o‘g‘irlanmaydi, sayt shunchaki **band** qilib qo‘yiladi. So‘rovlar minglab begona qurilmadan keladi, shuning uchun “bitta IP’ni bloklash” yordam bermaydi.',
  watch: ['Server qaysi bosqichda umuman hech narsa sezmadi?', 'Nega qimmat sahifa arzonidan xavfliroq?'],
  variants: [
    { id: 'no', label: 'Himoyasiz', bad: true, steps: [
      { t: 'Hamma birdan keldi', d: 'Zararlangan kameralar, routerlar va kompyuterlar bir vaqtda so‘rov yubordi. Server sekundiga 2 000 ta javob bera oladi, keldi esa 400 000 ta.', set: { s: { yuk: '400 000 / s' } }, m: [{ f: 'b', t: 's', via: ['c'], k: 'x', l: 'GET /', i: '400 000 / sekund' }] },
      { t: 'Navbat to‘ldi', d: 'Server soxta so‘rovlarga javob berib ulgurmayapti. Xaridorning so‘rovi navbatning **oxirida** va vaqt tugadi.', mark: { s: 'bad' }, m: [{ f: 'u', t: 's', via: ['c'], k: 'q', l: 'Savatni och', x: '504: javob yo‘q' }] },
      { t: 'IP bloklash yordam bermaydi', d: 'Bitta manzildan atigi 4 ta so‘rov keldi. Bloklaydigan “aybdor” yo‘q: ular 90 000 ta va har biri oddiy foydalanuvchiga o‘xshaydi.', set: { b: { 'bir IP’dan': '4 ta' } } },
    ], end: { t: 'Yukni o‘zingiz yutib bo‘lmaydi', d: 'Serverni 200 barobar kattalashtirish qimmat va foydasiz: hujum ham kattalashadi. Yukni **oldingizda turgan** tarmoq yutishi kerak.' } },
    { id: 'ok', label: 'Uch bosqichli himoya', steps: [
      { t: '1. CDN yutadi', d: 'Endi hamma avval CDN’ga boradi. Rasm, CSS va tayyor sahifalarni uning o‘zi beradi, 300 shahardagi serverlari bilan. Trafikning katta qismi **sizgacha yetmaydi**.', mark: { c: 'ok' }, set: { c: { yutdi: '380 000 / s' } }, m: [{ f: 'b', t: 'c', k: 'x', l: 'GET /', x: 'Keshdan javob' }] },
      { t: '2. WAF ajratadi', d: 'Keshdan berib bo‘lmaydigan so‘rovlar tekshiriladi: brauzer o‘zini tutganidek tutyaptimi, sekundiga nechta, qaysi sahifa? Shubhalisiga kichik vazifa beriladi, bot uni bajara olmaydi.', mark: { w: 'ok' }, m: [{ f: 'c', t: 'w', k: 'x', l: 'POST /search', x: 'Bot belgisi bor' }] },
      { t: '3. Server o‘zini asraydi', d: 'Qolgani uchun serverda chegara: qidiruv — bir kishiga daqiqasiga 30 ta. Ulgurmasa, tez `503` qaytaradi, osilib qolmaydi.', set: { s: { yuk: '900 / s' } }, m: [{ f: 'u', t: 's', via: ['c', 'w'], k: 'q', l: 'Savatni och' }, { f: 's', t: 'u', via: ['w', 'c'], k: 'ok', l: '200: savat' }] },
      { t: 'Serverning haqiqiy manzili yashirin', d: 'CDN ortidagi serverning IP’si hech qayerda ko‘rinmasin va u faqat **CDN’dan** kelgan ulanishni qabul qilsin. Aks holda hujumchi CDN’ni aylanib o‘tadi.', mark: { s: 'ok' }, m: [{ f: 'b', t: 'c', k: 'x', l: 'To‘g‘ridan serverga', x: 'Faqat CDN’dan' }] },
    ], end: { t: 'Arzonini keshla, qimmatini chegarala', d: 'Oddiy sahifa — keshdan. Qidiruv, kirish, PDF yasash kabi **qimmat** amallar — chegara bilan. Hujumchi aynan eng qimmatini tanlaydi.' } },
  ],
}
