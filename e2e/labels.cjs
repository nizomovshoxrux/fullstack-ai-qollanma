// 3D sahnalardagi yorliqlar tekshiruvi: har simulyatsiyaning har qadamida yozuvlar ustma-ust tushmaganini,
// sahnadan chiqib ketmaganini va o‘z buyumidan uzoqlashib qolmaganini o‘lchaydi.
//   BASE_URL=http://localhost:8080 node e2e/labels.cjs                    — hamma sahna, telefon o‘lchamida
//   BASE_URL=… W=1280 THEME=dark node e2e/labels.cjs rejimlar vaqt        — tanlanganlari, kompyuter o‘lchamida
//   MOTION=1 — animatsiya bilan (oqim ssenariylari “kam harakat” rejimida yassi ko‘rinadi, 3D holati shu bilan tekshiriladi)
const { chromium } = require('playwright')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')

const URL = process.env.BASE_URL || 'http://localhost:8080', W = +(process.env.W || 390), WAIT = +(process.env.WAIT || (process.env.MOTION ? 900 : 700))
const registry = readFileSync(join(__dirname, '../app/src/sim/registry.js'), 'utf8')
const ids = process.argv.length > 2 ? process.argv.slice(2) : [...registry.matchAll(/\{ id: '([\w-]+)', kind:/g)].map(m => m[1])

/** Sahifa ichida ishlaydi: ko‘rinib turgan yorliqlarning to‘rtburchaklarini juft-juft solishtiradi. */
function measure() {
  const found = []
  for (const host of document.querySelectorAll('.sim .s3')) {
    const H = host.getBoundingClientRect(), labels = []
    for (const el of host.querySelectorAll('.b3-l, .s3-l')) {
      const parts = [...el.querySelectorAll(':scope > b, :scope > small, :scope > span, :scope > button > b')].filter(x => x.offsetWidth)
      if (!parts.length || +getComputedStyle(el).opacity < 0.3) continue
      const r = parts.map(p => p.getBoundingClientRect()), name = el.textContent.trim().slice(0, 26)
      labels.push({ name, x0: Math.min(...r.map(q => q.left)) - H.left, x1: Math.max(...r.map(q => q.right)) - H.left, y0: Math.min(...r.map(q => q.top)) - H.top, y1: Math.max(...r.map(q => q.bottom)) - H.top })
      if (Math.abs(el.dy || 0) > 60) found.push(`uzoqda (${Math.round(el.dy)}px) «${name}»`)
    }
    labels.forEach((a, i) => {
      if (a.x0 < -6 || a.x1 > H.width + 6 || a.y0 < -6 || a.y1 > H.height + 6) found.push(`sahnadan chiqqan «${a.name}»`)
      for (const b of labels.slice(i + 1)) {
        const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0)
        if (w <= 2 || h <= 3) continue
        const share = (w * h) / Math.min((a.x1 - a.x0) * (a.y1 - a.y0), (b.x1 - b.x0) * (b.y1 - b.y0))
        if (share > 0.35) found.push(`${Math.round(share * 100)} % ustma-ust: «${a.name}» va «${b.name}»`)
      }
    })
  }
  return found
}

async function main() {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  const context = await browser.newContext({ viewport: { width: W, height: 1200 }, colorScheme: process.env.THEME || 'light', reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce' })
  const page = await context.newPage(); page.setDefaultTimeout(40000)
  let states = 0, bad = 0
  for (const id of ids) {
    await page.goto('about:blank'); await page.goto(`${URL}/#lab-${id}`, { waitUntil: 'commit' })
    await page.waitForSelector('.sim:not(.sim-ph)', { timeout: 60000 }); await page.waitForTimeout(500)
    if (!(await page.locator('.sim .s3').count())) continue // 3D sahnasi yo‘q
    await page.waitForSelector('.sim .s3.on', { timeout: 60000 }); await page.waitForTimeout(1100)
    const out = [], look = async name => { states++; const r = await page.evaluate(measure); if (r.length) out.push(`${name}: ${r.slice(0, 5).join(' ; ')}`) }
    await look('boshlanishi')
    const variants = Math.max(1, await page.locator('.sim-vars button').count())
    for (let v = 0; v < variants; v++) {
      if (v) { await page.locator('.sim-vars button').nth(v).click(); await page.waitForTimeout(500) }
      const steps = page.locator('.sim-steps li button')
      for (let i = 0; i < (await steps.count()); i++) { await steps.nth(i).click({ force: true }); await page.waitForTimeout(WAIT); await look(`${v + 1}-ssenariy, ${i + 1}-qadam`) }
    }
    if (out.length) { bad++; console.log(`✗ ${id}\n    ${out.join('\n    ')}`) }
  }
  await browser.close()
  console.log(`${ids.length} simulyatsiya, ${states} holat (${W}px): ${bad ? bad + ' tasida muammo bor' : 'hammasi joyida'}`)
  process.exit(bad ? 1 : 0)
}
main()
