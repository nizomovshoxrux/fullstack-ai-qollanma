// ikonadan panel turi: bir xil vazifali qurilmalar bir xil ko‘rinadi
const T = {
  web: 'browser panel tiles swatch', phone: 'phone chat mail mailS', srv: 'server cpu scales gauge bars curve', db: 'backup database table seats', term: 'terminal bug play hood radar', ai: 'bot sparkle',
  user: 'user eye', queue: 'queue list pipe stack layers layersS nested road steps', gate: 'shield wall finger bell lock key check toggle flag', net: 'globe cloud router search', proc: 'cog loop tool zap flask clock puzzle sliders branch tree',
}
const M = new Map(Object.entries(T).flatMap(([k, v]) => v.split(' ').map(i => [i, k])))
export const bodyOf = i => M.get(i) || 'doc'
