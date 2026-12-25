// Laboratoriya xaritasi: har tugun — bir mavzu. `ids` — shu mavzudagi simulyatsiyalar, `vol` — butun tom.
export const TOPICS = [
  { id: 'browser', label: 'Brauzer va UI', icon: 'browser', c: 'blue', x: 9, y: 20, mx: 24, my: 10, vol: [1], ids: ['semantika', 'kaskad', 'quti', 'flexbox', 'grid', 'html-element', 'sahifa-qismlari', 'flex-oqlar', 'pozitsiya'] },
  { id: 'term', label: 'Terminal va DevOps', icon: 'terminal', c: 'green', x: 9, y: 86, mx: 76, my: 12, ids: ['terminal-asos', 'terminal-matn', 'terminal-jarayon', 'git-asos', 'git-branch', 'git-qaytarish', 'git-jamoa', 'docker-qatlam', 'cicd', 'deploy', 'nginx-proxy', 'agent-ci', 'sharshara', 'buyruq-qismlari', 'oqimlar', 'git-joylar', 'git-obyektlar', 'bind-manzil', 'chmod', 'git-birlashtirish', 'github-flow', 'test-quvur'] },
  { id: 'net', label: 'Tarmoq', icon: 'globe', c: 'cyan', x: 30, y: 52, mx: 22, my: 36, ids: ['cidr', 'tcp', 'tls', 'http-versiya', 'url-sahifa', 'dns', 'cors', 'nginx-proxy', 'load-balancer', 'realtime', 'stream', 'retry', 'tarmoq-qatlam', 'nat', 'bind-manzil', 'http-kesh'] },
  { id: 'sec', label: 'Xavfsizlik', icon: 'shield', c: 'coral', x: 50, y: 14, mx: 78, my: 38, ids: ['xesh', 'tls', 'cors', 'xss', 'csrf', 'jwt-refresh', 'passkey', 'authz', 'rate-limit', 'webhook', 'prompt-injection', 'ruxsatlar', 'tenant', 'kripto-tanlov', 'chmod', 'holat-aralash', 'bff', 'hujum-yuzasi', 'paket-qurti'] },
  { id: 'api', label: 'API va server', icon: 'server', c: 'teal', x: 51, y: 84, mx: 50, my: 60, vol: [2], ids: ['arxitektura', 'hisob', 'import-qoida', 'c4'] },
  { id: 'cache', label: 'Kesh', icon: 'zap', c: 'amber', x: 71, y: 46, mx: 80, my: 64, ids: ['kesh', 'kesh-hajmi', 'konsistent-xesh', 'prompt-kesh', 'docker-qatlam', 'url-sahifa', 'http-kesh'] },
  { id: 'db', label: 'Ma’lumotlar bazasi', icon: 'database', c: 'amber', x: 91, y: 14, mx: 20, my: 66, ids: ['sql-tartib', 'join', 'normalizatsiya', 'window', 'indeks', 'izolyatsiya', 'n1', 'kesh', 'replikatsiya', 'kvorum', 'tenant', 'chipta', 'test-baza', 'konsistent-xesh', 'fayl-yuklash'] },
  { id: 'queue', label: 'Navbat, hodisalar', icon: 'queue', c: 'coral', x: 74, y: 92, mx: 24, my: 92, ids: ['outbox', 'navbat', 'saga', 'webhook', 'retry', 'idempotentlik', 'chat-seq', 'chipta', 'realtime', 'mavjudlik'] },
  { id: 'ai', label: 'AI va agentlar', icon: 'bot', c: 'violet', x: 94, y: 74, mx: 76, my: 92, vol: [4, 5], ids: ['ai-xarajat'] },
]
export const ROADS = [['browser', 'net'], ['net', 'sec'], ['net', 'api'], ['sec', 'api'], ['api', 'cache'], ['api', 'db'], ['api', 'queue'], ['queue', 'ai'], ['ai', 'db'], ['term', 'api'], ['api', 'net'], ['net', 'browser']]
export const inTopic = (t, s) => t.ids.includes(s.id) || (t.vol || []).includes(s.vol)
