/* Ikonka → qurilma. 3D kutubxonasiz: kartochkalar va 2D ko‘rinish ham shu ro‘yxatdan foydalanadi. */
const T = { laptop: 'browser panel tiles swatch pencil', 'laptop:code': 'code braces type', 'laptop:term': 'terminal play', 'laptop:evil': 'bug hood', telefon: 'phone chat', odam: 'user eye', server: 'server', hdd: 'database table backup venn', ai: 'bot sparkle cpu', xotira: 'zap bits', darvoza: 'shield check scales toggle flag wall finger', qulf: 'key lock', javon: 'cloud', globus: 'globe maze', router: 'router net', konveyer: 'queue pipe road', konteyner: 'box bucket nested puzzle layersS', hujjat: 'file book mail mailS folder tree branch list steps layers stack seats bell', protsessor: 'cog loop tool sliders clock flask bars curve gauge search radar' }
const MAP = new Map(Object.entries(T).flatMap(([k, v]) => v.split(' ').map(i => [i, k])))
/** ikonka qaysi qurilma va uning qaysi ko‘rinishi ekanini aytadi */
export const turi = i => { const [k, v] = (MAP.get(i) || 'hujjat').split(':'); return { k, v } }
/** qurilmaning shaffof fondagi kichik rasmi */
export const rasm = i => './qurilma/' + turi(i).k + '_t.webp'
/** 2D kartasi uchun rasm: noutbuk ekrani (kod, terminal), hujumchi tomoni esa qizil ko‘rinishda */
export const surat = (i, c) => { const { k, v } = turi(i), e = v === 'evil' || (c === 'coral' && (k === 'laptop' || k === 'ai' || k === 'hujjat')) ? 'evil' : v; return './qurilma/' + k + (e ? '-' + e : '') + '_t.webp' }
/** uzun nomlar bo‘g‘inidan sinsin: TasksController → Tasks|Controller, org_id → org_|id */
export const bosh = s => String(s ?? '').replace(/([a-z0-9])([A-Z])/g, '$1\u200b$2').replace(/([_./])(?=\w)/g, '$1\u200b')
/** suratning bo‘yi/eni va sim kiradigan balandligi (tepadan ulush): shu joyda qurilma korpusi bor, sim uning orqasiga kirib ketadi */
const SIM = { telefon: [1.537, .86], odam: [.809, .83], qulf: [1.302, .80], javon: [1.526, .88], globus: [1.208, .88], protsessor: [.968, .80], laptop: [.974, .78], darvoza: [.848, .77], hujjat: [1.083, .85], router: [.826, .79], konveyer: [.522, .70], konteyner: [.772, .75], ai: [.524, .68], hdd: [.672, .74], server: [.713, .69], xotira: [.657, .72], quti: [.984, .80] }
export const simJoyi = i => SIM[turi(i).k] || SIM.hujjat
