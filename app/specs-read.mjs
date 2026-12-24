// Tekshiruv skriptlari uchun: hamma tomning spetsifikatsiyalari bitta obyektda
import { readFileSync, readdirSync } from 'node:fs'

const DIR = new URL('./public/', import.meta.url)
export const readSpecs = () => Object.assign({}, ...readdirSync(DIR).filter(f => /^specs-t\d+\.json$/.test(f)).sort().map(f => JSON.parse(readFileSync(new URL(f, DIR), 'utf8'))))
