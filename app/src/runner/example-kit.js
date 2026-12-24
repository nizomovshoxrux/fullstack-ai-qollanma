/* Matndagi misollar muhiti: kod parchasida e’lon qilinmagan nomlar (user, title, notify…) uchun tayyor qiymatlar.
   Faqat “Sinab ko‘rish” oynasida ishlaydi; qaysi nomlar ishlatilgani konsol tepasida ko‘rsatiladi. */
;(function () {
  var D = window.__data || {}, need = D.names || [], asRef = D.refs || [], T = window.tasks, V = window.Vue
  var wait = function (ms, v) { return function () { return new Promise(function (r) { setTimeout(function () { r(v) }, ms) }) } }
  // chaqirilganini konsolda ko‘rsatadigan funksiya
  var act = function (name, ret) { return Object.defineProperty(function () { console.log.apply(console, ['▸ ' + name + '(…) chaqirildi'].concat(Array.prototype.slice.call(arguments))); return ret }, 'name', { value: name }) }
  var el = function (tag, html, attrs) {
    var e = document.createElement(tag)
    if (html) e.innerHTML = html
    for (var k in attrs || {}) e.setAttribute(k, attrs[k])
    document.getElementById('app').appendChild(e)
    return e
  }
  var byStatus = function (s) { return T.filter(function (t) { return t.status === s }) }
  // qiymat faqat kerak bo‘lganda yasaladi
  var C = {
    user: function () { return { id: 'u1', name: 'Ali Valiyev', email: 'ali@app.uz', role: 'owner', nickname: '', address: null, avatarUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="40" height="40"%3E%3Ccircle cx="20" cy="20" r="20" fill="%231d4ed8"/%3E%3C/svg%3E' } },
    task: function () { return structuredClone(T[1]) },
    t: function () { return structuredClone(T[1]) },
    newTask: function () { return { id: 't5', title: 'Hujjat', status: 'todo', priority: 2, estimate: 2, assigneeId: null, labels: [], version: 1 } },
    other: function () { return { id: 't6', title: 'Dizayn tizimi', status: 'todo', priority: 3, estimate: 4, assigneeId: 'u2', labels: ['ui'], version: 1 } },
    todo: function () { return byStatus('todo') },
    done: function () { return byStatus('done') },
    byId: function () { return new Map(T.map(function (t) { return [t.id, t] })) },
    project: function () { return { id: 'p1', name: 'Mobil ilova', ownerId: 'u1' } },
    projects: function () { return [{ id: 'p1', name: 'Mobil ilova' }, { id: 'p2', name: 'Veb sayt' }] },
    items: function () { return Array.from({ length: 25 }, function (_, i) { return i + 1 }) },
    names: function () { return ['Zarina', 'ali', 'Bobur'] },
    files: function () { return ['a.png', 'b.png', 'c.png', 'd.png'] },
    file: function () { return { name: 'hisobot.pdf', size: 120000, type: 'application/pdf' } },
    widgets: function () { return [{ load: wait(20, 'ob-havo: 12°') }, { load: function () { return Promise.reject(new Error('HTTP 500')) } }] },
    route: function () { return { params: { id: 't2', taskId: 't2', projectId: 'p1' }, query: { status: 'todo', tab: 'files' }, fullPath: '/tasks?status=todo', meta: {} } },
    props: function () { return { tasks: T, task: T[1], onSave: act('props.onSave') } },
    query: function () { return { limit: 0 } },
    settings: function () { return {} },
    cache: function () { return {} },
    userPrefs: function () { return { pageSize: 50 } },
    filters: function () { return { status: 'todo', q: '', page: 1 } },
    form: function () { return /form\.addEventListener|new FormData\(form\)/.test(D.code || '') ? el('form', '<input name="title" value="Hisobot"><button>Saqlash</button>') : { title: 'Hisobot', priority: 2, dirty: true } },
    e: function () { var li = el('li', '<span>API</span>', { 'data-task-id': 't2' }); return { target: li.firstChild, currentTarget: li, key: 'Enter', preventDefault: act('e.preventDefault') } },
    draft: function () { return { title: 'Hisobot', description: '', priority: 2 } },
    a: function () { return { x: 1, y: 1 } },
    b: function () { return { y: 2 } },
    obj: function () { return {} },
    map: function () { return new Map([['t1', 'Dizayn'], ['t2', 'API']]) },
    api: function () { var o = { token: 'abc', save: function () { console.log('api.save: token =', this && this.token) }, list: wait(20, T), listTasks: wait(20, T) }; return o },
    getUser: function () { return wait(30, { id: 'u1', name: 'Ali Valiyev' }) },
    getProjects: function () { return wait(40, ['Mobil ilova', 'Veb sayt']) },
    getStats: function () { return wait(25, { open: 3, done: 1 }) },
    loadTask: function () { return async function (id) { await sleep(20); return T.find(function (t) { return t.id === id }) || null } },
    uploadFile: function () { return async function (f) { await sleep(20); return f + ' yuklandi' } },
    formatDate: function () { return function (d) { return d ? new Intl.DateTimeFormat('uz', { day: 'numeric', month: 'long' }).format(new Date(d)) : '—' } },
    compute: function () { return function () { return 42 } },
    paginate: function () { return async function* () { yield 'a'; yield 'b' } },
    button: function () { return el('button', 'Tugma') },
    list: function () { return el('ul', '<li data-task-id="t1">Dizayn</li><li data-task-id="t2">API</li>') },
    el: function () { return el('li', 'API', { 'data-task-id': 't2', 'data-status': 'todo', class: 'karta' }) },
    input: function () { return el('input', '', { value: 'Hisobot' }) },
    cards: function () { return [el('p', 'Birinchi karta'), el('p', 'Ikkinchi karta')] },
    sentinel: function () { return el('div', '') },
    statusClass: function () { return { todo: 'bg-slate-100', in_progress: 'bg-amber-100', done: 'bg-green-100' } },
    groups: function () { return [{ id: 'g1', name: 'Bugun', tasks: T.slice(0, 2) }, { id: 'g2', name: 'Ertaga', tasks: T.slice(2) }] },
    countsByStatus: function () { return { todo: 2, in_progress: 1, done: 1 } },
    selectedIds: function () { return ['t1'] },
    page: 2, size: 10, total: 95, perPage: 20, count: 3, value: 140, totalPages: 4, estimate: 3, progress: 64,
    id: 't2', removedId: 't1', selectedId: 't2', projectId: 'p1', taskId: 't2', key: 'k1', fieldId: 'sarlavha',
    title: 'Login sahifasi', description: 'Qisqa izoh', q: 'login', label: 'Jarayonda', email: 'ali@app.uz', color: '#1d4ed8', userInput: '<b>salom</b>',
    raw: '{"id":1}', link: 'https://boshqa-sayt.uz/sahifa', payload: 'c2Fsb20=', cdnA: '/api/tasks', cdnB: '/api/users',
    isAdmin: true, isOpen: true, saving: false, saved: true, showStats: true, open: true, loading: false, error: null, notFound: false, editing: false, picked: false,
  }
  ;('showAdminPanel render notify save saveTask remove openTask openSearch closeModal close cancel add go move loadMore onScroll onResize onToggle toggle ' +
    'showConflict showNetworkError showToast report refresh refreshNotifications handle track cleanup send log').split(' ').forEach(function (n) { C[n] = function () { return act(n) } })


  /* ---------- backend misollari: app, req, res, repo ---------- */
  var src = D.code || '', M = window.__mods || {}, routes = []
  var problem = function (status, title) { return { type: 'about:blank', title: title, status: status } }
  if (window.express) {
    // app.get('/api/tasks/:id', …) yozilsa, kod tugagach shu manzilga o‘zimiz so‘rov yuboramiz
    C.app = function () {
      var app = window.express()
      app.use(window.express.json())
      ;['get', 'post', 'put', 'patch', 'delete'].forEach(function (m) { var real = app[m]; app[m] = function (path) { if (arguments.length > 1 && typeof path === 'string') routes.push([m, path]); return real.apply(app, arguments) } })
      return app
    }
    C.express = function () { return window.express }
    var pass = function (req, res, next) { next() }
    C.requireAuth = function () { return function requireAuth(req, res, next) { req.user = { id: 'u1', role: 'owner' }; next() } }
    ;['validate', 'requireRole', 'requestId', 'rateLimit'].forEach(function (n) { C[n] = function () { return function () { return pass } } })
    C.apiRateLimit = function () { return pass }
    C.createTaskHandler = function () { return function (req, res) { res.status(201).json({ id: 't9', ...req.body }) } }
    C.CreateTask = function () { return {} }
    C.HttpError = function () { return class HttpError extends Error { constructor(status, message, extras) { super(message); this.status = status; Object.assign(this, extras) } } }
    C.problem = function () { return problem }
    C.config = function () { return { corsOrigins: ['https://app.taskflow.uz'], port: 3000 } }
    C.logger = function () { return { info: act('logger.info'), warn: act('logger.warn'), error: act('logger.error') } }
    C.req = function () {
      var hs = { authorization: 'Bearer eyJhbGciOi…', 'idempotency-key': '5f1c', 'content-type': 'application/json' }
      return { method: 'GET', url: '/api/tasks?status=todo&status=done&limit=20', path: '/api/tasks', ip: '10.0.0.7', query: { status: ['todo', 'done'], limit: '20' }, params: { id: 't2' }, body: { title: 'Hisobot' }, headers: hs, get: function (h) { return hs[h.toLowerCase()] }, signal: new AbortController().signal, [Symbol.asyncIterator]: async function* () { yield Buffer.from('{"title":'); yield Buffer.from('"Hisobot"}') } }
    }
    // javobni yuborish o‘rniga nima ketganini ko‘rsatadi
    C.res = function () {
      var st = 200, hd = {}, fin = function (body) { console.log('← ' + st, Object.keys(hd).length ? hd : '', body === undefined ? '(tanasiz)' : body); st = 200; hd = {} }
      var res = { status: function (c) { st = c; return res }, set: function (k, v) { typeof k === 'object' ? Object.assign(hd, k) : (hd[k] = v); if (src.indexOf('.json(') < 0 && src.indexOf('.end(') < 0) console.log('header:', k + ': ' + v); return res }, type: function (t) { hd['Content-Type'] = t; return res }, location: function (u) { hd.Location = u; return res }, json: fin, send: fin, end: fin, sendStatus: function (c) { st = c; fin({ 404: 'Not Found', 204: undefined, 200: 'OK' }[c]) }, redirect: function (c, u) { st = u ? c : 302; hd.Location = u || c; fin() }, cookie: function (n, v, o) { console.log('Set-Cookie:', n + '=' + v, o || ''); return res }, clearCookie: function (n) { console.log('Set-Cookie:', n + '=; Max-Age=0'); return res } }
      return res
    }
    C.token = 'rt_8f2c'
    C.webhookSecret = 'whsec_1'; C.rawBody = '{"event":"paid"}'
    var P = (M['node:path'] || {})
    ;['join', 'resolve', 'basename', 'extname', 'dirname', 'relative'].forEach(function (n) { C[n] = function () { return P[n] } })
  }
  C.repo = function () {
    var one = async function (id) { return structuredClone(T.find(function (t) { return t.id === id }) || null) }
    return { find: one, findById: one, get: one, list: async function () { return structuredClone(T) }, create: async function (d) { return Object.assign({ id: 't9', status: 'todo', version: 1 }, d) }, update: async function (id, d) { return Object.assign(await one(id), d, { version: 2 }) } }
  }
  if (/\btasks\.(get|create|update)\(/.test(src)) { // servis: tasks.get(id)
    var repo = C.repo()
    ;['get', 'create', 'update'].forEach(function (k) { Object.defineProperty(T, k, { value: k === 'create' && !/await\s+tasks\.create/.test(src) ? function (d) { return Object.assign({ id: 't9', status: 'todo' }, d) } : repo[k] }) })
  }
  C.words = function () { return ['olma', 'nok', 'olma', 'uzum', 'nok', 'olma'] }
  C.rows = function () { return [{ id: 1, title: 'Ildiz', parentId: null }, { id: 2, title: 'Bola', parentId: 1 }, { id: 3, title: 'Nevara', parentId: 2 }] }
  C.orders = function () { return [{ id: 1, userId: 'u1', total: 85000 }, { id: 2, userId: 'u2', total: 15000 }, { id: 3, userId: 'u1', total: 120000 }] }
  C.toast = function () { return { show: act('toast.show'), hide: act('toast.hide') } }
  C.fayl = 'fayl mazmuni'
  C.imzo = '00'.repeat(32)
  C.notifications = function () { return { send: act('notifications.send') } }
  C.audit = function () { return { log: act('audit.log') } }
  if (window.llm) {
    C.client = function () { return new M['@anthropic-ai/sdk'].Anthropic({ apiKey: 'oquv' }) }
    C.anthropic = C.client
    C.Anthropic = function () { return M['@anthropic-ai/sdk'].Anthropic }
    C.messages = function () { return [{ role: 'user', content: 'Loyihani qanday arxivlayman?' }] }
    C.params = function () { return { model: 'claude-sonnet-5-6', max_tokens: 1024, messages: C.messages() } }
    C.ticket = function () { return { id: 't_1', userId: 'u1', subject: 'Kira olmayapman', body: 'Parolimni unutdim, tiklash xati kelmayapti' } }
    C.tools = function () { return [{ name: 'search_tasks', description: 'Vazifalarni sarlavha bo‘yicha qidiradi. Foydalanuvchi vazifalari haqida so‘raganda ishlat.', input_schema: { type: 'object', properties: { query: { type: 'string', description: 'Qidiriladigan so‘z' } }, required: ['query'], additionalProperties: false } }] }
    Object.assign(C, { model: 'claude-sonnet-5-6', system: 'Sen TaskFlow yordamchisisan. Qisqa va aniq javob ber.', text: 'Ertaga hisobotni topshirish kerak, shoshilinch', question: 'Loyihani qanday arxivlayman?', orgId: 'org1' })
    ;['SUPPORT_PROMPT', 'RULES', 'RAG_SYSTEM', 'TRIAGE_SYSTEM', 'HELP_CENTER_RULES_AND_DOCS'].forEach(function (n) { C[n] = 'Sen TaskFlow yordam markazining operatorisan. O‘zbek tilida, qisqa javob ber.' })
  }
  if (M.redis) C.redis = function () { var c = M.redis.createClient(); c.connect(); return c }
  window.__after = async function () {
    if (!routes.length || typeof window.request !== 'function' || /\brequest\(/.test(src)) return
    for (var i = 0; i < Math.min(routes.length, 4); i++) {
      var m = routes[i][0], url = routes[i][1].replace(/:id\b/g, 't2').replace(/:\w+/g, 'p1'), send = m !== 'get' && m !== 'delete' ? { title: 'Yangi vazifa', priority: 1 } : null
      var q = window.request(window.app)[m](url)
      if (/If-Match/.test(src) && m === 'patch') q = q.set('If-Match', '"v1"')
      var r = await (send ? q.send(send) : q)
      console.log(m.toUpperCase() + ' ' + url + (send ? ' ' + JSON.stringify(send) : '') + ' → ' + r.status, r.body && Object.keys(r.body).length ? r.body : r.text || '')
    }
  }

  var make = function (n) { return typeof C[n] === 'function' ? C[n]() : C[n] }
  var used = [], show = function (v) { var s = window.__show(v); return s.length > 90 ? s.replace(/\s+/g, ' ').slice(0, 88) + '…' : s }
  // Vue nomlari Nuxt’dagi kabi importsiz ishlaydi
  if (V) ['ref', 'reactive', 'computed', 'watch', 'watchEffect', 'nextTick', 'shallowRef', 'triggerRef', 'toRef', 'toRefs', 'toRaw', 'toValue', 'markRaw', 'readonly', 'isRef', 'unref', 'customRef', 'effectScope', 'onScopeDispose', 'onWatcherCleanup', 'onMounted', 'onUnmounted', 'onBeforeUnmount', 'onUpdated', 'useTemplateRef', 'useId', 'useSlots', 'useAttrs', 'provide', 'inject', 'defineAsyncComponent', 'defineComponent', 'h'].forEach(function (n) { if (V[n] && !(n in window)) window[n] = V[n] })
  var make1 = function (n) {
    var v = n === 'tasks' ? T : make(n)
    if (asRef.indexOf(n) < 0) return V && (n === 'filters' || n === 'form') ? V.reactive(v) : v
    return V ? V.ref(v) : { value: v }
  }
  need.forEach(function (n) {
    if (!(n in C) && !(n === 'tasks' && asRef.indexOf(n) >= 0)) return
    var v = make1(n)
    Object.defineProperty(window, n, { value: v, writable: true, configurable: true, enumerable: true })
    if (typeof v !== 'function') used.push([n, show(asRef.indexOf(n) >= 0 ? v.value : v)])
  })
  if (used.length) window.__post({ type: 'ctx', items: used })

  /* ---------- Vue shablon parchasi: <input v-model="title"> → sinash mumkin bo‘lgan komponent ---------- */
  window.__tplSetup = function () {
    var s = {}
    need.concat(['tasks']).forEach(function (n) {
      if (n in s || (!(n in C) && n !== 'tasks')) return
      var v = n === 'tasks' ? structuredClone(T) : make(n)
      s[n] = typeof v === 'function' ? v : V.ref(v)
    })
    // o‘zgaradigan oddiy qiymatlar shablon ostida jonli ko‘rinib turadi
    var keys = Object.keys(s).filter(function (n) { var v = s[n] && s[n].value; return n !== 'tasks' && typeof s[n] !== 'function' && (v === null || typeof v !== 'object' || (Array.isArray(v) && typeof v[0] !== 'object')) })
    if (keys.length) {
      var box = el('pre', '', { style: 'margin:14px 0 0;padding:8px 12px;border-radius:8px;border:1px dashed #8aa;font:12.5px/1.6 ui-monospace,monospace;white-space:pre-wrap' })
      document.body.appendChild(box)
      V.watchEffect(function () { box.textContent = 'holat: ' + keys.map(function (k) { return k + ' = ' + window.__show(s[k].value) }).join('\n       ') })
    }
    return s
  }
  // butun komponent misol qilib berilsa: props’ga tayyor qiymat, emit’lar konsolga chiqadi
  window.__tplProps = function (App) {
    var p = {}, em = App.emits || []
    ;(Array.isArray(App.props) ? App.props : Object.keys(App.props || {})).forEach(function (n) {
      if (n === 'tasks' || n === 'rows') p[n] = structuredClone(T)
      else if (n in C && typeof make(n) !== 'function') p[n] = make(n)
    })
    ;(Array.isArray(em) ? em : Object.keys(em)).forEach(function (n) { p['on' + n[0].toUpperCase() + n.slice(1)] = act("emit('" + n + "')") })
    return p
  }
  // parchada uchraydigan komponentlarning sodda ko‘rinishi
  if (V && D.tpl) {
    var h = V.h, link = { props: ['to'], setup: function (p, x) { return function () { return h('a', { href: typeof p.to === 'string' ? p.to : '#', onClick: function (e) { e.preventDefault(); console.log('o‘tish:', p.to) } }, x.slots.default && x.slots.default()) } } }
    window.__tplComps = {
      TaskCard: { props: ['task', 'compact', 'editable'], emits: ['toggle', 'status-change', 'close'], setup: function (p, x) { return function () { return h('p', { style: 'border:1px solid #8aa;border-radius:8px;padding:6px 10px;margin:6px 0' }, [h('b', p.task ? p.task.title : 'TaskCard'), p.compact === '' || p.compact ? ' (ixcham) ' : ' ', h('button', { onClick: function () { x.emit('toggle', p.task && p.task.id) } }, 'toggle')]) } } },
      DataTable: { props: ['rows', 'loading'], setup: function (p, x) { return function () { return h('table', [h('thead', x.slots.header && x.slots.header()), h('tbody', (p.rows || []).map(function (r, i) { return h('tr', { key: r.id }, x.slots.row ? x.slots.row({ item: r, index: i }) : [h('td', r.title)]) }))]) } } },
      UiCard: { setup: function (p, x) { return function () { return h('div', { style: 'border:1px solid #8aa;border-radius:8px;padding:10px;margin:6px 0' }, x.slots.default && x.slots.default()) } } },
      UiField: { inheritAttrs: false, props: ['modelValue'], emits: ['update:modelValue'], setup: function (p, x) { return function () { return h('label', [x.slots.default && x.slots.default(), ' ', h('input', Object.assign({}, x.attrs, { value: p.modelValue, onInput: function (e) { x.emit('update:modelValue', e.target.value) } }))]) } } },
      TaskTitleInput: { props: ['modelValue', 'priority'], emits: ['update:modelValue', 'update:priority', 'submit'], setup: function (p, x) { return function () { return h('span', [h('input', { value: p.modelValue, onInput: function (e) { x.emit('update:modelValue', e.target.value) } }), h('select', { value: p.priority, onChange: function (e) { x.emit('update:priority', Number(e.target.value)) } }, [1, 2, 3].map(function (n) { return h('option', { value: n }, n) })), h('button', { onClick: function () { x.emit('submit') } }, 'submit')]) } } },
      RouterLink: link, NuxtLink: link,
      ClientOnly: { setup: function (p, x) { return function () { return x.slots.default && x.slots.default() } } },
    }
  }
})()
