export default {
  kind: 'anatomy', title: 'HTML element qismlari',
  intro: 'Brauzer matnni o‘qib, undan obyekt yasaydi. Har qism o‘z vazifasini bajaradi.',
  rows: [['<', ['a', 'tag'], ' ', ['href', 'attr'], '=', ['"/tasks/7"', 'val'], ' ', ['aria-current', 'attr2'], '=', ['"page"', 'val2'], '>'], ['    ', ['Hisobot', 'txt'], ' ', ['</a>', 'end']]],
  parts: {
    tag: { t: 'Teg nomi', c: 'blue', d: 'Element **nima** ekani: `a` — havola. Klaviatura, ekran o‘quvchi va qidiruv tizimi aynan shundan xulosa qiladi.' },
    attr: { t: 'Atribut', c: 'teal', d: 'Elementning sozlamasi. `href` siz `<a>` — havola emas: `Tab` bilan ham borib bo‘lmaydi.' },
    val: { t: 'Qiymat', c: 'amber', d: 'Doim **matn**. `tabindex="0"` ham matn: raqamga brauzer aylantiradi. `disabled` kabi mantiqiy atributda esa borligining o‘zi yetarli.' },
    attr2: { t: 'ARIA atributi', c: 'violet', d: 'Ko‘rinishni o‘zgartirmaydi, yordamchi texnologiyaga ma’no beradi. Avval to‘g‘ri teg, keyin ARIA.' },
    val2: { t: 'Qiymati', c: 'amber', d: '`page` — “siz hozir shu sahifadasiz”. CSS’da ham ishlatsa bo‘ladi: `a[aria-current="page"]`.' },
    txt: { t: 'Mazmun', c: 'green', d: 'Matn yoki boshqa elementlar. Havola matni **o‘zi tushunarli** bo‘lsin: “bu yerga bosing” emas, “Hisobot”.' },
    end: { t: 'Yopuvchi teg', c: 'coral', d: 'Unutilsa, brauzer xato bermaydi — o‘zicha taxmin qiladi va keyingi blok ham havolaga aylanib qolishi mumkin. `img`, `input`, `br` da u bo‘lmaydi.' },
  },
  end: { t: 'Matn → obyekt', d: 'Shu qatordan DOM’da `HTMLAnchorElement` paydo bo‘ladi: `el.href`, `el.textContent`, `el.click()`. JavaScript aynan u bilan ishlaydi.' },
}
