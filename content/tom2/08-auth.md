---
num: 8
title: Autentifikatsiya: parollar, sessiyalar, JWT, refresh token’lar va passkey’lar
short: Autentifikatsiya
en: Authentication
zone: coral
zonename: Xavfsizlik
roadmap: 12-hafta
time: 12–14 soat
versions: NIST SP 800-63B-4 · RFC 8725 · RFC 9700 · Argon2id · jose 6 · @nestjs/jwt · SimpleWebAuthn 14
lead: Autentifikatsiya — “bu so‘rovni kim yubordi?” degan savolga ishonchli javob. Bobda TaskFlow uchun to‘liq kirish tizimi quriladi: parolni xavfsiz saqlash, kirgandan keyin odamni tanib turish, cookie va begona saytlardan himoya, parolni tiklash, telefondagi 6 xonali kod, parolsiz kirish (passkey) va “Google bilan kirish”.
---

::: oddiy odam / Siz / kimligingizni aytasiz | darvoza / Tekshiruv / isbotlang | qulf / Kalit / bir muddatga beriladi
Mehmonxonada pasportingizni bir marta ko‘rsatasiz, keyin xona kartasi bilan yurasiz. Karta ertaga ishlamaydi, yo‘qotsangiz bekor qilinadi. Saytga kirish ham shunday: parol yoki passkey — pasport, token — xona kartasi. Bob shu ikkalasini xavfsiz qilishni ko‘rsatadi.
- Parolni to‘g‘ri saqlaysiz
- Kirgan odamni xavfsiz eslab turasiz
- Passkey va “Google bilan kirish”ni qo‘shasiz
:::

## Atamalar

Bu so‘zlar ko‘p adashtiriladi. Mehmonxonani eslang: ismingizni aytish — bir narsa, pasport ko‘rsatish — boshqa, xona kartasi — uchinchisi.

| Atama | Qaysi savolga javob | Misol |
|---|---|---|
| **Identifikatsiya** | Kimman deyapti? | Email yozdi |
| **Autentifikatsiya** (authN) | Haqiqatan o‘shami? | Parol to‘g‘ri |
| **Avtorizatsiya** (authZ) | Buni qila oladimi? | Bu loyihaga ruxsati bor (9-bob) |
| **Sessiya** | Har safar qayta so‘ramaslik uchun | Kirgani cookie yoki tokenda yozilgan |
| **Omil** | Nima bilan isbotlaydi? | Bilgani (parol), qo‘lidagisi (telefon), o‘zi (barmoq izi) |

## Parollarni saqlash

Parolni **hech qachon** borligicha saqlamang: baza o‘g‘irlansa, hamma parol ketadi. O‘rniga uning **xeshi** saqlanadi — paroldan hisoblanadigan, lekin qaytarib bo‘lmaydigan qiymat. Kirishda yozilgan parol ham xeshlanib, ikkisi solishtiriladi.

Oddiy xesh (SHA-256) bunga yaramaydi: u juda tez, hujumchi soniyada milliardlab parolni sinab ko‘radi. Parol uchun ataylab **sekin** va ko‘p xotira oladigan usullar bor:

| Usul | Eng kam sozlama (OWASP) | Izoh |
|---|---|---|
| **Argon2id** | `m=19 MiB, t=2, p=1` (yoki `m=46 MiB, t=1, p=1`) | Birinchi tanlov |
| **scrypt** | `N=2^17, r=8, p=1` | Argon2 bo‘lmasa |
| **bcrypt** | cost ≥ 10 | Eski tizimlarda; parolning faqat birinchi **72 bayti** hisobga olinadi |
| **PBKDF2-HMAC-SHA256** | 600 000 marta | Maxsus talab bo‘lsa |

::: api argon2.hash() / verify() / needsRehash() ¦ argon2 (npm)
`hash` — paroldan xesh yasaydi. Har safar tasodifiy qo‘shimcha (**tuz**) qo‘shgani uchun bir xil parolning xeshi ham har xil bo‘ladi. `verify` — yozilgan parol shu xeshga mosmi.

```ts
import argon2 from 'argon2'

const OPTS = { type: argon2.argon2id, memoryCost: 19_456, timeCost: 2, parallelism: 1 }
const hash = await argon2.hash(password.normalize('NFC'), OPTS)
// $argon2id$v=19$m=19456,t=2,p=1$Q2xhdWRlU2FsdA$7n8…

const ok = await argon2.verify(user.passwordHash, password.normalize('NFC'))
if (ok && argon2.needsRehash(user.passwordHash, OPTS)) {
  await users.update(user.id, { passwordHash: await argon2.hash(password.normalize('NFC'), OPTS) })   // login paytida jim yangilash
}
```

::: izoh
`const OPTS = {…` :: Qancha xotira va vaqt sarflash: `memoryCost` — 19 MB, `timeCost` — 2 marta.
`password.normalize('NFC')` :: Bir xil ko‘rinadigan, lekin har xil yozilgan harflarni bitta ko‘rinishga keltiradi.
`await argon2.verify(user.passwordHash,…` :: Kirishda: parol mosmi, `true` yoki `false`.
`argon2.needsRehash(user.passwordHash, OPTS)` :: Sozlama kuchaytirilgan bo‘lsa, eski xesh foydalanuvchi kirganda yangilab qo‘yiladi.
:::

**Qachon:** parol saqlanadigan har joyda. **Tipik xato:** xotirani juda katta qilish: bir vaqtda ko‘p odam kirsa, server to‘xtab qoladi. Kirish urinishlarini ham cheklang (10-bob).
:::

::: note Node.js’ning o‘zida ham bor
Node 24.7 dan `crypto.argon2()` qo‘shilgan, hali sinov holatida. U faqat xeshni beradi, tuz va tekshirishni o‘zingiz yozasiz. Hozircha `argon2` paketi qulayroq.
:::

### Parolga qanday talab qo‘yish kerak (NIST, 2025)

Eski odatlar (“har 90 kunda almashtiring”, “katta harf va belgi bo‘lsin”) endi **tavsiya etilmaydi**: odamlar `Parol2026!` deb yozib qo‘yadi. Muhimi — uzunligi va o‘g‘irlanganlar ro‘yxatida yo‘qligi.

| Nima | Talab |
|---|---|
| Eng kami | Faqat parol bilan kirilsa **15** belgi, ikkinchi tasdiq bo‘lsa — 8 |
| Eng ko‘pi | Kamida **64** belgiga ruxsat bering, kesib tashlamang |
| “Katta harf, raqam, belgi” | **Talab qilmang** |
| Vaqti-vaqti bilan almashtirish | **Talab qilmang**, faqat o‘g‘irlangan bo‘lsa |
| O‘g‘irlangan va oddiy parollar | **Tekshirib, rad eting**: `taskflow2026` |
| Nusxalab qo‘yish, parol menejeri | Ruxsat bering |
| Maslahat, maxfiy savollar | **Ishlatmang** |

O‘g‘irlangan parollarni **Have I Been Pwned** xizmatidan tekshirsa bo‘ladi. Parolning o‘zi yuborilmaydi: uning xeshidan faqat birinchi 5 belgi ketadi, qolgani o‘zingizda solishtiriladi.

## Login: foydalanuvchini oshkor qilmasdan

Kirish sahifasi hujumchiga “bu email ro‘yxatdan o‘tganmi?” degan savolga javob berib qo‘ymasin. Bu uch joydan bilinib qoladi:

1. **Xabardan:** “Bunday foydalanuvchi yo‘q” va “Parol xato” — ikki xil javob. Bittasini yozing: “Email yoki parol noto‘g‘ri”.
2. **Vaqtdan:** foydalanuvchi yo‘q bo‘lsa, javob darhol keladi, bor bo‘lsa — parol tekshirilgani uchun kechroq. Shuning uchun yo‘q foydalanuvchida ham soxta xesh tekshiriladi.
3. **Boshqa sahifalardan:** parolni tiklashda doim bir xil yozing: “Agar bu manzil ro‘yxatda bo‘lsa, xat yuborildi”.

Yana: urinishlarni cheklang, muvaffaqiyatsiz urinishlarni yozib boring. Hisobni butunlay bloklamang: hujumchi shu yo‘l bilan boshqalarni kira olmaydigan qilib qo‘yadi. Har urinishdan keyin kutishni uzaytirish yaxshiroq.

## Sessiya yoki token?

Odam kirdi. Keyingi so‘rovda server uni qanday taniydi? Ikki yo‘l bor:

- **Sessiya:** server “bu raqam — Aziz” deb o‘zida yozib qo‘yadi, brauzerga faqat raqam beradi. Kinoteatrdagi kiyim raqami kabi.
- **Token:** server “bu — Aziz, 9:15 gacha” deb imzo qo‘ygan qog‘oz beradi. Keyin faqat imzoni tekshiradi, hech qayerga qaramaydi.

| | Sessiya | Token (JWT) |
|---|---|---|
| Ma’lumot qayerda | Serverda (Redis yoki baza) | Tokenning ichida |
| Har so‘rovda | Bazadan o‘qiladi | Faqat imzo tekshiriladi |
| Bekor qilish | Darhol | Qiyin: muddati tugashini kutish kerak |
| Bir necha server | Hammasi bitta joyga qaraydi | Har biri o‘zi tekshiradi |
| Begona saytdan so‘rov (CSRF) | Himoya kerak | Headerda yuborilsa, xavf yo‘q |
| Qachon | Bitta sayt | Sayt va mobil ilova, bir necha xizmat |

**TaskFlow’da ikkalasi birga:** 15 daqiqalik **access token** (har so‘rovga) va 30 kunlik **refresh token** (yangisini olish uchun, bazada xeshi saqlanadi). So‘rovlar tez, kirishni esa istalgan paytda bekor qilsa bo‘ladi.

## JWT

**JWT** — ichida “bu Aziz, 15 daqiqaga ruxsat” deb yozilgan va imzolangan qisqa matn. Uni o‘zgartirsa, imzo mos kelmay qoladi. Diqqat: matn **shifrlanmagan**, uni hamma o‘qiy oladi, faqat o‘zgartira olmaydi. Ichidagi maydonlar:

::: sim jwt | Har qismni bosing: sarlavha, ma’lumot, imzo va ichidagi maydonlar.
:::

| Maydon (claim) | Nima | Shartmi |
|---|---|---|
| `sub` | Kim: foydalanuvchi `id` si | Ha |
| `exp` / `iat` / `nbf` | Tugaydi / berilgan / kuchga kiradi | `exp` — ha |
| `iss` | Kim bergan (`taskflow`) | Tavsiya |
| `aud` | Qaysi xizmat uchun (`taskflow-api`) | Tavsiya |
| `jti` | Tokenning o‘z raqami, bekor qilish uchun | Ixtiyoriy |
| O‘zingizniki | `org`, `role`, `ver` | Iloji boricha kam |

::: warn JWT bilan ko‘p uchraydigan xatolar (RFC 8725)
- **`alg: none`** — imzosiz token. Qaysi usulga ruxsat borligini kodda yozing, token ichidagiga ishonmang.
- **Usulni almashtirish** — ochiq kalitni maxfiy kalit o‘rnida ishlatish hiylasi. Har kalit faqat bitta usul uchun bo‘lsin.
- **Oddiy maxfiy so‘z** — `secret123` tez topiladi. Kamida 32 bayt tasodifiy qiymat.
- **Muddati yo‘q yoki uzoq** — o‘g‘irlangan token yillab ishlaydi.
- **Ichida maxfiy ma’lumot** — u shifrlanmagan, hamma o‘qiydi.
- **`kid` ga ishonish** — uni fayl nomi yoki bazaga so‘rov sifatida ishlatmang.
:::

::: api SignJWT / jwtVerify ¦ jose
JWT yasaydigan va tekshiradigan kutubxona. Node.js’da ham, brauzerda ham ishlaydi.

```ts
import { SignJWT, jwtVerify } from 'jose'
const secret = new TextEncoder().encode(config.getOrThrow('JWT_SECRET'))   // ≥ 32 bayt

const access = await new SignJWT({ org: user.orgId, role: user.role, ver: user.tokenVersion })
  .setProtectedHeader({ alg: 'HS256', kid: '2026-11' })
  .setSubject(user.id)
  .setIssuer('taskflow').setAudience('taskflow-api')
  .setIssuedAt().setExpirationTime('15m')
  .sign(secret)

const { payload } = await jwtVerify(token, secret, {
  algorithms: ['HS256'],            // ruxsat ro‘yxati — majburiy
  issuer: 'taskflow', audience: 'taskflow-api',
  clockTolerance: 5,                // serverlar soati farqi, soniya
})
```

::: izoh
`new SignJWT({ org: user.orgId,…` :: Token ichiga qo‘yiladigan ma’lumot.
`.setProtectedHeader({ alg: 'HS256', kid: '2026-11' })` :: Qaysi usul va qaysi kalit.
`.setSubject(user.id)` :: Kim uchun berilyapti (`sub`).
`.setExpirationTime('15m')` :: 15 daqiqadan keyin ishlamaydi.
`algorithms: ['HS256']` :: Tekshirishda faqat shu usulga ruxsat — eng muhim qator.
`clockTolerance: 5` :: Serverlar soati 5 soniyagacha farq qilsa, xato deb hisoblamaydi.
:::

**Bir necha xizmat bo‘lsa:** kirish xizmati **yopiq** kalit bilan imzolaydi, qolganlari **ochiq** kalit bilan tekshiradi (`EdDSA` yoki `ES256`) va uni tayyor manzildan oladi. Kalitni almashtirishda eskisini tokenlar tugaguncha saqlab turing.
:::

::: api JwtModule / JwtService ¦ @nestjs/jwt
NestJS’da token yasash va tekshirish: `signAsync` va `verifyAsync`. Kalit va muddat modulda bir marta yoziladi.

```ts
JwtModule.registerAsync({
  global: true,
  inject: [ConfigService],
  useFactory: (c: ConfigService) => ({
    secret: c.getOrThrow('JWT_SECRET'),
    signOptions: { algorithm: 'HS256', expiresIn: '15m', issuer: 'taskflow', audience: 'taskflow-api' },
    verifyOptions: { algorithms: ['HS256'], issuer: 'taskflow', audience: 'taskflow-api', clockTolerance: 5 },
  }),
})

const token = await this.jwt.signAsync({ sub: user.id, org: user.orgId, role: user.role, ver: user.tokenVersion })
const payload = await this.jwt.verifyAsync<AccessPayload>(token)     // xato → UnauthorizedException’ga aylantiring
```
:::

## Access va refresh token’lar

Bitta uzoq muddatli token o‘g‘irlansa, hujumchi bir oy yuradi. Shuning uchun ikkita beriladi: **access** — qisqa, har so‘rovda ishlatiladi; **refresh** — uzoq, faqat yangi access olish uchun. Birinchisi o‘g‘irlansa, 15 daqiqada o‘ladi, ikkinchisini esa bekor qilsa bo‘ladi.

::: sim jwt-refresh | Avval oddiy kun, keyin o‘g‘irlangan token: server buni qanday payqaydi?
:::

| | Access token | Refresh token |
|---|---|---|
| Ko‘rinishi | JWT | Tasodifiy 32 bayt |
| Muddati | 5–15 daqiqa | 7–30 kun |
| Brauzerda qayerda | JavaScript o‘zgaruvchisida | `HttpOnly; Secure; SameSite=Strict` cookie’da |
| Serverda | Saqlanmaydi | **Xeshi** saqlanadi, ishlatilganmi va qachongacha |
| Bekor qilish | Muddati tugashini kutish yoki `ver` raqamini oshirish | Darhol |

- **Almashtirish (rotatsiya).** Har yangilashda eski refresh token “ishlatilgan” bo‘ladi va yangisi beriladi.
- **O‘g‘irlikni payqash.** Ishlatilgan token yana kelsa, u ikki kishida bor degani. Shu kirishdan chiqqan hamma token bekor qilinadi.
- **Chiqish.** Shu qurilmaning tokeni bekor qilinadi. “Hamma qurilmadan chiqish” — hammasi.

::: tip Tokenni `localStorage` da saqlamang
Sahifaga begona skript tushsa, uni bir qator kod bilan o‘g‘irlaydi va o‘z kompyuterida ishlatadi. Access token o‘zgaruvchida tursin (sahifa yangilansa, qayta olinadi), refresh token — JavaScript o‘qiy olmaydigan cookie’da.
:::

## Cookie’lar va CSRF

::: api res.cookie(name, value, options) ¦ express / NestJS
Brauzerga cookie saqlatadi. Himoya uning belgilariga (atributlariga) bog‘liq.

| Atribut | Nima qiladi | Refresh token uchun |
|---|---|---|
| `HttpOnly` | JavaScript o‘qiy olmaydi | ✓ |
| `Secure` | Faqat `https` da ketadi | ✓ |
| `SameSite=Strict / Lax / None` | Boshqa saytdan kelgan so‘rovga qo‘shilsinmi | `Strict` |
| `Path` | Qaysi manzillarga qo‘shiladi | `/api/auth` — boshqasiga ketmaydi |
| `Max-Age` / `Expires` | Qancha yashaydi | 30 kun |
| `Domain` | Subdomenlarga ham | Yozmang |
| `__Host-` bilan boshlangan nom | Brauzer qat’iy shartlarni talab qiladi, subdomen almashtira olmaydi | Sessiya uchun eng yaxshi |
| `__Secure-` bilan boshlangan nom | Faqat `Secure` talab qiladi | `Path` cheklangan bo‘lsa |

```ts
res.cookie('__Secure-refresh', refreshToken, {
  httpOnly: true, secure: true, sameSite: 'strict', path: '/api/auth', maxAge: 30 * 24 * 3600 * 1000,
})
res.clearCookie('__Secure-refresh', { httpOnly: true, secure: true, sameSite: 'strict', path: '/api/auth' })   // atributlar mos bo‘lsin
```

**Tipik xato:** `clearCookie` da `path` boshqacha yozilgan: brauzer uni boshqa cookie deb biladi va eskisi qoladi.
:::

**CSRF** — begona sayt foydalanuvchi brauzeridan sizning API’ngizga so‘rov yuborishi. Brauzer cookie’ni o‘zi qo‘shadi va so‘rov haqiqiydek ko‘rinadi. Cookie bilan kirilsa, himoya kerak:

1. **`SameSite=Lax` yoki `Strict`** — begona saytdan kelgan so‘rovga cookie qo‘shilmaydi. Asosiy himoya.
2. **Fetch Metadata** — brauzer har so‘rovda qaysi saytdan ekanini yozadi (`Sec-Fetch-Site`), server begonasini rad etadi.
3. **CSRF token** — sahifaga berilgan maxfiy qiymat; eski brauzerlar uchun.

::: api app.enableCsrfProtection({ trustedOrigins, exclude }) ¦ NestJS 12.1+
Shu himoyani bitta qator bilan yoqadi. Qoidalari:

1. O‘qiydigan so‘rovlar (`GET`) doim o‘tadi.
2. Brauzer “o‘z saytidan” desa — o‘tadi, boshqa saytdan bo‘lsa — 403.
3. Brauzer bo‘lmasa (boshqa server, `curl`) — o‘tadi.
4. Qolgan hollarda `Origin` tekshiriladi, `trustedOrigins` dagilarga ruxsat.

```ts
app.useSecurityHeaders()                 // HSTS va boshqa header’lar (10-bob)
app.enableCsrfProtection({
  trustedOrigins: ['https://app.taskflow.uz'],
  exclude: [{ path: 'webhooks/telegram', method: RequestMethod.POST }],   // tashqi webhook’lar o‘z imzosi bilan
})
```

**Qachon:** cookie bilan kiriladigan har saytda. Token headerda yuborilsa, CSRF xavfi yo‘q, lekin `/auth/refresh` cookie’dan foydalanadi — uni ham himoyalash kerak.
:::

## NestJS’da autentifikatsiya moduli

Endi hammasini bitta joyga yig‘amiz. Asosiy fikr: **hamma manzil o‘z-o‘zidan yopiq**, ochiq bo‘lishi kerak bo‘lganini alohida belgilaymiz. Shunda yangi manzilni himoyalash esdan chiqmaydi.

```ts
// auth.module.ts
@Module({
  imports: [UsersModule, JwtModule.registerAsync({ ... })],
  controllers: [AuthController],
  providers: [AuthService, RefreshTokenService, { provide: APP_GUARD, useClass: JwtAuthGuard }],
})
export class AuthModule {}

// auth.controller.ts
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public() @Post('login') @HttpCode(200)
  async login(@Body({ schema: LoginSchema }) dto: Login, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const { user, accessToken, refreshToken } = await this.auth.login(dto.email, dto.password, req.get('user-agent'))
    setRefreshCookie(res, refreshToken)
    return { accessToken, user }
  }

  @Public() @Post('refresh') @HttpCode(200)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const { accessToken, refreshToken } = await this.auth.refresh(req.cookies['__Secure-refresh'])
    setRefreshCookie(res, refreshToken)
    return { accessToken }
  }

  @Post('logout') @HttpCode(204)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(req.cookies['__Secure-refresh'])
    clearRefreshCookie(res)
  }

  @Get('me') me(@CurrentUser() user: AuthUser) { return user }
}
```

::: izoh
`{ provide: APP_GUARD, useClass: JwtAuthGuard }` :: Hamma manzil yopiq: token bo‘lmasa, kirib bo‘lmaydi.
`@Public() @Post('login')` :: Kirish manzili esa ochiq, aks holda hech kim kira olmaydi.
`@Res({ passthrough: true }) res` :: Cookie qo‘yish uchun kerak, javobni baribir NestJS yuboradi.
`setRefreshCookie(res, refreshToken)` :: Uzoq muddatli token cookie’ga, qisqasi javobga.
`await this.auth.logout(req.cookies['__Secure-refresh'])` :: Chiqishda token bazada bekor qilinadi, keyin cookie o‘chiriladi.
:::

`JwtAuthGuard` — 6-bobdagi guard: tokenni tekshiradi, `ver` raqami eskirmaganini ko‘radi va `req.user` ni to‘ldiradi. **Passport** ham mashhur kutubxona, lekin oddiy loyihada o‘z guard’ingiz tushunarliroq.

## Parolni tiklash va e-pochta tasdiqlash

Ikkalasi bir xil ishlaydi: emailga **bir martalik, qisqa muddatli havola** yuboriladi.

1. Foydalanuvchi emailini yozadi. Javob doim bir xil: “xat yuborildi” (email yo‘q bo‘lsa ham).
2. Email bor bo‘lsa, tasodifiy token yaratiladi. Bazada uning **xeshi** va muddati (15–60 daqiqa) saqlanadi, xatda havola ketadi.
3. Havoladan kirib, yangi parol yozadi. Token muddati va ishlatilmagani tekshiriladi, keyin “ishlatilgan” bo‘ladi.
4. **Hamma qurilmadagi kirishlar bekor qilinadi** va “parolingiz o‘zgardi” degan xat yuboriladi.

Havoladagi token boshqa saytga oqib ketmasligi uchun shu sahifada `Referrer-Policy: no-referrer` yozing va o‘qib olgach, manzildan olib tashlang.

## Ikki bosqichli kirish: TOTP va passkey’lar

**TOTP** — telefondagi dastur (Google Authenticator) ko‘rsatadigan 6 xonali kod. Telefon va serverda bitta maxfiy qiymat bor, ikkalasi undan va hozirgi vaqtdan bir xil kod hisoblaydi. Kod har 30 soniyada almashadi. Bir kod ikki marta qabul qilinmasin. Telefon yo‘qolsa, kirish uchun 10 ta **tiklash kodi** beriladi.

**Passkey** (WebAuthn) — parolsiz kirish: maxfiy kalit telefonda, ochig‘i serverda. Kirishda telefon barmoq izi so‘rab, imzo qo‘yadi. Kalit sayt nomiga bog‘langani uchun soxta saytda ishlamaydi.

::: api generateRegistrationOptions / verifyRegistrationResponse / generateAuthenticationOptions / verifyAuthenticationResponse ¦ @simplewebauthn/server
Passkey’ning server qismi: tasodifiy son yaratish va qurilma qaytargan imzoni tekshirish. Birinchi ikkisi — ro‘yxatdan o‘tishda, qolgani — kirishda.

```ts
// 1. Ro‘yxatdan o‘tkazish
const options = await generateRegistrationOptions({
  rpName: 'TaskFlow', rpID: 'taskflow.uz', userName: user.email,
  attestationType: 'none', excludeCredentials: user.passkeys.map(p => ({ id: p.id })),
  authenticatorSelection: { residentKey: 'preferred', userVerification: 'preferred' },
})
await challenges.save(user.id, options.challenge)            // qisqa muddatga, bir martalik

const { verified, registrationInfo } = await verifyRegistrationResponse({
  response: body, expectedChallenge: await challenges.take(user.id),
  expectedOrigin: 'https://app.taskflow.uz', expectedRPID: 'taskflow.uz',
})
if (verified) await passkeys.insert({ userId: user.id, ...registrationInfo.credential })   // id, publicKey, counter, transports

// 2. Kirish
const authOptions = await generateAuthenticationOptions({ rpID: 'taskflow.uz' })
const { verified: ok, authenticationInfo } = await verifyAuthenticationResponse({
  response: body, expectedChallenge, expectedOrigin: 'https://app.taskflow.uz', expectedRPID: 'taskflow.uz',
  credential: await passkeys.findById(body.id),
})
```

**Brauzer qismi** — `@simplewebauthn/browser`. **Qachon:** yangi saytda parolga qo‘shimcha yoki uning o‘rniga; admin hisoblarida ikkinchi tasdiq sifatida majburiy qiling.
:::

::: sim passkey | Ro‘yxatdan o‘tish, kirish va soxta sayt.
:::

## “Google bilan kirish”: OAuth 2 va OpenID Connect

**Nima bu.** Parolni o‘zingiz saqlamaysiz: odam Google’da kiradi, Google sizga “bu ali@gmail.com” deb tasdiqlaydi. **OAuth 2** — ruxsat berish qoidalari, **OpenID Connect** (OIDC) — uning ustida “bu kim” degan ma’lumot. Ishlash tartibi (Authorization Code + PKCE):

1. Saytingiz ikkita tasodifiy qiymat yaratadi: biri maxfiy qoladi, ikkinchisi — uning xeshi. Bu javobni boshqa odam ishlata olmasligi uchun.
2. Odam Google sahifasiga o‘tadi va u yerda kiradi. Parolini siz ko‘rmaysiz.
3. Google uni saytingizga **bir martalik kod** bilan qaytaradi.
4. Serveringiz kodni va maxfiy qiymatni Google’ga yuborib, foydalanuvchi ma’lumotini oladi va imzosini tekshiradi.
5. Google bergan `sub` raqami bo‘yicha foydalanuvchini topasiz yoki yaratasiz. Email bo‘yicha faqat `email_verified: true` bo‘lsa ulang.

Buni qo‘lda yozmang, `openid-client` kutubxonasini oling.

::: rare
- **Telegram Login Widget** — O‘zbekistonda keng ishlatiladi: ma’lumotlar `data_check_string` (kalitlar alifbo tartibida, `\n` bilan) va `HMAC-SHA256(data_check_string, SHA256(bot_token))` bilan tekshiriladi, `auth_date` yangiligi ham. [Hujjat](https://core.telegram.org/widgets/login#checking-authorization)
- **OneID** — O‘zbekiston davlat yagona identifikatsiya tizimi (OAuth 2); davlat xizmatlari va ba’zi bank/telekom integratsiyalari uchun shartnoma asosida. [id.egov.uz](https://id.egov.uz/)
- **Magic link / e-pochta kodi** — parolsiz kirish; tiklash tokeni bilan bir xil naqsh. [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- **DPoP** (RFC 9449) — token’ni mijoz kalitiga bog‘lash; o‘g‘irlangan token boshqa joyda ishlamaydi. [RFC 9449](https://www.rfc-editor.org/rfc/rfc9449)
- **Device-bound session credentials (DBSC)** — Chrome’da sessiya cookie’sini qurilma kalitiga bog‘lash (sinovda). [Chrome](https://developer.chrome.com/docs/web-platform/device-bound-session-credentials)
- **Servislararo autentifikatsiya** — mTLS yoki client credentials grant; 3-tomda.
:::

## Muqobillar: o‘zingiz yozasizmi yoki tayyor yechim?

Kirish tizimini o‘zingiz yozish — eng ko‘p narsa o‘rgatadigan mashq. Haqiqiy loyihada esa tayyor yechim ko‘pincha xavfsizroq va arzonroq tushadi.

| Yo‘l | Misol | Qachon |
|---|---|---|
| **O‘zingiz** (shu bob) | argon2, jose, o‘z jadvallaringiz | O‘rganish, oddiy talablar |
| **Kutubxona** | Better Auth, Passport | Google, 2FA, passkey tayyor kerak bo‘lsa |
| **Alohida kirish serveri** | Keycloak, Zitadel, Authentik | Ko‘p saytga bitta kirish |
| **Bulut xizmati** | Auth0, Clerk, WorkOS, Supabase Auth | Tez boshlash; pullik va unga bog‘lanib qolasiz |

**Qoida:** xesh, imzo va kod hisoblashni **hech qachon o‘zingiz yozmang**, kutubxona oling. Bu bobdagi mashqlar tushunish uchun.

## Tipik xatolar

1. **Parolni SHA-256 yoki MD5 bilan xeshlash.**
2. **Har xil xato matni** — qaysi email borligi bilinadi.
3. **JWT’ni usul ro‘yxatisiz tekshirish** yoki `verify` o‘rniga `decode`: u imzoni tekshirmaydi.
4. **7 kunlik access token** — bekor qilib bo‘lmaydi.
5. **Token `localStorage` da.**
6. **Refresh token bazada ochiq** yoki almashtirilmaydi.
7. **Cookie’da `Secure`, `HttpOnly`, `SameSite` yo‘q.**
8. **Parol tiklangach, eski kirishlar ishlayveradi.**
9. **Kirish urinishlari cheklanmagan.**
10. **Shifrlashni qo‘lda yozish.**

## Xavfsizlik: OWASP API2 tekshiruv ro‘yxati

**API2** — OWASP ro‘yxatidagi ikkinchi xavf: kirish tizimi zaif yozilgan. Saytni ochishdan oldin har qatorni belgilab chiqing. Bo‘sh qolgan qator — tayyor ish ro‘yxati.

- [ ] Parollar Argon2id bilan; o‘g‘irlanganlar ro‘yxatiga tekshiriladi.
- [ ] Kirish, ro‘yxat, tiklash — bir xil javob; urinishlar cheklangan.
- [ ] JWT: `algorithms`, `iss`, `aud` tekshiriladi, muddati 15 daqiqagacha, maxfiy kalit kuchli.
- [ ] Refresh token: tasodifiy, xeshlangan, har safar almashadi, takrori payqaladi, `HttpOnly` cookie’da.
- [ ] CSRF himoyasi yoqilgan; CORS faqat ruxsat berilgan saytlarga.
- [ ] Parol o‘zgarsa, hamma kirishlar bekor bo‘ladi va xat yuboriladi.
- [ ] Admin’lar uchun ikkinchi tasdiq majburiy.
- [ ] Kirishga oid voqealar jurnalda (parol va tokensiz).

::: new 2025–2026
- **NIST SP 800-63B-4** (2025) — parol kamida 15 belgi; “katta harf va belgi” hamda muntazam almashtirish talabi bekor.
- **RFC 9700** (2025) — OAuth’da PKCE hamma uchun, eski implicit usuli yo‘q.
- **Node 24.7** — `crypto.argon2()` ichida (sinovda).
- **NestJS 12.1** — `enableCsrfProtection()` va `useSecurityHeaders()`.
- **Passkey** ko‘p xizmatlarda odatiy kirish usuliga aylandi.
:::

## Mashqlar

:::: ex oson | Sessiya yoki token?
Qaysi yondashuv mosroq va nega:

1. bitta Nest monolit va Vue SPA, bitta domen
2. TaskFlow mobil ilovasi + veb + Telegram bot
3. bank internet-banki, “barcha qurilmalardan darhol chiqish” majburiy
4. 5 ta mikroservis, har biri so‘rovni o‘zi tekshirishi kerak
::: ans
1) Ikkalasi ham ishlaydi; eng sodda — server sessiyasi (`__Host-sid` cookie + Redis) yoki bu bobdagi access+refresh. 2) Token’lar (mobil va bot cookie bilan qulay ishlamaydi): qisqa access JWT + refresh. 3) Server sessiyasi yoki juda qisqa access (1–5 daqiqa) + bazadagi refresh — bekor qilish darhol bo‘lishi kerak. 4) Asimmetrik imzoli JWT (EdDSA/ES256) + JWKS: servislar auth servisga murojaat qilmasdan tekshiradi; qisqa umr.
:::
::::

:::: ex o‘rta | Parol xeshi (PBKDF2)
Brauzer WebCrypto’sida (Argon2 yo‘q) to‘g‘ri parol xeshlashni yozing: `hashPassword(pw, { iterations = 600_000 })` → `pbkdf2_sha256$<iter>$<salt>$<hash>` (tuz — 16 tasodifiy bayt, xesh — 32 bayt, base64url, parol NFC); `verifyPassword(pw, stored)` — doimiy vaqtli solishtirish, noto‘g‘ri format — `false`; `needsRehash(stored, { iterations })`.
::: ans
```js
async function derive(pw, salt, iterations) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pw.normalize('NFC')), 'PBKDF2', false, ['deriveBits'])
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256))
}
async function hashPassword(pw, { iterations = 600_000 } = {}) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  return `pbkdf2_sha256$${iterations}$${b64url(salt)}$${b64url(await derive(pw, salt, iterations))}`
}
async function verifyPassword(pw, stored) {
  const [alg, iter, salt, hash] = String(stored).split('$')
  if (alg !== 'pbkdf2_sha256' || !/^\d+$/.test(iter) || !salt || !hash) return false
  const actual = await derive(pw, fromB64url(salt), Number(iter))
  return timingSafeEqual(actual, fromB64url(hash))
}
const needsRehash = (stored, { iterations = 600_000 } = {}) => Number(String(stored).split('$')[1]) < iterations
```
:::
::::

:::: ex o‘rta | Oshkor qilmaydigan login
Tizimga kirishni tekshiradigan `login(users, email, password)` ni yozing. U hujumchiga “bunday email bor” yoki “yo‘q” ekanini **bildirib qo‘ymasin**.

- Email bir xil ko‘rinishga keltiriladi: chetidagi bo‘shliqlarsiz, kichik harfda.
- Foydalanuvchi yo‘q, parol xato yoki hisob o‘chirilgan — uchalasida ham **bir xil** javob: `401` va `'E-pochta yoki parol noto‘g‘ri'`.
- Foydalanuvchi topilmasa ham `verifyPassword(password, DUMMY_HASH)` chaqirilsin: aks holda javob tezroq kelib, email yo‘qligi bilinib qoladi.
- Muvaffaqiyatda `{ id, email, name }`.
::: ans
```js
async function login(users, email, password) {
  const user = users.get(String(email ?? '').trim().toLowerCase())
  const ok = await verifyPassword(String(password ?? ''), user?.passwordHash ?? DUMMY_HASH)
  if (!user || !ok || user.disabled) throw Object.assign(new Error('E-pochta yoki parol noto‘g‘ri'), { status: 401 })
  return { id: user.id, email: user.email, name: user.name }
}
```
`disabled` tekshiruvi parol tekshiruvidan **keyin** — aks holda o‘chirilgan hisoblar tezroq javob beradi va farqlanadi. O‘chirilgan hisob haqida foydalanuvchiga xat orqali xabar berish mumkin, lekin API javobi bir xil.
:::
::::

:::: ex qiyin | JWT HS256 — o‘zingiz
Kirish kaliti (JWT) qanday imzolanishi va tekshirilishini tushunish uchun ikkala funksiyani WebCrypto bilan o‘zingiz yozing:

- `signJwt(payload, secret, { expiresIn, issuer, audience, now })` — kalit yasaydi (HS256);
- `verifyJwt(token, secret, { issuer, audience, clockTolerance = 5, now })` — tekshiradi.

Tekshirish tartibi va xatolar (`code`):

- shakli to‘g‘rimi — `malformed`;
- `alg === 'HS256'` — `alg`;
- imzo to‘g‘rimi (`crypto.subtle.verify`) — `signature`;
- muddati o‘tmaganmi (`exp`, `clockTolerance` soniya farqqa ruxsat) — `expired`;
- vaqti kelganmi (`nbf`) — `nbf`;
- kim bergan — `iss`, kimga berilgan — `aud`.
::: ans
```js
const hmacKey = secret => crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'])
const fail = code => Object.assign(new Error('JWT: ' + code), { code, status: 401 })

async function signJwt(payload, secret, { expiresIn, issuer, audience, now = Date.now() } = {}) {
  const iat = Math.floor(now / 1000)
  const body = { ...payload, iat, ...(expiresIn && { exp: iat + expiresIn }), ...(issuer && { iss: issuer }), ...(audience && { aud: audience }) }
  const data = b64url(enc.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))) + '.' + b64url(enc.encode(JSON.stringify(body)))
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', await hmacKey(secret), enc.encode(data)))
  return data + '.' + b64url(sig)
}

async function verifyJwt(token, secret, { issuer, audience, clockTolerance = 5, now = Date.now() } = {}) {
  const parts = String(token).split('.')
  if (parts.length !== 3) throw fail('malformed')
  let header, payload
  try { header = JSON.parse(dec.decode(fromB64url(parts[0]))); payload = JSON.parse(dec.decode(fromB64url(parts[1]))) } catch { throw fail('malformed') }
  if (header.alg !== 'HS256') throw fail('alg')
  let sig
  try { sig = fromB64url(parts[2]) } catch { throw fail('signature') }
  const ok = await crypto.subtle.verify('HMAC', await hmacKey(secret), sig, enc.encode(parts[0] + '.' + parts[1]))
  if (!ok) throw fail('signature')
  const t = Math.floor(now / 1000)
  if (payload.exp !== undefined && t > payload.exp + clockTolerance) throw fail('expired')
  if (payload.nbf !== undefined && t + clockTolerance < payload.nbf) throw fail('nbf')
  if (issuer && payload.iss !== issuer) throw fail('iss')
  if (audience && ![].concat(payload.aud).includes(audience)) throw fail('aud')
  return payload
}
```
Production’da — `jose`. Bu mashq `alg: none`, imzo, vaqt va auditoriya tekshiruvlari nega muhimligini ko‘rsatadi.
:::
::::

:::: ex qiyin | Refresh rotatsiyasi
**Refresh token** — kirishni uzaytiradigan kalit. Har ishlatilganda yangisiga almashadi. Eskisi yana kelsa, demak o‘g‘irlangan. Shuni saqlaydigan `createRefreshStore({ ttlMs, now })` ni yozing:

- `issue(userId)` — yangi kalitlar oilasini boshlaydi va kalitni qaytaradi;
- `rotate(raw)` — eskisini “ishlatilgan” deb belgilaydi, shu oilada yangisini beradi: `{ token, userId }`;
- noma’lum, muddati o‘tgan yoki bekor qilingan kalit — `401`;
- **ishlatilgani qayta kelsa** — butun oila bekor qilinadi va `401` (`code: 'reuse'`);
- `revokeUser(userId)` — odamning hamma kalitlarini bekor qiladi.

Omborda (`store.records`) kalitning o‘zi emas, faqat `sha256hex(token)` saqlansin.
::: ans
```js
function createRefreshStore({ ttlMs = 30 * 864e5, now = () => Date.now() } = {}) {
  const records = new Map()
  const unauthorized = (code) => Object.assign(new Error('Sessiya yaroqsiz'), { status: 401, code })
  async function save(userId, familyId) {
    const raw = randomToken()
    records.set(await sha256hex(raw), { userId, familyId, expiresAt: now() + ttlMs, usedAt: null, revoked: false })
    return raw
  }
  const revokeWhere = pred => { for (const r of records.values()) if (pred(r)) r.revoked = true }
  return {
    records,
    issue: userId => save(userId, crypto.randomUUID()),
    async rotate(raw) {
      const rec = records.get(await sha256hex(String(raw ?? '')))
      if (!rec) throw unauthorized('unknown')
      if (rec.revoked) throw unauthorized('revoked')
      if (rec.usedAt !== null) { revokeWhere(r => r.familyId === rec.familyId); throw unauthorized('reuse') }
      if (now() >= rec.expiresAt) throw unauthorized('expired')
      rec.usedAt = now()
      return { token: await save(rec.userId, rec.familyId), userId: rec.userId }
    },
    async revokeUser(userId) { revokeWhere(r => r.userId === userId) },
  }
}
```
Haqiqiy loyihada ikki parallel so‘rov (ikki tab bir vaqtda refresh qiladi) noto‘g‘ri “reuse” bermasligi uchun qisqa imtiyoz oynasi (masalan, 10 soniya ichida o‘sha token uchun bir xil yangi token qaytarish) qo‘shiladi.
:::
::::

:::: ex o‘rta | Cross-origin himoya (Fetch Metadata)
Begona sayt foydalanuvchi nomidan so‘rov yubora olmasligi uchun Express himoyasini yozing: `crossOriginProtection({ trustedOrigins = [] })`. NestJS 12.1 dagi `enableCsrfProtection()` shunday ishlaydi. Tartib bilan:

- `GET/HEAD/OPTIONS` — o‘tadi: ular hech narsani o‘zgartirmaydi;
- `Sec-Fetch-Site` sarlavhasi bor: `same-origin` yoki `none` — o‘tadi, boshqasi — 403;
- `Sec-Fetch-Site` ham, `Origin` ham yo‘q — o‘tadi (brauzer emas);
- `Origin` ruxsat ro‘yxatida yoki uning host’i `Host` ga teng — o‘tadi;
- aks holda — 403.
::: ans
```js
function crossOriginProtection({ trustedOrigins = [] } = {}) {
  const safe = new Set(['GET', 'HEAD', 'OPTIONS'])
  const forbid = (res, why) => res.status(403).json({ statusCode: 403, error: 'Forbidden', message: why })
  return (req, res, next) => {
    if (safe.has(req.method)) return next()
    const origin = req.get('Origin')
    if (origin && trustedOrigins.includes(origin)) return next()
    const site = req.get('Sec-Fetch-Site')
    if (site) return site === 'same-origin' || site === 'none' ? next() : forbid(res, 'Cross-origin request detected from Sec-Fetch-Site header')
    if (!origin) return next()
    let host
    try { host = new URL(origin).host } catch { return forbid(res, 'Bad Origin') }
    return host === req.get('Host') ? next() : forbid(res, 'Cross-origin request detected from Origin header')
  }
}
```
:::
::::

:::: ex oson | Refresh cookie
`setRefreshCookie(res, token)` va `clearRefreshCookie(res)` yozing: nom `__Secure-refresh`, `HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/api/auth`, 30 kun; tozalashda xuddi shu atributlar. Login javobi tanasida refresh token bo‘lmasin.
::: ans
```js
const REFRESH = { httpOnly: true, secure: true, sameSite: 'strict', path: '/api/auth' }
function setRefreshCookie(res, token) { res.cookie('__Secure-refresh', token, { ...REFRESH, maxAge: 30 * 24 * 3600 * 1000 }) }
function clearRefreshCookie(res) { res.clearCookie('__Secure-refresh', REFRESH) }
```
:::
::::

:::: ex oson | PKCE
`createVerifier()` (32 tasodifiy bayt → base64url, 43 belgi) va `challengeFor(verifier)` (`BASE64URL(SHA-256(verifier))`) yozing. RFC 7636 misoli: `dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk` → `E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM`.
::: ans
```js
const createVerifier = () => b64url(crypto.getRandomValues(new Uint8Array(32)))
const challengeFor = async verifier => b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(verifier))))
```
PKCE nega kerak: `code` ushlab olinsa ham, `verifier` siz uni token’ga almashtirib bo‘lmaydi — u faqat login’ni boshlagan ilovada.
:::
::::

:::: ex qiyin | TOTP
Telefondagi ilova har 30 soniyada ko‘rsatadigan 6 xonali kodni (TOTP) o‘zingiz hisoblang (RFC 4226/6238):

- `hotp(key, counter, digits = 6)` — HMAC-SHA1 dan raqam ajratib oladi (dinamik qirqish), oldidagi nollar saqlanadi;
- `totp(key, { time = Date.now(), step = 30, digits = 6 })` — hisoblagich o‘rniga vaqt;
- `verifyTotp(code, key, { time, window = 1 })` — kodni tekshiradi. Telefon soati biroz farq qilishi mumkin, shuning uchun ±`window` qadamga ruxsat. Faqat uzunligi to‘g‘ri raqamli satr qabul qilinadi.
::: ans
```js
async function hotp(key, counter, digits = 6) {
  const msg = new Uint8Array(8)
  new DataView(msg.buffer).setBigUint64(0, BigInt(counter))
  const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign'])
  const h = new Uint8Array(await crypto.subtle.sign('HMAC', k, msg))
  const o = h[19] & 0x0f
  const bin = ((h[o] & 0x7f) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]
  return String(bin % 10 ** digits).padStart(digits, '0')
}
const totp = (key, { time = Date.now(), step = 30, digits = 6 } = {}) => hotp(key, Math.floor(time / 1000 / step), digits)
async function verifyTotp(code, key, { time = Date.now(), step = 30, digits = 6, window = 1 } = {}) {
  if (typeof code !== 'string' || !new RegExp(`^\\d{${digits}}$`).test(code)) return false
  const c = Math.floor(time / 1000 / step)
  for (let i = -window; i <= window; i++) if (await hotp(key, c + i, digits) === code) return true
  return false
}
```
Serverda yana: qabul qilingan oxirgi qadam saqlanadi (bir kod ikki marta ishlamasin) va urinishlar soni cheklanadi (6 raqam — 1 000 000 variant).
:::
::::

:::: ex o‘rta | SPA’da token’lar qayerda?
Vue SPA (`app.taskflow.uz`) va API (`api.taskflow.uz`).

1. Access va refresh token qayerda saqlanadi?
2. Sahifa yangilanganda foydalanuvchi qanday “tizimda qoladi”?
3. Ikki tab bir vaqtda 401 olsa nima bo‘ladi va qanday hal qilinadi?
4. Cookie `api.taskflow.uz` uchun bo‘lsa, `SameSite=Strict` ishlaydimi?
::: ans
1) Access — JS xotirasida (Pinia store, persist qilinmaydi); refresh — `HttpOnly; Secure; SameSite=Strict; Path=/api/auth` cookie (API domenida). 2) Ilova ishga tushganda `POST /api/auth/refresh` (`credentials: 'include'`) — cookie bo‘lsa yangi access keladi. 3) Ikkalasi refresh qiladi, ikkinchisi eski tokenni yuboradi → “reuse” → sessiya yopiladi. Yechim: frontendda bitta umumiy refresh Promise (bir vaqtda faqat bittasi), tab’lar orasida `BroadcastChannel`, serverda qisqa imtiyoz oynasi. 4) Ha: `app.taskflow.uz` va `api.taskflow.uz` — bir xil **site** (`taskflow.uz`), SameSite site bo‘yicha ishlaydi; CORS’da `credentials: true` va aniq origin kerak (4-bob).
:::
::::

:::: ex o‘rta | AuthModule’ni yig‘ing
Nest’da quyidagilarni qanday ulaysiz: `JwtModule` (sir `ConfigService` dan), global `JwtAuthGuard` va `@Public()`, `AuthController` (`login`, `refresh`, `logout`, `me`), `@CurrentUser()`, CSRF himoyasi. Qaysi endpoint’lar `@Public()`? Qaysilari CSRF tekshiruvidan o‘tadi?
::: ans
`AuthModule`: `imports: [UsersModule, JwtModule.registerAsync({ inject: [ConfigService], useFactory: … })]`, `providers: [AuthService, RefreshTokenService, { provide: APP_GUARD, useClass: JwtAuthGuard }]`, `controllers: [AuthController]`. `main.ts`: `app.use(cookieParser())`, `app.enableCsrfProtection({ trustedOrigins: ['https://app.taskflow.uz'] })`. `@Public()`: `login`, `refresh` (access token yo‘q, cookie bilan), `password/forgot`, `password/reset`, `health`. CSRF tekshiruvi barcha POST/PATCH/DELETE’larga qo‘llanadi — eng muhimi `refresh` va `logout` (cookie ishlatadi); `Bearer` bilan ishlaydigan endpoint’larga zarar qilmaydi (brauzer so‘rovlari same-origin yoki ruxsatli origin’dan).
:::
::::

::: q
1. Parol nega shifrlanmaydi, balki sekin xesh qilinadi? Argon2id sozlamalari nimani boshqaradi?
   = Shifrlangan narsa kalit bilan ochiladi: kalit ham o‘g‘irlansa, hamma parol ochiq. Oddiy hash esa juda tez — bitta GPU sekundiga milliardlab variantni sinaydi. **Sekin, tuzli xesh** har urinishni qimmatlashtiradi, tuz esa bir xil parollarni ham har xil qiladi. Argon2id’da `memoryCost` — xotira (GPU’ga eng katta to‘siq), `timeCost` — takrorlar soni, `parallelism` — oqimlar. Serverda bitta xesh taxminan 50–250 ms chiqsin.
2. NIST 2025 parol siyosatining asosiy qoidalari va ularning sababi.
   = - Uzunlik muhim: yagona omil bo‘lsa kamida **15**, MFA bilan 8 belgi; kamida 64 belgigacha ruxsat.
   - Tarkib qoidalari (“katta harf va raqam”) va har 90 kunda almashtirish **taqiqlanadi**: odamlar `Parol2026!` kabi oson topiladigan variantlarga o‘tadi.
   - Sizib chiqqan parollar ro‘yxati bilan tekshirish **majburiy**.
   - Paste va parol menejerlariga ruxsat, maxfiy savollar yo‘q.
3. User enumeration qaysi uch yo‘l bilan sodir bo‘ladi va qanday oldi olinadi?
   = 1. **Xabar:** “foydalanuvchi topilmadi” va “parol xato” farqlansa. Bitta matn: “E-pochta yoki parol noto‘g‘ri”.
   2. **Vaqt:** foydalanuvchi yo‘q bo‘lsa javob darhol, bor bo‘lsa xesh tufayli kechroq. Yo‘q foydalanuvchi uchun ham soxta xesh bilan `verify` chaqiriladi.
   3. **Boshqa oqimlar:** ro‘yxatdan o‘tish va parolni tiklash. Javob doim bir xil: “Manzil ro‘yxatda bo‘lsa, xat yuborildi”.
4. Server sessiyasi va JWT farqlari; TaskFlow nega gibrid tanladi?
   = **Sessiya** — holat serverda: har so‘rovda ombordan o‘qiladi, lekin darhol bekor qilinadi. **JWT** — holat token ichida: har servis o‘zi tekshiradi, lekin muddati tugaguncha bekor qilish qiyin. TaskFlow ikkalasining yaxshisini oladi: 15 daqiqalik access JWT (bazaga murojaat yo‘q) va bazada xeshi turadigan refresh token (sessiyani istalgan payt yopish mumkin). [Simulyatsiya](#lab-jwt-refresh)
5. JWT tekshiruvida qaysi tekshiruvlar majburiy va RFC 8725 tuzoqlari.
   = Imzo, `exp` (kerak bo‘lsa `nbf`), `iss`, `aud` va token turi. Tuzoqlar: `alg: none`; RS256 ochiq kalitini HS256 siri sifatida ishlatish — algoritmni header’dan emas, **o‘zingiz** belgilang; zaif sir (HS256 uchun kamida 32 tasodifiy bayt); `exp` siz token; payload’ga sir yozish (u shifrlanmagan, faqat imzolangan).
6. Refresh token rotatsiyasi va qayta ishlatishni aniqlash qanday ishlaydi?
   = Har yangilashda eski refresh token bir martalik bo‘lib o‘chadi va yangisi beriladi. O‘g‘ri nusxasini ishlatsa, keyin egasi eskisini yuboradi (yoki aksincha) — server **allaqachon ishlatilgan** tokenni ko‘radi. Bu o‘g‘irlik belgisi: shu “oila”dagi hamma token bekor qilinadi va ikkalasi ham qayta kirishi kerak bo‘ladi. [Ikki ssenariyni ko‘ring](#lab-jwt-refresh)
7. Cookie atributlari va CSRF himoyasi; Fetch Metadata algoritmi.
   = `HttpOnly` — JS o‘qiy olmaydi; `Secure` — faqat HTTPS; `SameSite=Lax/Strict` — boshqa saytdan POST’da yuborilmaydi; `Path` — faqat kerakli yo‘lga; `__Host-` prefiksi — subdomen ustidan yoza olmaydi. Fetch Metadata: `GET`/`HEAD`/`OPTIONS` — ruxsat; `Sec-Fetch-Site` `same-origin` yoki `none` — ruxsat, qolgani (`same-site` ham) — rad; bu header bo‘lmasa `Origin` domeni solishtiriladi, u ham bo‘lmasa so‘rov brauzerdan emas — o‘tadi. [CSRF simulyatsiyasi](#lab-csrf)
8. TOTP va passkey farqi; nega passkey fishingga chidamli?
   = **TOTP** — telefon va server bir xil sirdan 30 soniyalik kod hisoblaydi; kodni soxta saytga ham yozib qo‘yish mumkin. **Passkey** — qurilmadagi maxfiy kalit serverning tasodifiy so‘rovini imzolaydi, serverda faqat ochiq kalit turadi. Imzo **domenga bog‘langan**: `taskflow-login.uz` da brauzer `taskflow.uz` passkey’ini umuman taklif qilmaydi, shuning uchun foydalanuvchi aldansa ham bera oladigan narsa yo‘q. [Simulyatsiya](#lab-passkey)
9. Authorization Code + PKCE oqimi qadamlari.
   = 1. Ilova tasodifiy `code_verifier` yaratadi, uning SHA-256 xeshi — `code_challenge`; yana `state`.
   2. Foydalanuvchi provayder sahifasiga yuboriladi va u yerda kiradi.
   3. Provayder bir martalik `code` bilan qaytaradi; `state` tekshiriladi.
   4. Server `code` + `code_verifier` ni token’ga almashtiradi.

   `code` yo‘lda o‘g‘irlansa ham `code_verifier` siz foydasiz — PKCE aynan shuni ta’minlaydi.
:::

::: src
- [OWASP: Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [OWASP: Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [OWASP API2:2023 Broken Authentication](https://owasp.org/API-Security/editions/2023/en/0xa2-broken-authentication/)
- [NIST SP 800-63B-4: Authenticators](https://pages.nist.gov/800-63-4/sp800-63b/authenticators)
- [RFC 8725: JSON Web Token Best Current Practices](https://www.rfc-editor.org/rfc/rfc8725)
- [RFC 9700: OAuth 2.0 Security Best Current Practice](https://www.rfc-editor.org/rfc/rfc9700)
- [RFC 7636: PKCE](https://www.rfc-editor.org/rfc/rfc7636)
- [RFC 6238: TOTP](https://www.rfc-editor.org/rfc/rfc6238)
- [jose](https://github.com/panva/jose)
- [openid-client](https://github.com/panva/openid-client)
- [NestJS: Authentication](https://docs.nestjs.com/security/authentication)
- [NestJS: CSRF protection](https://docs.nestjs.com/security/csrf)
- [SimpleWebAuthn](https://simplewebauthn.dev/)
- [Node.js: crypto.argon2](https://nodejs.org/api/crypto.html#cryptoargon2algorithm-parameters-callback)
- [Have I Been Pwned: Pwned Passwords API](https://haveibeenpwned.com/API/v3#PwnedPasswords)
- [MDN: Set-Cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie)
:::
