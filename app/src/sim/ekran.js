// Ekran haqida ikki savol. Alohida fayl: ssenariylar (scenes/) ham ishlatadi, sim-check.mjs esa ularni paketlarsiz (Vue’siz) ochadi.
const q = s => typeof matchMedia === 'function' && matchMedia(s).matches
export const reduced = () => q('(prefers-reduced-motion: reduce)')
/** Telefon ekrani: 3D sahnalar shunga qarab boshqacha joylashadi. */
export const isNarrow = () => q('(max-width: 620px)')
