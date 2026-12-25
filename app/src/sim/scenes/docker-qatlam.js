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
  kind: 'trace', title: 'Docker image qatlamlari: qayta yig‘ish nega tez yoki sekin', lang: 'dockerfile', console: false,
  file: 'Dockerfile', panels,
  variants: [
    {
      id: 'first', label: 'Birinchi build', code: OK,
      intro: '**Dockerfile** — dasturni “qutiga” (image) joylash retsepti. Har qatori alohida **qatlam**. Docker qatorni bajarib, natijasini saqlab qo‘yadi va keyingi safar o‘zgarmagan bo‘lsa, tayyorini oladi. Qoida: bitta qatlam o‘zgarsa, **undan keyingi hammasi** qaytadan bajariladi.',
      steps: [
        { line: 1, t: 'Bazaviy image', d: 'Asos olinadi: ichida Node.js bor tayyor image yuklanadi.', ops: [run('l1', 'FROM node:26-alpine  12 s'), push('time', 't', 'jami: 12 s')] },
        { line: [2, 4], t: 'Bog‘liqliklar alohida', d: 'Avval faqat kutubxonalar ro‘yxati (`package.json`) nusxalanadi, keyin `npm ci` ularni o‘rnatadi. Nega shu tartibda ekanini keyingi holatda ko‘rasiz.', ops: [run('l2', 'WORKDIR /app'), run('l3', 'COPY package*.json'), run('l4', 'RUN npm ci  34 s'), set('t', 'jami: 46 s')] },
        { line: [5, 6], t: 'Kod va build', d: 'Endi dasturning kodi nusxalanib, yig‘iladi.', ops: [run('l5', 'COPY . .  0.4 s'), run('l6', 'RUN npm run build  11 s'), set('t', 'jami: 58 s')] },
        { line: [8, 9], t: 'Ikkinchi bosqich', d: 'Ikkinchi bosqich: yakuniy image’da faqat nginx va tayyor fayllar. Node, kutubxonalar va kod unga **tushmaydi**: 1,1 GB o‘rniga 50 MB.', ops: [run('l7', 'FROM nginx  5 s'), run('l8', 'COPY --from=build  0.1 s'), set('t', 'jami: 63 s')] },
      ],
      end: { t: '63 soniya — bir marta', d: 'Har qatlam saqlandi. Keyingi safar nima o‘zgarganiga qarab, ko‘pi tayyor olinadi.' },
    },
    {
      id: 'code', label: 'App.vue o‘zgardi', code: OK,
      intro: 'Tugmaning rangini o‘zgartirdingiz va qaytadan yig‘yapsiz. Qaysi qatorlar qayta bajariladi?',
      steps: [
        { line: [1, 4], t: 'Hammasi keshdan', d: '`package.json` o‘zgarmagan, demak `npm ci` ham tayyor olinadi. Docker fayl sanasiga emas, **ichidagi matniga** qaraydi.', ops: [hit('l1', 'FROM node:26-alpine'), hit('l2', 'WORKDIR /app'), hit('l3', 'COPY package*.json'), hit('l4', 'RUN npm ci'), push('time', 't', 'jami: 0.5 s')], ask: { q: 'Keyin `COPY . .` keshdan olinadimi?', o: ['Ha', 'Yo‘q — App.vue o‘zgargan'], a: 1, w: 'Papkada bitta harf o‘zgarsa ham, bu qatlam yangi hisoblanadi. Undan keyingilari ham.' } },
        { line: [5, 6], t: 'Shu yerdan boshlab qayta', d: 'Faqat kod nusxalanadi va yig‘iladi.', ops: [run('l5', 'COPY . .  0.4 s'), run('l6', 'RUN npm run build  11 s'), set('t', 'jami: 12 s')] },
        { line: [8, 9], t: 'Yakuniy image', d: 'nginx tayyor, faqat yangi fayllar qo‘yildi.', ops: [hit('l7', 'FROM nginx'), run('l8', 'COPY --from=build'), set('t', 'jami: 12 s')] },
      ],
      end: { t: '63 s → 12 s', d: 'Eng sekin qadam (`npm ci`) o‘zgarmaydigan joyda turgani uchun 63 soniya o‘rniga 12 soniya ketdi.' },
    },
    {
      id: 'bad', label: 'Noto‘g‘ri tartib', bad: true, code: BAD,
      intro: 'Bu yerda hamma kod **birinchi** nusxalangan. Yana o‘sha tugma rangi o‘zgardi.',
      steps: [
        { line: [1, 2], t: 'Bazaviy qatlamlar', d: 'Asos tayyor olindi.', ops: [hit('l1', 'FROM node:26-alpine'), hit('l2', 'WORKDIR /app'), push('time', 't', 'jami: 0.3 s')] },
        { line: 3, t: 'COPY . . — hammasi buzildi', d: 'Kod o‘zgardi, demak bu qatlam yangi va **undan keyingi hammasi** ham yangi. `npm ci` ham qaytadan ishlaydi, garchi kutubxonalar o‘zgarmagan bo‘lsa ham.', ops: [run('l3', 'COPY . .  0.4 s')] },
        { line: [4, 5], t: 'npm ci qaytadan', d: 'Har kichik o‘zgarishda 34 soniya bekorga ketadi. Kuniga 20 marta yig‘ilsa — 11 daqiqa kutish.', ops: [run('l4', 'RUN npm ci  34 s ✗'), run('l5', 'RUN npm run build  11 s'), set('t', 'jami: 46 s')] },
        { line: [7, 8], t: 'Yakuniy image', d: 'Natija bir xil, faqat ancha sekin.', ops: [hit('l6', 'FROM nginx'), run('l7', 'COPY --from=build'), set('t', 'jami: 46 s')] },
      ],
      end: { t: 'Kamroq o‘zgaradigan — yuqoriga', d: 'Qoida: kam o‘zgaradigan narsa yuqorida, ko‘p o‘zgaradigani pastda. Keraksiz papkalarni (`node_modules`, `.git`, `.env`) `.dockerignore` ga yozing.' },
    },
    {
      id: 'dep', label: 'Yangi paket qo‘shildi', code: OK,
      intro: '`npm i zod` qildingiz, ya’ni kutubxonalar ro‘yxati o‘zgardi.',
      steps: [
        { line: [1, 2], t: 'Keshdan', d: 'Asos o‘zgarmagan, tayyor.', ops: [hit('l1', 'FROM node:26-alpine'), hit('l2', 'WORKDIR /app'), push('time', 't', 'jami: 0.3 s')] },
        { line: [3, 4], t: 'npm ci qayta', d: '`npm ci` qaytadan ishlaydi — bu safar haqli, yangi kutubxona kerak.', ops: [run('l3', 'COPY package*.json'), run('l4', 'RUN npm ci  34 s'), set('t', 'jami: 35 s')] },
        { line: [5, 9], t: 'Qolgani ham', d: 'Undan keyingi qatlamlar ham qaytadan.', ops: [run('l5', 'COPY . .'), run('l6', 'RUN npm run build  11 s'), hit('l7', 'FROM nginx'), run('l8', 'COPY --from=build'), set('t', 'jami: 46 s')] },
      ],
      end: { t: 'Kerakli ish — to‘g‘ri vaqtda', d: 'Sekin qadam faqat kutubxonalar o‘zgarganda ishlaydi, shunday bo‘lishi kerak. `npm install` emas, `npm ci`: u ro‘yxatdagi aniq versiyalarni o‘rnatadi.' },
    },
  ],
}
