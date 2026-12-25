export default {
  kind: 'anatomy', title: 'Buyruq qismlari: nima, qanday, nimani, qayerdan',
  intro: 'Uzun buyruq ham to‘rt xil bo‘lakdan yig‘iladi. Bo‘lakni bosing yoki o‘ynating.',
  rows: [['$ ', ['grep', 'cmd'], ' ', ['-r', 'flag'], ' ', ['--include', 'long'], '=', ['"*.ts"', 'val']], [['"TODO"', 'arg'], ' ', ['src/', 'path'], ' ', ['> todo.txt', 'out']]],
  parts: {
    cmd: { t: 'Dastur', c: 'blue', d: 'Birinchi so‘z — doim dastur nomi. Shell uni `PATH` dagi papkalardan qidiradi. Topilmasa — `command not found`.' },
    flag: { t: 'Qisqa bayroq', c: 'teal', d: 'Bitta chiziqcha, bitta harf. `-r` — ichki papkalarga ham kir. Bir nechtasi birlashadi: `-r -n` = `-rn`.' },
    long: { t: 'Uzun bayroq', c: 'teal', d: 'Ikki chiziqcha va to‘liq so‘z. Skriptda shunisini yozing: olti oydan keyin ham o‘qiladi.' },
    val: { t: 'Bayroq qiymati', c: 'amber', d: '`=` yoki bo‘sh joydan keyin keladi. Qo‘shtirnoq muhim: usiz `*.ts` ni **shell** ochib yuboradi va dasturga fayl nomlari ketadi.' },
    arg: { t: 'Argument', c: 'violet', d: 'Dastur **nima** bilan ishlashi. Bo‘sh joy bo‘lsa — qo‘shtirnoqda: `"TODO: tuzat"`.' },
    path: { t: 'Joy', c: 'violet', d: 'Qayerdan qidirish. `/` bilan boshlansa — ildizdan, aks holda joriy papkadan hisoblanadi.' },
    out: { t: 'Yo‘naltirish', c: 'coral', d: 'Buni dastur emas, **shell** bajaradi: natijani ekranga emas, faylga yozadi. `>` eskisini o‘chiradi, `>>` oxiriga qo‘shadi.' },
  },
  end: { t: 'To‘rt savol', d: 'Notanish buyruqni ko‘rsangiz, so‘rang: **nima** (dastur), **qanday** (bayroqlar), **nimani** (argument), **qayerga** (yo‘naltirish). Qolgani — `--help`.' },
}
