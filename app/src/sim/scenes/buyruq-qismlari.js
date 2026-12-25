export default {
  kind: 'anatomy', title: 'Buyruq qismlari: nima, qanday, nimani, qayerdan',
  intro: 'Bu buyruq `src` papkasidagi `.ts` fayllardan `TODO` so‘zini qidiradi va topganini `todo.txt` fayliga yozadi.\nHar qanday uzun buyruq ham shunga o‘xshash bo‘laklardan yig‘iladi. Bo‘lakni bosing yoki “Boshlash” ni bosib ketma-ket ko‘ring.',
  rows: [['$ ', ['grep', 'cmd'], ' ', ['-r', 'flag'], ' ', ['--include', 'long'], '=', ['"*.ts"', 'val']], [['"TODO"', 'arg'], ' ', ['src/', 'path'], ' ', ['> todo.txt', 'out']]],
  parts: {
    cmd: { t: 'Dastur', c: 'blue', d: 'Birinchi so‘z — ishga tushadigan dasturning nomi. Qolgan hamma narsa unga beriladigan ko‘rsatma.\n**Misolda:** `grep` — fayllar ichidan matn qidiradigan dastur.\n**Topilmasa:** `command not found` xatosi chiqadi. Demak, dastur o‘rnatilmagan yoki nomi noto‘g‘ri yozilgan.' },
    flag: { t: 'Qisqa bayroq', c: 'teal', d: 'Bayroq — dasturning ishlashini o‘zgartiradigan sozlama. Qisqasi bitta chiziqcha va bitta harf.\n**Misolda:** `-r` (recursive) — faqat `src` ning o‘zidan emas, uning ichidagi hamma papkalardan ham qidir.\n**Birlashtirish:** bir nechta bayroqni ulab yozish mumkin: `-r -n` bilan `-rn` bir xil.' },
    long: { t: 'Uzun bayroq', c: 'teal', d: 'Xuddi shunday sozlama, faqat to‘liq so‘z bilan yozilgan. Ikki chiziqcha bilan boshlanadi.\n**Misolda:** `--include` — “faqat shu fayllarni ol”.\n**Qachon uzunini yozish kerak:** faylga saqlanadigan skriptda. Bir yildan keyin ham nima qilishi o‘qib tushuniladi.' },
    val: { t: 'Bayroq qiymati', c: 'amber', d: 'Ba’zi bayroqlarga qo‘shimcha ma’lumot kerak. U `=` belgisidan yoki bo‘sh joydan keyin yoziladi.\n**Misolda:** `"*.ts"` — nomi `.ts` bilan tugagan hamma fayl.\n**Qo‘shtirnoq nega kerak:** usiz shell `*.ts` ni o‘zi fayl nomlariga aylantirib yuboradi va `grep` ga naqsh emas, tayyor ro‘yxat boradi.' },
    arg: { t: 'Argument', c: 'violet', d: 'Argument — dastur nima bilan ishlashi.\n**Misolda:** `grep` uchun birinchi argument — qidiriladigan matn: `TODO` so‘zi.\n**Bo‘sh joyi bor matn** qo‘shtirnoqda yoziladi: `"TODO: tuzat"`. Aks holda shell uni ikki alohida argument deb oladi.' },
    path: { t: 'Joy', c: 'violet', d: 'Ikkinchi argument — qayerdan qidirish.\n**Misolda:** `src/` — hozirgi papkadagi `src` papkasi.\n**Yo‘l qanday o‘qiladi:** `/` bilan boshlansa, disk ildizidan hisoblanadi. Aks holda siz turgan papkadan.' },
    out: { t: 'Yo‘naltirish', c: 'coral', d: '`>` belgisi natijani ekranga chiqarmasdan, faylga yozadi. Buni `grep` emas, shell bajaradi.\n**Misolda:** topilgan qatorlar `todo.txt` fayliga tushadi, ekranda hech narsa ko‘rinmaydi.\n**Ehtiyot bo‘ling:** `>` faylning eski mazmunini o‘chirib yuboradi. Oxiriga qo‘shish uchun `>>` yozing.' },
  },
  end: { t: 'Notanish buyruqni shunday o‘qing', d: 'To‘rtta savol bering: **qaysi dastur** (birinchi so‘z), **qanday sozlama bilan** (bayroqlar), **nima ustida** (argumentlar), **natija qayerga** (`>`).\nBayroqning ma’nosini bilmasangiz, `grep --help` deb yozing.' },
}
