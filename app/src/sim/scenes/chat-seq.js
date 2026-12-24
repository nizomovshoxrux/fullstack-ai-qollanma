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
  title: 'Chat: yo‘qolmasin, takrorlanmasin',
  intro: 'Aziz Layloga uchta xabar yozadi. Laylo ikki qurilmada: telefoni metroda **uzilib-ulanadi**, noutbuki doim onlayn. Suhbatda hozircha 41 ta xabar bor.',
  facts: [['Yetkazish', '< 500 ms'], ['Qurilma', 'bir nechta'], ['Ulanish', 'istalgan payt uziladi']],
  watch: ['Telefon qaytganda nima ko‘radi?', 'Tasdiq yo‘qolsa, xabar ikki marta chiqadimi?', 'Tartibni kim belgilaydi?'],
  nodes, kinds,
  variants: [
    {
      id: 'ws', label: 'Faqat WebSocket', bad: true,
      steps: [
        { t: 'Tez va oddiy', d: 'Gateway xabarni to‘g‘ridan-to‘g‘ri uzatadi, bazaga keyinroq, fonda yoziladi. Hamma onlayn — hammasi joyida.', set: { l: { oxirgi: '41' }, n: { oxirgi: '41' } }, m: [{ f: 'u', t: 'a', k: 'msg', l: '“Salom”', at: '0 ms' }, { f: 'a', t: 'b', k: 'pub', l: 'Layloga', at: '4 ms' }, { f: 'b', t: 'l', k: 'push', l: '“Salom”', at: '40 ms', set: { l: { oxirgi: 'Salom' } } }, { f: 'b', t: 'n', k: 'push', l: '“Salom”', at: '38 ms', set: { n: { oxirgi: 'Salom' } } }] },
        { t: 'Telefon tunnelda', d: 'Gateway xabarni yubordi, lekin ulanish o‘lik. WebSocket “yetib bordimi?” degan savolga javob bermaydi — xabar **jimgina yo‘qoladi**.', mark: { l: 'bad' }, m: [{ f: 'u', t: 'a', k: 'msg', l: '“Soat 5 da?”', at: '9 s' }, { f: 'a', t: 'b', k: 'pub', l: 'Layloga', at: '9 s' }, { f: 'b', t: 'l', k: 'lost', l: '“Soat 5 da?”', at: '9 s', set: { l: { oxirgi: 'Salom' } } }, { f: 'b', t: 'n', k: 'push', l: '“Soat 5 da?”', at: '9 s', set: { n: { oxirgi: 'Soat 5 da?' } } }] },
        { t: 'Endi tasdiq yo‘qoldi', d: 'Azizning telefoni “yuborildi” belgisini olmadi va xabarni **qayta** yubordi. Gateway uchun bu — yangi xabar.', m: [{ f: 'u', t: 'a', k: 'msg', l: '“Kelyapman”', at: '20 s' }, { f: 'a', t: 'b', k: 'pub', l: 'Layloga', at: '20 s' }, { f: 'b', t: 'n', k: 'push', l: '“Kelyapman”', at: '20 s' }, { f: 'a', t: 'u', k: 'lost', l: 'yuborildi ✓', at: '20 s' }, { f: 'u', t: 'a', k: 'bad', l: '“Kelyapman” (yana)', at: '25 s' }, { f: 'a', t: 'b', k: 'pub', l: 'Layloga', at: '25 s' }, { f: 'b', t: 'n', k: 'bad', l: '“Kelyapman”', at: '25 s', set: { n: { oxirgi: 'Kelyapman ×2' } }, mark: { n: 'bad' } }] },
        { t: 'Telefon qaytdi', d: 'Ulanish tiklandi. Telefon nimani o‘tkazib yuborganini bilmaydi, gateway ham eslab qolmagan.', m: [{ f: 'l', t: 'b', k: 'sync', l: 'ulandim', at: '60 s', set: { l: { oxirgi: 'Salom', 'yo‘qotdi': '2 ta' } } }], ask: { q: 'Telefon ulanganda nimani aytishi kerak edi?', o: ['“Hamma xabarni qaytadan ber”', '“41-xabardan keyingisini ber”', '“Oxirgi 5 daqiqani ber”'], a: 1, w: 'Raqam aniq: bo‘shliq ham, takror ham qolmaydi. Vaqt esa qurilmalarda har xil yuradi, hammasini qayta berish — ortiqcha trafik.' } },
      ],
      end: { t: 'WebSocket — quvur, xotira emas', d: 'Yo‘qolish, takror va chalkash tartibning sababi bitta: xabarning **raqami ham, doimiy nusxasi ham** yo‘q.', kv: [['Telefon', '2 ta xabar yo‘qoldi'], ['Noutbuk', '1 ta takror']] },
    },
    {
      id: 'seq', label: 'seq + clientId',
      steps: [
        { t: 'Avval saqlash, keyin tarqatish', d: 'Yuboruvchi o‘zi `clientId` qo‘yadi. Baza chatning navbatdagi raqamini — `seq` ni beradi. “Yuborildi” belgisi faqat **saqlangandan keyin**.', set: { l: { oxirgi: '41' }, n: { oxirgi: '41' }, db: { last_seq: '41' } }, m: [{ f: 'u', t: 'a', k: 'msg', l: '“Salom”, id=7f3', at: '0 ms', p: [['clientId: "7f3…"', 'UUID: telefon xabarni yozgan paytda yaratadi'], ['text: "Salom"', '']] }, { f: 'a', t: 'db', k: 'save', l: 'seq = 42', at: '3 ms', set: { db: { last_seq: '42' } } }, { f: 'a', t: 'u', k: 'ack', l: '✓ seq=42', at: '8 ms' }, { f: 'a', t: 'b', k: 'pub', l: '42', at: '8 ms' }, { f: 'b', t: 'l', k: 'push', l: '42', at: '40 ms', set: { l: { oxirgi: '42' } } }, { f: 'b', t: 'n', k: 'push', l: '42', at: '40 ms', set: { n: { oxirgi: '42' } } }] },
        { t: 'Telefon tunnelda', d: 'Yetkazish yana yo‘qoldi. Farqi: xabar bazada, telefon esa 42 da turibdi.', mark: { l: 'bad' }, m: [{ f: 'u', t: 'a', k: 'msg', l: '“Soat 5 da?”, id=9c1', at: '9 s' }, { f: 'a', t: 'db', k: 'save', l: 'seq = 43', at: '9 s', set: { db: { last_seq: '43' } } }, { f: 'a', t: 'b', k: 'pub', l: '43', at: '9 s' }, { f: 'b', t: 'l', k: 'lost', l: '43', at: '9 s', set: { l: { oxirgi: '42' } } }, { f: 'b', t: 'n', k: 'push', l: '43', at: '9 s', set: { n: { oxirgi: '43' } } }] },
        { t: 'Tasdiq yo‘qoldi — qayta yubordi', d: 'O‘sha `clientId` bilan. `UNIQUE (chat_id, sender_id, client_id)` ikkinchi qatorni o‘tkazmaydi: baza **eski raqamni** qaytaradi, yangi xabar yaratilmaydi.', m: [{ f: 'u', t: 'a', k: 'msg', l: '“Kelyapman”, id=2ab', at: '20 s' }, { f: 'a', t: 'db', k: 'save', l: 'seq = 44', at: '20 s', set: { db: { last_seq: '44' } } }, { f: 'b', t: 'n', k: 'push', l: '44', at: '20 s', set: { n: { oxirgi: '44' } } }, { f: 'a', t: 'u', k: 'lost', l: '✓ seq=44', at: '20 s' }, { f: 'u', t: 'a', k: 'bad', l: 'id=2ab (yana)', at: '25 s' }, { f: 'a', t: 'db', k: 'save', l: 'id=2ab bormi?', at: '25 s' }, { f: 'db', t: 'a', k: 'ack', l: 'ha: seq = 44', at: '25 s', mark: { db: 'ok' } }, { f: 'a', t: 'u', k: 'ack', l: '✓ seq=44', at: '25 s' }] },
        { t: 'Telefon qaytdi: “42 dan keyingisi”', d: 'Oxirgi ko‘rgan raqamini aytadi va aynan yetishmaganini oladi. Yetkazish yo‘qolsa ham, **bo‘shliq** o‘zi ko‘rinadi: 42 dan keyin 44 kelsa — 43 so‘raladi.', mark: { l: 'ok' }, m: [{ f: 'l', t: 'b', k: 'sync', l: 'after=42', at: '60 s' }, { f: 'b', t: 'db', k: 'sync', l: 'seq > 42', at: '60 s', p: [['SELECT seq, sender_id, text', ''], ['FROM messages', ''], ['WHERE chat_id = $1 AND seq > 42', 'Kalit shu ikki ustun: `(chat_id, seq)`'], ['ORDER BY seq LIMIT 50', 'Ko‘p bo‘lsa, bo‘lib-bo‘lib']] }, { f: 'b', t: 'l', k: 'push', l: '43, 44', at: '60 s', set: { l: { oxirgi: '44 ✓' } } }] },
      ],
      end: { t: 'Haqiqat bazada, WebSocket — tezlik uchun', d: 'Yetkazish “ko‘pi bilan bir marta” bo‘lib qolaveradi, lekin endi bu zarar emas: raqam bo‘shliqni ko‘rsatadi, `clientId` takrorni to‘xtatadi, tartibni soat emas, `seq` beradi.', kv: [['Telefon', '44 / 44'], ['Noutbuk', 'takrorsiz']] },
    },
    {
      id: 'gw', label: 'Gateway yiqildi',
      steps: [
        { t: 'Bir lahzada 50 000 ulanish uzildi', d: 'Gateway B o‘chdi: Layloning ikkala qurilmasi ham aloqasiz. Xabarlar yo‘qolmadi — ular bazada.', mark: { b: 'bad', l: 'bad', n: 'bad' }, set: { l: { oxirgi: '44' }, n: { oxirgi: '44' }, db: { last_seq: '44' }, b: { holat: 'o‘chgan' } }, m: [{ f: 'u', t: 'a', k: 'msg', l: '“Qayerdasan?”', at: '0 s' }, { f: 'a', t: 'db', k: 'save', l: 'seq = 45', at: '0 s', set: { db: { last_seq: '45' } } }, { f: 'a', t: 'b', k: 'lost', l: '45', at: '0 s' }] },
        { t: 'Hammasi birdan qaytsa', d: 'Mijoz kodi oddiy: “uzildimi — darhol ulan”. 50 000 qurilma bir soniyada Gateway A ga keladi: TLS, token tekshiruvi, `sync` so‘rovi — u ham yiqiladi.', mark: { a: 'bad' }, m: [{ f: 'l', t: 'a', k: 'sync', l: 'ulanaman!', at: '0.1 s' }, { f: 'n', t: 'a', k: 'sync', l: 'ulanaman!', at: '0.1 s', set: { a: { navbat: '50 000' } } }], ask: { q: 'Zanjirli yiqilishni nima to‘xtatadi?', o: ['Gateway A ga ko‘proq xotira', 'Har qurilma 0–10 soniya ichida tasodifiy vaqtda ulanadi', 'Ulanish vaqtini (timeout) uzaytirish'], a: 1, w: '50 000 ta ulanish 10 soniyaga yoyilsa — soniyasiga 5 000. Bu tasodifiy kechikish **jitter** deyiladi.' } },
        { t: 'Jitter bilan', d: 'Telefon 3-soniyada, noutbuk 8-soniyada ulandi. Gateway almashgani hech narsani o‘zgartirmaydi: u **holat saqlamaydi**.', mark: { a: 'ok', l: 'ok', n: 'ok' }, set: { a: { navbat: null } }, m: [{ f: 'l', t: 'a', k: 'sync', l: 'after=44', at: '3.1 s' }, { f: 'a', t: 'db', k: 'sync', l: 'seq > 44', at: '3.1 s' }, { f: 'a', t: 'l', k: 'push', l: '45', at: '3.2 s', set: { l: { oxirgi: '45 ✓' } } }, { f: 'n', t: 'a', k: 'sync', l: 'after=44', at: '8.4 s' }, { f: 'a', t: 'n', k: 'push', l: '45', at: '8.5 s', set: { n: { oxirgi: '45 ✓' } } }] },
      ],
      end: { t: 'Gateway — almashtiriladigan qism', d: 'Unda faqat ochiq ulanishlar bor. Kim qayerda ulangani — Redis’da, xabarlar — bazada. Shuning uchun gateway’ni deploy paytida ham bemalol almashtirasiz.', kv: [['Yo‘qolgan xabar', '0'], ['Tiklanish', '≤ 10 s']] },
    },
  ],
}
