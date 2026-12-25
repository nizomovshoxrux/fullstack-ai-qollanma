// Chat: xabar yo‘qolmasin, takrorlanmasin, tartibi buzilmasin — seq, clientId, sync
const nodes = {
  u: { label: 'Aziz', sub: 'yuboruvchi', icon: 'browser', x: 10, y: 24, mx: 18, my: 9, c: 'blue' },
  a: { label: 'Gateway A', sub: '50 000 ulanish', icon: 'server', x: 48, y: 24, mx: 50, my: 33, c: 'teal' },
  db: { label: 'Baza', sub: '(chat_id, seq)', icon: 'database', x: 88, y: 24, mx: 82, my: 9, c: 'amber' },
  b: { label: 'Gateway B', sub: '50 000 ulanish', icon: 'server', x: 48, y: 78, mx: 50, my: 62, c: 'teal' },
  l: { label: 'Telefon', sub: 'Laylo', icon: 'phone', x: 10, y: 78, mx: 18, my: 88, c: 'violet' },
  n: { label: 'Noutbuk', sub: 'Laylo', icon: 'browser', x: 88, y: 78, mx: 82, my: 88, c: 'violet' },
}
const kinds = { msg: ['Xabar', 'blue'], save: ['Saqlash', 'amber'], pub: ['Gateway’lararo', 'violet'], push: ['Yetkazish', 'teal'], ack: ['Tasdiq', 'green'], sync: ['“… dan keyingisi”', 'cyan'], bad: ['Takror', 'coral'], lost: ['Yetib bormadi', 'gray'] }
export default {
  title: 'Chat: xabar yo‘qolmasin va takrorlanmasin',
  intro: 'Aziz Layloga uchta xabar yozadi. Layloning telefoni metroda **uzilib-ulanadi**, noutbuki doim onlayn. Suhbatda hozircha 41 ta xabar bor. **Gateway** — hamma telefonlar ulanib turadigan server.',
  facts: [['Yetkazish', '< 500 ms'], ['Qurilma', 'bir nechta'], ['Ulanish', 'istalgan payt uziladi']],
  watch: ['Telefon qayta ulanganda nimani ko‘radi?', '“Yetdi” degan javob yo‘qolsa, xabar ikki marta chiqadimi?', 'Tartibni kim belgilaydi?'],
  nodes, kinds,
  variants: [
    {
      id: 'ws', label: 'Faqat WebSocket', bad: true,
      steps: [
        { t: 'Tez va oddiy', d: 'Oddiy usul: server xabarni kelgan zahoti uzatadi, bazaga keyinroq yozadi. Hamma onlayn bo‘lsa, muammo yo‘q.', set: { l: { oxirgi: '41' }, n: { oxirgi: '41' } }, m: [{ f: 'u', t: 'a', k: 'msg', l: '“Salom”', at: '0 ms' }, { f: 'a', t: 'b', k: 'pub', l: 'Layloga', at: '4 ms' }, { f: 'b', t: 'l', k: 'push', l: '“Salom”', at: '40 ms', set: { l: { oxirgi: 'Salom' } } }, { f: 'b', t: 'n', k: 'push', l: '“Salom”', at: '38 ms', set: { n: { oxirgi: 'Salom' } } }] },
        { t: 'Telefon tunnelda', d: 'Telefon tunnelda. Server xabarni yubordi, lekin u yetib bormadi. Aloqa kanali buni aytmaydi — xabar **jimgina yo‘qoldi**.', mark: { l: 'bad' }, m: [{ f: 'u', t: 'a', k: 'msg', l: '“Soat 5 da?”', at: '9 s' }, { f: 'a', t: 'b', k: 'pub', l: 'Layloga', at: '9 s' }, { f: 'b', t: 'l', k: 'lost', l: '“Soat 5 da?”', at: '9 s', set: { l: { oxirgi: 'Salom' } } }, { f: 'b', t: 'n', k: 'push', l: '“Soat 5 da?”', at: '9 s', set: { n: { oxirgi: 'Soat 5 da?' } } }] },
        { t: 'Endi tasdiq yo‘qoldi', d: 'Azizga “yuborildi” belgisi kelmadi, telefoni xabarni **qayta** yubordi. Server uchun bu yangi xabar — noutbukda ikkita bo‘ldi.', m: [{ f: 'u', t: 'a', k: 'msg', l: '“Kelyapman”', at: '20 s' }, { f: 'a', t: 'b', k: 'pub', l: 'Layloga', at: '20 s' }, { f: 'b', t: 'n', k: 'push', l: '“Kelyapman”', at: '20 s' }, { f: 'a', t: 'u', k: 'lost', l: 'yuborildi ✓', at: '20 s' }, { f: 'u', t: 'a', k: 'bad', l: '“Kelyapman” (yana)', at: '25 s' }, { f: 'a', t: 'b', k: 'pub', l: 'Layloga', at: '25 s' }, { f: 'b', t: 'n', k: 'bad', l: '“Kelyapman”', at: '25 s', set: { n: { oxirgi: 'Kelyapman ×2' } }, mark: { n: 'bad' } }] },
        { t: 'Telefon qaytdi', d: 'Telefon qayta ulandi. Nimani o‘tkazib yuborganini bilmaydi, server ham eslamaydi.', m: [{ f: 'l', t: 'b', k: 'sync', l: 'ulandim', at: '60 s', set: { l: { oxirgi: 'Salom', 'yo‘qotdi': '2 ta' } } }], ask: { q: 'Telefon ulanganda nima deyishi kerak edi?', o: ['“Hamma xabarni qaytadan ber”', '“41-xabardan keyingisini ber”', '“Oxirgi 5 daqiqani ber”'], a: 1, w: 'Raqam aniq: hech narsa tushib qolmaydi va takrorlanmaydi. Vaqt har telefonda biroz boshqacha, hammasini qayta olish esa ortiqcha.' } },
      ],
      end: { t: 'WebSocket — quvur, xotira emas', d: 'Hamma muammoning sababi bitta: xabarning **raqami ham, saqlangan nusxasi ham** yo‘q.', kv: [['Telefon', '2 ta xabar yo‘qoldi'], ['Noutbuk', '1 ta takror']] },
    },
    {
      id: 'seq', label: 'seq + clientId',
      steps: [
        { t: 'Avval saqlash, keyin tarqatish', d: 'To‘g‘ri usul: xabar avval **bazaga saqlanadi** va tartib raqamini oladi (`seq` = 42). “Yuborildi” belgisi shundan keyin chiqadi. Telefon ham har xabarga o‘z belgisini qo‘yadi (`clientId`).', set: { l: { oxirgi: '41' }, n: { oxirgi: '41' }, db: { last_seq: '41' } }, m: [{ f: 'u', t: 'a', k: 'msg', l: '“Salom”, id=7f3', at: '0 ms', p: [['clientId: "7f3…"', 'UUID: telefon xabarni yozgan paytda yaratadi'], ['text: "Salom"', '']] }, { f: 'a', t: 'db', k: 'save', l: 'seq = 42', at: '3 ms', set: { db: { last_seq: '42' } } }, { f: 'a', t: 'u', k: 'ack', l: '✓ seq=42', at: '8 ms' }, { f: 'a', t: 'b', k: 'pub', l: '42', at: '8 ms' }, { f: 'b', t: 'l', k: 'push', l: '42', at: '40 ms', set: { l: { oxirgi: '42' } } }, { f: 'b', t: 'n', k: 'push', l: '42', at: '40 ms', set: { n: { oxirgi: '42' } } }] },
        { t: 'Telefon tunnelda', d: 'Telefonga yana yetmadi. Lekin xabar bazada turibdi va telefon oxirgi ko‘rgan raqamini eslab qolgan.', mark: { l: 'bad' }, m: [{ f: 'u', t: 'a', k: 'msg', l: '“Soat 5 da?”, id=9c1', at: '9 s' }, { f: 'a', t: 'db', k: 'save', l: 'seq = 43', at: '9 s', set: { db: { last_seq: '43' } } }, { f: 'a', t: 'b', k: 'pub', l: '43', at: '9 s' }, { f: 'b', t: 'l', k: 'lost', l: '43', at: '9 s', set: { l: { oxirgi: '42' } } }, { f: 'b', t: 'n', k: 'push', l: '43', at: '9 s', set: { n: { oxirgi: '43' } } }] },
        { t: 'Tasdiq yo‘qoldi — qayta yubordi', d: 'Aziz qayta yubordi — o‘sha `clientId` bilan. Baza “bu bor-ku” deb **eski raqamni** qaytardi, ikkinchi nusxa yaratilmadi.', m: [{ f: 'u', t: 'a', k: 'msg', l: '“Kelyapman”, id=2ab', at: '20 s' }, { f: 'a', t: 'db', k: 'save', l: 'seq = 44', at: '20 s', set: { db: { last_seq: '44' } } }, { f: 'b', t: 'n', k: 'push', l: '44', at: '20 s', set: { n: { oxirgi: '44' } } }, { f: 'a', t: 'u', k: 'lost', l: '✓ seq=44', at: '20 s' }, { f: 'u', t: 'a', k: 'bad', l: 'id=2ab (yana)', at: '25 s' }, { f: 'a', t: 'db', k: 'save', l: 'id=2ab bormi?', at: '25 s' }, { f: 'db', t: 'a', k: 'ack', l: 'ha: seq = 44', at: '25 s', mark: { db: 'ok' } }, { f: 'a', t: 'u', k: 'ack', l: '✓ seq=44', at: '25 s' }] },
        { t: 'Telefon qaytdi: “42 dan keyingisi”', d: 'Telefon ulandi: “42 dan keyingisini ber”. Aynan yetishmaganini oldi. 42 dan keyin 44 kelsa, 43 yo‘qligi o‘zi ko‘rinadi.', mark: { l: 'ok' }, m: [{ f: 'l', t: 'b', k: 'sync', l: 'after=42', at: '60 s' }, { f: 'b', t: 'db', k: 'sync', l: 'seq > 42', at: '60 s', p: [['SELECT seq, sender_id, text', ''], ['FROM messages', ''], ['WHERE chat_id = $1 AND seq > 42', 'Kalit shu ikki ustun: `(chat_id, seq)`'], ['ORDER BY seq LIMIT 50', 'Ko‘p bo‘lsa, bo‘lib-bo‘lib']] }, { f: 'b', t: 'l', k: 'push', l: '43, 44', at: '60 s', set: { l: { oxirgi: '44 ✓' } } }] },
      ],
      end: { t: 'Haqiqat bazada, WebSocket — tezlik uchun', d: 'Haqiqiy ma’lumot bazada, ochiq aloqa esa faqat tezlik uchun. Raqam bo‘shliqni ko‘rsatadi, `clientId` takrorni to‘xtatadi.', kv: [['Telefon', '44 / 44'], ['Noutbuk', 'takrorsiz']] },
    },
    {
      id: 'gw', label: 'Gateway yiqildi',
      steps: [
        { t: 'Bir lahzada 50 000 ulanish uzildi', d: 'Server o‘chdi va 50 000 telefon birdan uzildi. Xabarlar yo‘qolmadi, ular bazada.', mark: { b: 'bad', l: 'bad', n: 'bad' }, set: { l: { oxirgi: '44' }, n: { oxirgi: '44' }, db: { last_seq: '44' }, b: { holat: 'o‘chgan' } }, m: [{ f: 'u', t: 'a', k: 'msg', l: '“Qayerdasan?”', at: '0 s' }, { f: 'a', t: 'db', k: 'save', l: 'seq = 45', at: '0 s', set: { db: { last_seq: '45' } } }, { f: 'a', t: 'b', k: 'lost', l: '45', at: '0 s' }] },
        { t: 'Hammasi birdan qaytsa', d: 'Hamma telefon **bir soniyada** ikkinchi serverga ulanmoqchi. U ham chidamay o‘chadi.', mark: { a: 'bad' }, m: [{ f: 'l', t: 'a', k: 'sync', l: 'ulanaman!', at: '0.1 s' }, { f: 'n', t: 'a', k: 'sync', l: 'ulanaman!', at: '0.1 s', set: { a: { navbat: '50 000' } } }], ask: { q: 'Buni nima to‘xtatadi?', o: ['Gateway A ga ko‘proq xotira', 'Har qurilma 0–10 soniya ichida tasodifiy vaqtda ulanadi', 'Ulanish vaqtini (timeout) uzaytirish'], a: 1, w: '50 000 ta ulanish 10 soniyaga yoyilsa, soniyasiga 5 000 ta bo‘ladi. Bu tasodifiy kechikish **jitter** deyiladi.' } },
        { t: 'Jitter bilan', d: 'Telefon 3-soniyada, noutbuk 8-soniyada ulandi. Boshqa serverga tushgani hech narsani o‘zgartirmaydi.', mark: { a: 'ok', l: 'ok', n: 'ok' }, set: { a: { navbat: null } }, m: [{ f: 'l', t: 'a', k: 'sync', l: 'after=44', at: '3.1 s' }, { f: 'a', t: 'db', k: 'sync', l: 'seq > 44', at: '3.1 s' }, { f: 'a', t: 'l', k: 'push', l: '45', at: '3.2 s', set: { l: { oxirgi: '45 ✓' } } }, { f: 'n', t: 'a', k: 'sync', l: 'after=44', at: '8.4 s' }, { f: 'a', t: 'n', k: 'push', l: '45', at: '8.5 s', set: { n: { oxirgi: '45 ✓' } } }] },
      ],
      end: { t: 'Gateway — almashtiriladigan qism', d: 'Serverda hech narsa saqlanmagani uchun uni istalgan payt almashtirsa bo‘ladi. Kim qayerda ulangani — Redis’da, xabarlar — bazada.', kv: [['Yo‘qolgan xabar', '0'], ['Tiklanish', '≤ 10 s']] },
    },
  ],
}
