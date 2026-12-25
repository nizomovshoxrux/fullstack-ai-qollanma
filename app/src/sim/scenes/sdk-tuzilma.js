// Agent SDK: sizning kodingiz siklni boshqaradi
const nodes = {
  y: { label: 'Sizning ilovangiz', sub: 'query({ … })', icon: 'server', x: 8, y: 50, mx: 24, my: 9, c: 'blue' },
  q: { label: 'Agent sikli', sub: 'SDK ichida', icon: 'loop', x: 44, y: 50, mx: 74, my: 34, c: 'violet' },
  c: { label: 'Claude API', sub: 'model', icon: 'sparkle', x: 72, y: 14, mx: 24, my: 54, c: 'violet' },
  t: { label: 'Asboblar', sub: 'Read, Bash, MCP', icon: 'tool', x: 92, y: 60, mx: 78, my: 66, c: 'teal' },
  u: { label: 'canUseTool()', sub: 'sizning qaroringiz', icon: 'shield', x: 52, y: 92, mx: 30, my: 88, c: 'amber' },
}
const kinds = { p: ['Topshiriq', 'blue'], m: ['Model', 'violet'], t: ['Asbob', 'teal'], s: ['Xabar oqimi', 'green'], u: ['Ruxsat', 'amber'], no: ['Rad', 'coral'] }
export default {
  title: 'Agent SDK: sikl tayyor, qaror sizniki', nodes, kinds, intro: 'Claude Code’ning yuragi — kutubxona ko‘rinishida. Kontekst, asboblar, sikl uniki; **maqsad, chegara va ruxsat** — sizniki.', watch: ['Ilovangiz nechta xabar oldi?', 'Qaysi asbob uchun sizdan so‘raldi?'],
  variants: [
    { id: 'run', label: 'Oddiy ish', steps: [
      { t: 'query()', d: '`for await (const msg of query({ prompt, options }))`. Chegaralar shu yerda: `maxTurns: 20`, `maxBudgetUsd: 1`.', m: [{ f: 'y', t: 'q', k: 'p', l: '“yiqilgan testni top”' }, { f: 'q', t: 'y', k: 's', l: 'system/init' }] },
      { t: 'Sikl o‘zi aylanadi', d: 'Model → asbob → natija → model. Har qadam sizga **xabar** bo‘lib keladi: UI’da ko‘rsatasiz yoki log’ga yozasiz.', m: [{ f: 'q', t: 'c', k: 'm', l: 'kontekst' }, { f: 'c', t: 'q', k: 'm', l: 'tool_use: Grep' }, { f: 'q', t: 't', k: 't', l: 'Grep' }, { f: 't', t: 'q', k: 't', l: 'natija' }, { f: 'q', t: 'y', k: 's', l: 'assistant, user' }] },
      { t: 'result', d: 'Oxirgi xabar: holat (`success` yoki `error_max_turns`), narxi, qadamlar soni. **Holatni tekshiring** — tugagani muvaffaqiyat degani emas.', m: [{ f: 'q', t: 'y', k: 's', l: 'result · $0.12 · 9 turn', p: [['subtype', '`success`'], ['total_cost_usd', '`0.12`'], ['num_turns', '`9`']] }] },
    ], end: { t: 'Qachon SDK, qachon oddiy API', d: 'Fayl va buyruqlar bilan ishlaydigan agent — SDK. Matn, chat, tasniflash — Messages API: soddaroq va arzonroq.' } },
    { id: 'perm', label: 'Ruxsat so‘rovi', steps: [
      { t: 'Ro‘yxatda bor — so‘ramaydi', d: '`allowedTools: ["Read", "Grep", "Bash(pnpm test *)"]`. Bular darhol bajariladi.', m: [{ f: 'c', t: 'q', k: 'm', l: 'Bash: pnpm test' }, { f: 'q', t: 't', k: 't', l: 'bajarildi' }] },
      { t: 'Qoida yo‘q — sizdan so‘raydi', d: '`canUseTool("Bash", { command: "git push" })`. Sizning funksiyangiz: Slack’da tugma ko‘rsatish ham, darhol rad etish ham mumkin.', m: [{ f: 'c', t: 'q', k: 'm', l: 'Bash: git push' }, { f: 'q', t: 'u', k: 'u', l: 'mumkinmi?' }, { f: 'u', t: 'q', k: 'no', l: 'deny: “faqat PR”' }] },
      { t: 'Agent boshqa yo‘l topdi', d: 'Rad etish sababi modelga qaytadi — u `gh pr create` ni tanlaydi. Shuning uchun `message` ga **nima qilish kerakligini** yozing.', m: [{ f: 'q', t: 'c', k: 'm', l: '“faqat PR”' }, { f: 'c', t: 'q', k: 'm', l: 'gh pr create' }], ask: { q: '`allowedTools: ["Read"]` yozdingiz. Agent `Bash` ni chaqira oladimi?', o: ['Yo‘q, faqat Read', 'Ha, urinib ko‘radi: bu ro‘yxat faqat **so‘ramay** o‘tadiganlar', 'Bash o‘chirilgan'], a: 1, w: 'Taqiqlash uchun — `disallowedTools` yoki `permissionMode: "dontAsk"`.' } },
    ], end: { t: 'Uch qulf', d: '`disallowedTools` — umuman yo‘q, `allowedTools` — so‘ramay, qolgani — `canUseTool`. Serverda ishlatsangiz, ustiga konteyner ham kerak.' } },
  ],
}
