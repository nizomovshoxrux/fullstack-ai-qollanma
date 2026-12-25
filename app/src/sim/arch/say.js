// Kadrni odam tiliga o‘giradi: qaysi qism, nima sababdan to‘ldi. Laboratoriya va dizayn mashqlari shundan foydalanadi
export const ms = v => (v === null || v === undefined ? '—' : v >= 10000 ? Math.round(v / 1000) + ' s' : v >= 1000 ? (v / 1000).toFixed(1).replace('.', ',') + ' s' : Math.round(v) + ' ms')
export const pct = v => (v * 100).toFixed(v > 0 && v < .1 ? 1 : 0).replace('.', ',') + ' %'
export const N = v => Math.round(v).toString().replace(/\B(?=(\d{3})+$)/g, ' ')
export function say(x, D) {
  if (!x) return { c: '', t: '' }
  const C = D.C, w = Object.entries(x.why).sort((a, b) => b[1] - a[1])[0]
  if (w && w[1] > x.rps * .01) {
    const i = w[0].lastIndexOf(':'), n = C[w[0].slice(0, i)], u = Math.max(x.util[n.name], x.offer[n.name] || 0), k0 = w[0].slice(i + 1), k = k0 === 'inflight' && u > .9 ? 'cpu' : k0, L = `**${n.label}**`
    // so‘rovlar osilib qolgan bo‘lsa, asl sabab ko‘pincha pastdagi to‘lgan qism
    const low = k0 === 'inflight' && Object.values(D.links).filter(l => l[0] === n.name && x.util[l[1]] >= .95).map(l => C[l[1]])[0]
    if (low) return { c: 'bad', t: `**${low.label}** to‘ldi (${Math.round(x.util[low.name] * 100)} %): javobi sekinlashdi va ${L} ichida **${N(x.inflight[n.name])}** ta so‘rov javob kutib qoldi. Yangilariga joy yo‘q.` }
    const T = {
      cpu: `${L} to‘lib-toshdi: ${u >= 1.05 ? `kuchidan **${u.toFixed(1).replace('.', ',')} barobar** ko‘p ish tushyapti` : 'bo‘sh joy qolmadi'}. Sig‘magani rad etiladi, qolgani navbatda kutadi.`,
      inflight: `${L} protsessori bo‘sh (${Math.round(u * 100)} %), lekin **${N(x.inflight[n.name])}** ta so‘rov javob kutib turibdi: bitta sekin xizmat hamma joyni band qildi.`,
      conn: `Bazaga **${N(x.conn[n.name] || 0)}** ta ulanish ochilmoqchi, u esa ko‘pi bilan ${N(n.maxConn)} tasini qabul qiladi. Baza bo‘sh, lekin ulanish yetmayapti.`,
      down: n.type === 'db' ? `${L} ishlamayapti.${n.standby ? ' Zaxira nusxa ishga tushmoqda — odatda 20–30 soniya.' : ' Zaxira nusxa yo‘q: qo‘lda tiklanguncha tizim to‘xtaydi.'}` : `${L} javob bermayapti: unga bog‘liq so‘rovlar xato bilan tugayapti.`,
      external: `${L} belgilangan vaqtda javob bermayapti: so‘rovlar bekor qilinyapti.`, limit: `${L} ruxsat etilgan so‘rovlar soni tugadi: ortig‘i rad etilyapti.`,
    }
    return { c: 'bad', t: T[k] || '' }
  }
  const q = Object.keys(x.backlog).find(n => x.backlog[n] > 5)
  if (q) return { c: 'warn', t: `Navbatda **${N(x.backlog[q])}** ta ish yig‘ildi: fon dasturlari ulgurmayapti (${Math.round(x.util[q] * 100)} %).` }
  const hot = Object.keys(x.util).filter(n => C[n] && ['service', 'db', 'worker'].includes(C[n].type)).sort((a, b) => x.util[b] - x.util[a])[0], u = x.util[hot]
  if (!hot) return { c: 'warn', t: 'So‘rovni bajaradigan qism yo‘q: servis va baza qo‘shing.' }
  if (u > .8) return { c: 'warn', t: `**${C[hot].label}** ${Math.round(u * 100)} % band. Hozircha ishlayapti, lekin bo‘sh joy yo‘q: odam ozgina ko‘paysa, to‘lib qoladi.` }
  if (x.degraded > .005) return { c: 'warn', t: `So‘rovlarning ${pct(x.degraded)} i **zaxira javob** oldi: bitta qism ishlamayapti, sayt esa ishlayapti.` }
  return { c: 'fine', t: `Eng band qism — **${C[hot].label}**, ${Math.round(u * 100)} %. Shu holatda soniyasiga taxminan **${N(Math.round(x.rps / Math.max(u, .01) * .85 / 10) * 10)}** so‘rovgacha ulguradi.` }
}
