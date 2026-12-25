export default {
  kind: 'anatomy', title: 'JWT: uch qism, ikki nuqta',
  intro: 'JWT — imzolangan matn. **Shifrlangan emas**: o‘rtasini istalgan odam ochib o‘qiydi, lekin o‘zgartira olmaydi.',
  rows: [[['eyJhbGciOiJIUzI1NiIs…', 'h'], '.', ['eyJzdWIiOiJ1XzQyIi…', 'p'], '.', ['Q2xhdWRlIGlzIG5p…', 's']], [['"alg": "HS256"', 'alg'], ' ', ['"kid": "2026-11"', 'kid']], [['"sub": "u_42"', 'sub'], ' ', ['"aud": "taskflow-api"', 'aud'], ' ', ['"exp": 1798761600', 'exp']]],
  parts: {
    h: { t: 'Header', c: 'blue', d: 'Qaysi algoritm va qaysi kalit bilan imzolangan. `base64url` — shifrlash emas, yozish usuli.' },
    alg: { t: 'Algoritm', c: 'blue', d: 'Server uni **header’dan olib ishonmasin**: ruxsat etilgan ro‘yxat kodda turadi. Aks holda `alg: "none"` yoki RS256 → HS256 hiylasi o‘tadi.' },
    kid: { t: 'Kalit raqami', c: 'cyan', d: 'Kalit almashtirilganda (rotation) eski va yangi token’lar bir muddat birga yashaydi. `kid` qaysi biri bilan tekshirishni aytadi.' },
    p: { t: 'Payload', c: 'violet', d: 'Ma’lumotlar (claims). Bu yerga parol, telefon, manzil yozmang — brauzer konsolida bir qator bilan ochiladi.' },
    sub: { t: 'Kim', c: 'violet', d: 'Foydalanuvchi ID’si. Rol ham shu yerda bo‘lishi mumkin, lekin u token muddati tugaguncha **eskiradi**: adminlikdan olingan odam yana 15 daqiqa admin.' },
    aud: { t: 'Kim uchun', c: 'teal', d: 'Token qaysi xizmatga mo‘ljallangan. Tekshirilmasa, boshqa ilovangiz uchun berilgan token bu yerda ham o‘tadi.' },
    exp: { t: 'Qachongacha', c: 'amber', d: 'Unix soniya. Access token — 5–15 daqiqa: uni qaytarib olib bo‘lmaydi, shuning uchun qisqa yashasin.' },
    s: { t: 'Imzo', c: 'coral', d: 'HMAC(header + "." + payload, sir). Bitta harf o‘zgarsa — imzo mos kelmaydi. Sirni bilmagan odam yangisini hisoblay olmaydi.' },
  },
  end: { t: 'Tekshiruv tartibi', d: 'Algoritm ro‘yxatda → imzo → `exp` va `nbf` → `iss` → `aud`. Birortasi o‘tmasa — `401`. Buni qo‘lda yozmang: `jose`.' },
}
