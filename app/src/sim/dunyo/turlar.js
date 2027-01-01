/* Ikonka → qurilma. 3D kutubxonasiz: kartochkalar va 2D ko‘rinish ham shu ro‘yxatdan foydalanadi. */
const T = { laptop: 'browser panel tiles swatch pencil', 'laptop:code': 'code braces type', 'laptop:term': 'terminal play', 'laptop:evil': 'bug hood', telefon: 'phone chat', odam: 'user eye', server: 'server', hdd: 'database table backup venn', ai: 'bot sparkle cpu', xotira: 'zap bits', darvoza: 'shield check scales toggle flag wall finger', qulf: 'key lock', javon: 'cloud', globus: 'globe maze', router: 'router net', konveyer: 'queue pipe road', konteyner: 'box bucket nested puzzle layersS', hujjat: 'file book mail mailS folder tree branch list steps layers stack seats bell', protsessor: 'cog loop tool sliders clock flask bars curve gauge search radar' }
const MAP = new Map(Object.entries(T).flatMap(([k, v]) => v.split(' ').map(i => [i, k])))
/** ikonka qaysi qurilma va uning qaysi ko‘rinishi ekanini aytadi */
export const turi = i => { const [k, v] = (MAP.get(i) || 'hujjat').split(':'); return { k, v } }
/** qurilmaning shaffof fondagi kichik rasmi */
export const rasm = i => './qurilma/' + turi(i).k + '_t.webp'
