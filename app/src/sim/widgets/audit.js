// O‘z loyihangizni baholash: 8 bo‘lim, 40 savol. w — muhimligi (3 — bugunoq), h — nima qilish kerak, b — qaysi bob
export const AUD = [
  { id: 'hisob', l: 'Kirish va hisoblar', i: 'finger', b: 2, q: [
    { t: 'Admin, pochta, GitHub va bulut hisoblarida passkey yoki ilovadagi kod yoqilgan', w: 3, h: 'Eng muhim to‘rt hisobda hoziroq yoqing, SMS emas.' },
    { t: 'Kirish sahifasida urinishlar soni cheklangan', w: 3, h: 'Hisob, IP va butun sayt bo‘yicha uchta chegara qo‘ying.' },
    { t: 'Yangi parol sizib chiqqanlar ro‘yxati bilan solishtiriladi', w: 2, h: 'Ro‘yxatdan o‘tishda tekshiruv qo‘shing, “katta harf bo‘lsin” talabini olib tashlang.' },
    { t: 'Ishdan ketgan odamning hamma kirishi bir kunda yopiladi', w: 2, h: 'Xodim → hisoblar ro‘yxatini tuzing, ketish kunida shu ro‘yxat bo‘yicha yoping.' },
    { t: 'Umumiy parol yo‘q: har kimning o‘z hisobi bor', w: 2, h: 'Parol menejeriga o‘ting, umumiy hisoblarni ajrating.' }] },
  { id: 'kod', l: 'Dastur kodi', i: 'code', b: 3, q: [
    { t: 'Hamma SQL so‘rovlar parametr bilan yoziladi', w: 3, h: 'Koddan matn qo‘shib yozilgan SQL’larni qidirib, parametrga o‘tkazing.' },
    { t: 'Har so‘rovda “bu narsa shu odamnikimi?” tekshiriladi va testi bor', w: 3, h: 'Har endpoint uchun “begona so‘rasa — 404” testini yozing.' },
    { t: 'Narx, rol va holat faqat serverda hisoblanadi', w: 3, h: 'Brauzerdan kelgan narx va rolni qabul qilmang.' },
    { t: 'Yuklangan fayl turi, hajmi va nomi tekshiriladi', w: 2, h: 'Turini ichiga qarab aniqlang, nomini o‘zingiz bering, alohida domendan tarqating.' },
    { t: 'Xato sahifasi ichki ma’lumotni ko‘rsatmaydi', w: 1, h: 'Foydalanuvchiga umumiy xato va raqam, tafsiloti faqat jurnalda.' }] },
  { id: 'yuza', l: 'Tashqi yuza', i: 'globe', b: 1, q: [
    { t: 'Hamma domen, server va xizmatlar ro‘yxati bor, har birining egasi yozilgan', w: 3, h: 'Bir jadval oching: nomi, egasi, kerakmi, oxirgi ko‘rilgan sana.' },
    { t: 'Internetdan faqat 80 va 443 ko‘rinadi', w: 3, h: 'Bulut firewall’da “hammasi yopiq” qoidasidan boshlang.' },
    { t: 'Admin panel faqat VPN yoki passkey ortida', w: 3, h: 'Panelni ochiq domendan olib tashlang.' },
    { t: 'Eski va sinov saytlari o‘chirilgan', w: 2, h: 'Sertifikatlar ro‘yxatidan (crt.sh) o‘z domeningizni tekshiring.' },
    { t: 'Xavfsizlik sarlavhalari (HSTS, CSP) qo‘yilgan', w: 1, h: 'Avval HSTS va nosniff, keyin CSP’ni “faqat xabar ber” rejimida.' }] },
  { id: 'server', l: 'Server va tarmoq', i: 'server', b: 5, q: [
    { t: 'Kritik tuzatmalar bir-uch kunda qo‘yiladi', w: 3, h: 'Avtomatik yangilashni yoqing, internetga qaraganlaridan boshlang.' },
    { t: 'SSH’ga parol bilan kirib bo‘lmaydi', w: 3, h: 'PasswordAuthentication no va root’ni yopish.' },
    { t: 'Dastur konteynerda root emas', w: 2, h: 'Dockerfile’ga USER qo‘shing, diskni faqat o‘qish uchun oching.' },
    { t: 'Server faqat ro‘yxatdagi tashqi manzillarga chiqadi', w: 2, h: 'Chiqishni yopib, kerakli uch-to‘rt manzilni oching.' },
    { t: 'Sayt oldida CDN va DDoS himoyasi bor', w: 2, h: 'DNS’ni CDN orqali o‘tkazing, serverning asl manzilini yashiring.' }] },
  { id: 'sir', l: 'Sirlar va paketlar', i: 'key', b: 6, q: [
    { t: 'Repoda parol va kalit yo‘q, push paytida tekshiriladi', w: 3, h: 'GitHub’da secret scanning va push protection’ni yoqing.' },
    { t: 'Har kalitni 30 daqiqada almashtira olasiz', w: 3, h: 'Kalitlar ro‘yxati va har biri uchun almashtirish yo‘riqnomasi.' },
    { t: 'CI bulutga doimiy kalitsiz (OIDC) kiradi', w: 2, h: 'Uzoq muddatli kalitni o‘chirib, OIDC’ga o‘ting.' },
    { t: 'Paketlar lockfile bilan, yangi versiya bir necha kun kutadi', w: 2, h: 'npm ci, min-release-age va o‘rnatish skriptlarini o‘chirish.' },
    { t: 'GitHub Actions aniq versiyaga bog‘langan', w: 1, h: 'Actions’ni commit raqami yoki lockfile bilan qotiring.' }] },
  { id: 'ai', l: 'AI va agentlar', i: 'bot', b: 9, q: [
    { t: 'AI xizmatida oylik pul chegarasi qo‘yilgan', w: 3, h: 'Hozir, bir daqiqalik ish.' },
    { t: 'AI javobi HTML yoki buyruq sifatida ishlatilmaydi', w: 3, h: 'Javobni oddiy matn deb ko‘rsating, havola va rasmlarni cheklang.' },
    { t: 'Agent begona matnni o‘qiganda tashqariga yubora olmaydi', w: 3, h: 'Maxfiy ma’lumot, begona matn va tashqi chiqishni bitta agentda birlashtirmang.' },
    { t: 'MCP serverlar va skill’lar tekshirilgan ro‘yxatdan', w: 2, h: 'Ro‘yxat tuzing, versiyasini qotiring.' },
    { t: 'Xavfli amal (to‘lov, o‘chirish) uchun odam tasdiqlaydi', w: 2, h: 'Agentning xavfli asboblariga tasdiq qo‘ying.' }] },
  { id: 'kuz', l: 'Kuzatuv va javob', i: 'eye', b: 11, q: [
    { t: 'Kirish, rol o‘zgarishi va katta yuklab olish jurnalga yoziladi', w: 3, h: 'To‘rt hodisadan boshlang, jurnalni boshqa joyda saqlang.' },
    { t: 'G‘ayrioddiy holatda telefoningizga xabar keladi', w: 2, h: 'Uchta signal: yangi davlatdan admin, xatolar sakrashi, katta chiqish.' },
    { t: 'Kamida bitta tuzoq (soxta kalit) qo‘yilgan', w: 2, h: 'Server papkasiga soxta kalit qo‘yib, signal ulang.' },
    { t: '“Birinchi 60 daqiqa” rejasi yozilgan va telefonda bor', w: 3, h: 'Bir sahifa: kim, kimga, qaysi buyruq.' },
    { t: 'Serverni bir buyruq bilan tarmoqdan ajrata olasiz', w: 2, h: 'Skript yozib, sinov serverida mashq qiling.' }] },
  { id: 'zax', l: 'Zaxira va odamlar', i: 'backup', b: 10, q: [
    { t: 'Zaxira har kuni olinadi va boshqa hisobda turadi', w: 3, h: 'Ikkinchi bulut hisobiga avtomatik nusxa.' },
    { t: 'Oxirgi uch oyda zaxiradan tiklab ko‘rilgan', w: 3, h: 'Bo‘sh serverga tiklab, vaqtini yozib qo‘ying.' },
    { t: 'Zaxirani 30 kun hech kim o‘chira olmaydi', w: 2, h: 'Omborda “object lock” ni yoqing.' },
    { t: 'Pul va kirish so‘rovlari ikkinchi kanal orqali tasdiqlanadi', w: 2, h: '“Qaytib qo‘ng‘iroq” va “ikki kishi” qoidasi.' },
    { t: 'Xodimlar soxta xatni qayerga xabar qilishni biladi', w: 1, h: 'Bitta manzil bering va xabar berganga rahmat ayting.' }] },
]
