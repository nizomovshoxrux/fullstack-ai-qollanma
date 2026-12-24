import { push, log, set } from '../trace.js'
const OK = `FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:stable-alpine
COPY --from=build /app/dist /usr/share/nginx/html`
const BAD = `FROM node:26-alpine AS build
WORKDIR /app
COPY . .
RUN npm ci
RUN npm run build

FROM nginx:stable-alpine
COPY --from=build /app/dist /usr/share/nginx/html`
const panels = [
  { id: 'lay', label: 'Qatlamlar', hint: 'har qator — bitta qatlam', c: 'blue' },
  { id: 'time', label: 'Vaqt', c: 'amber' },
]
const hit = (id, l) => push('lay', id, '✓ CACHED  ' + l, 'green')
const run = (id, l) => push('lay', id, '⟳ ' + l, 'amber')
export default {
  kind: 'trace', title: 'Docker qatlam keshi: nega bir harf uchun 46 soniya', lang: 'dockerfile', console: false,
  file: 'Dockerfile', panels,
  variants: [
    {
      id: 'first', label: 'Birinchi build', code: OK,
      intro: 'Dockerfile’ning har qatori — alohida **qatlam**. Docker qatorni bajargach natijani saqlaydi va keyingi safar, agar hech narsa o‘zgarmagan bo‘lsa, qaytadan bajarmaydi. Qoida: biror qatlam o‘zgarsa, **undan keyingi hammasi** qayta bajariladi.',
      steps: [
        { line: 1, t: 'Bazaviy image', d: 'Node image yuklab olinadi.', ops: [run('l1', 'FROM node:26-alpine  12 s'), push('time', 't', 'jami: 12 s')] },
        { line: [2, 4], t: 'Bog‘liqliklar alohida', d: 'Avval faqat `package.json` va lock-fayl nusxalanadi, keyin `npm ci`. Bu tartib nega muhimligini keyingi variantda ko‘ramiz.', ops: [run('l2', 'WORKDIR /app'), run('l3', 'COPY package*.json'), run('l4', 'RUN npm ci  34 s'), set('t', 'jami: 46 s')] },
        { line: [5, 6], t: 'Kod va build', d: 'Endi qolgan kod va build.', ops: [run('l5', 'COPY . .  0.4 s'), run('l6', 'RUN npm run build  11 s'), set('t', 'jami: 58 s')] },
        { line: [8, 9], t: 'Ikkinchi bosqich', d: 'Yakuniy image — faqat nginx va tayyor fayllar. Node, `node_modules` va manba kod unga **kirmaydi**: 1.1 GB o‘rniga ~50 MB.', ops: [run('l7', 'FROM nginx  5 s'), run('l8', 'COPY --from=build  0.1 s'), set('t', 'jami: 63 s')] },
      ],
      end: { t: '63 soniya — bir marta', d: 'Endi har qatlam saqlandi. Keyingi build’da nima o‘zgarganiga qarab, ko‘p qatlamlar tayyor olinadi.' },
    },
    {
      id: 'code', label: 'App.vue o‘zgardi', code: OK,
      intro: 'Tugma rangini o‘zgartirdingiz va qayta build qildingiz. Qaysi qatorlar qayta bajariladi?',
      steps: [
        { line: [1, 4], t: 'Hammasi keshdan', d: '`package.json` o‘zgarmagan → `npm ci` ham qayta bajarilmaydi. Docker fayllarning **mazmuni** bo‘yicha tekshiradi, sanasi bo‘yicha emas.', ops: [hit('l1', 'FROM node:26-alpine'), hit('l2', 'WORKDIR /app'), hit('l3', 'COPY package*.json'), hit('l4', 'RUN npm ci'), push('time', 't', 'jami: 0.5 s')], ask: { q: 'Keyin `COPY . .` keshdan olinadimi?', o: ['Ha', 'Yo‘q — App.vue o‘zgargan'], a: 1, w: 'Papkada bitta bayt o‘zgarsa ham bu qatlam yangi. Va undan keyingi hammasi ham.' } },
        { line: [5, 6], t: 'Shu yerdan boshlab qayta', d: 'Faqat kod nusxalash va build.', ops: [run('l5', 'COPY . .  0.4 s'), run('l6', 'RUN npm run build  11 s'), set('t', 'jami: 12 s')] },
        { line: [8, 9], t: 'Yakuniy image', d: 'nginx keshda, faqat yangi `dist` nusxalanadi.', ops: [hit('l7', 'FROM nginx'), run('l8', 'COPY --from=build'), set('t', 'jami: 12 s')] },
      ],
      end: { t: '63 s → 12 s', d: 'Sekin qatlam (`npm ci`) o‘zgarmaydigan qator ustida turibdi. CI’da ham keshni ulash kerak: `cache-from: type=gha`.' },
    },
    {
      id: 'bad', label: 'Noto‘g‘ri tartib', bad: true, code: BAD,
      intro: 'Hamma kod **avval** nusxalangan. O‘sha tugma rangi o‘zgardi.',
      steps: [
        { line: [1, 2], t: 'Bazaviy qatlamlar', d: 'Keshdan.', ops: [hit('l1', 'FROM node:26-alpine'), hit('l2', 'WORKDIR /app'), push('time', 't', 'jami: 0.3 s')] },
        { line: 3, t: 'COPY . . — hammasi buzildi', d: 'App.vue o‘zgardi → bu qatlam yangi → **undan keyingi hamma** qatlam yangi. Shu jumladan `npm ci`, garchi bog‘liqliklar o‘zgarmagan bo‘lsa ham.', ops: [run('l3', 'COPY . .  0.4 s')] },
        { line: [4, 5], t: 'npm ci qaytadan', d: 'Har kichik o‘zgarishda 34 soniya behuda. Kuniga 20 build — 11 daqiqa kutish.', ops: [run('l4', 'RUN npm ci  34 s ✗'), run('l5', 'RUN npm run build  11 s'), set('t', 'jami: 46 s')] },
        { line: [7, 8], t: 'Yakuniy image', d: 'Natija bir xil — faqat 4 baravar sekinroq.', ops: [hit('l6', 'FROM nginx'), run('l7', 'COPY --from=build'), set('t', 'jami: 46 s')] },
      ],
      end: { t: 'Kamroq o‘zgaradigan — yuqoriga', d: 'Qoida: Dockerfile’ni “kam o‘zgaradi → ko‘p o‘zgaradi” tartibida yozing. `.dockerignore` ham muhim: `node_modules`, `.git`, `.env` nusxalanmasin.' },
    },
    {
      id: 'dep', label: 'Yangi paket qo‘shildi', code: OK,
      intro: '`npm i zod` qildingiz — `package.json` va `package-lock.json` o‘zgardi.',
      steps: [
        { line: [1, 2], t: 'Keshdan', d: 'Bazaviy image va papka o‘zgarmagan.', ops: [hit('l1', 'FROM node:26-alpine'), hit('l2', 'WORKDIR /app'), push('time', 't', 'jami: 0.3 s')] },
        { line: [3, 4], t: 'npm ci qayta', d: 'Bu safar haqli: yangi paket kerak. Lock-fayl tufayli hamma versiyalar aynan bir xil o‘rnatiladi.', ops: [run('l3', 'COPY package*.json'), run('l4', 'RUN npm ci  34 s'), set('t', 'jami: 35 s')] },
        { line: [5, 9], t: 'Qolgani ham', d: 'Keyingi hamma qatlamlar qayta bajariladi.', ops: [run('l5', 'COPY . .'), run('l6', 'RUN npm run build  11 s'), hit('l7', 'FROM nginx'), run('l8', 'COPY --from=build'), set('t', 'jami: 46 s')] },
      ],
      end: { t: 'Kerakli ish — to‘g‘ri vaqtda', d: '`npm ci` faqat bog‘liqliklar o‘zgarganda ishlaydi. `npm install` emas, `npm ci`: lock-fayldan aniq versiyalar, tez va takrorlanuvchan.' },
    },
  ],
}
