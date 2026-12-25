// Tom va bob sarlavhalaridagi 3D buyumlar. Bobda — o‘sha bobning birinchi simulyatsiyasi rasmchasi.
import { THUMB } from '../sim/thumbs.js'
import { simsOf } from '../sim/registry.js'
export const VOL3 = {
  0: ['terminal', 'branch', 'globe'], 1: ['browser', 'puzzle', 'swatch'], 2: ['server', 'shield', 'key'], 3: ['database', 'bucket', 'cloud'],
  4: ['sparkle', 'bot', 'book'], 5: ['bot', 'terminal', 'file'], 6: ['layers', 'router', 'server'],
}
export function chapterSpec(vol, num, short = '') {
  const s = simsOf(vol, num).find(x => THUMB[x.id])
  if (s && !/^(Kirish|Yangilik|Ilova)/.test(short)) return THUMB[s.id]
  return /^Yangilik/.test(short) ? ['sparkle', 'clock'] : /^Ilova/.test(short) ? ['book', 'list', 'check'] : /^Kirish/.test(short) ? ['book', VOL3[vol][0]] : VOL3[vol]
}
