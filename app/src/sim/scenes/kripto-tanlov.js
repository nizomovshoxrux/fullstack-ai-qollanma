export default {
  kind: 'choose', title: 'Xesh, HMAC, imzo yoki shifrlash?', root: 'a',
  intro: 'To‘rt vosita to‘rt xil savolga javob beradi. Vazifangizni ayting — qaysi biri kerakligini toping.',
  tree: {
    a: { s: 'Maqsad?', q: 'Nima kerak?', o: [['Boshqalar **o‘qiy olmasin**', 'enc'], ['O‘zgarmaganini yoki **kimdan** ekanini bilish', 'b'], ['Parolni bazada saqlash', 'pw']] },
    b: { s: 'Kim yubordi?', q: 'Yuboruvchini ham tekshirish kerakmi?', o: [['Yo‘q, faqat buzilmaganini', 'hash'], ['Ha, kimligi muhim', 'c']] },
    c: { s: 'Kim tekshiradi?', q: 'Kim tekshiradi?', d: 'Umumiy sir bo‘lsa, tekshiruvchi ham imzo yasay oladi.', o: [['Faqat siz va u — ikkalangizda **bitta sir**', 'mac'], ['Istalgan odam yoki dastur', 'sig']] },
    hash: { r: 'Xesh', c: 'blue', t: 'Xesh: SHA-256', d: 'Matnning barmoq izi. Kalit yo‘q, orqaga yo‘l ham yo‘q: bitta bayt o‘zgarsa, natija butunlay boshqa.', kv: [['Qayerda', 'Git, `ETag`, fayl tekshiruvi'], ['Bermaydi', 'Kim yuborganini']] },
    mac: { r: 'HMAC', c: 'teal', t: 'HMAC: xesh + umumiy sir', d: 'Sirni bilmagan odam to‘g‘ri imzoni hisoblay olmaydi. Solishtirishda `timingSafeEqual`.', kv: [['Qayerda', 'webhook, JWT `HS256`, presigned URL'], ['Bermaydi', 'Uchinchi tomonga isbot: sir ikkalangizda ham bor']] },
    sig: { r: 'Raqamli imzo', c: 'violet', t: 'Imzo: Ed25519, ES256', d: 'Yopiq kalit imzolaydi, **ochiq** kalit bilan istalgan kishi tekshiradi. Ochiq kalit bilan imzo yasab bo‘lmaydi.', kv: [['Qayerda', 'TLS, SSH, passkey, JWT `ES256`'], ['Narxi', 'HMAC’dan sekinroq, kalitlarni almashtirish kerak']] },
    enc: { r: 'Shifrlash', c: 'amber', t: 'Shifrlash: AES-GCM', d: 'Kaliti bor odam asl matnni **qaytara oladi** — xeshdan farqi shu. GCM o‘zgartirilganini ham sezadi.', kv: [['Qayerda', 'TLS ichi, disk, zaxira nusxa'], ['Eng qiyini', 'Kalitni qayerda saqlash']] },
    pw: { r: 'Parol xeshi', c: 'coral', t: 'Argon2id — ataylab sekin xesh', d: 'Oddiy SHA-256 parol uchun **yaramaydi**: videokarta soniyasiga milliardlab variantni sinaydi. Argon2id har urinishni qimmat qiladi.', kv: [['Qo‘shiladi', 'har parolga alohida tuz (salt)'], ['Hech qachon', 'shifrlab saqlamang: kalit o‘g‘irlansa, hammasi ochiladi']] },
  },
  note: 'Base64 bu ro‘yxatda yo‘q: u hech narsani yashirmaydi, baytlarni harflar bilan yozadi, xolos.',
}
