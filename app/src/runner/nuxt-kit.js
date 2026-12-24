/* Nuxt’ning o‘quv modeli: SSR → payload → hydration, useFetch/useState/useCookie va server/api handler’lari.
   Haqiqiy Nuxt emas: faqat mashqlarga kerakli xatti-harakat, lekin qoidalari o‘sha. */
;(function () {
  var V = window.Vue, realDate = window.Date, app = null, log = [], routes = {}
  var clone = function (v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)) }
  var wait = function (ms) { return new Promise(function (r) { window.__realST(r, ms) }) }
  var need = function (n) { if (!app) throw new Error('[nuxt] ' + n + '() faqat setup yoki so‘rov ichida ishlaydi'); return app }
  function newApp(side, o) { return { side: side, payload: o.payload || { data: {}, state: {} }, cookies: o.cookies || {}, state: {}, cookieRefs: {}, mounted: [], hydrating: side === 'client' && !!o.payload } }

  /* ---------- so‘rovlar ---------- */
  // api({ 'GET /api/tasks': qiymat | (so‘rov) => qiymat })
  window.api = function (r) { routes = r; log.length = 0 }
  window.requests = log
  window.$fetch = async function (url, opts) {
    opts = opts || {}
    var method = (opts.method || 'GET').toUpperCase(), side = app ? app.side : 'client', at = performance.now()
    var rec = { side: side, method: method, url: String(url), body: clone(opts.body), t0: at }
    log.push(rec)
    var path = String(url).split('?')[0], key = Object.keys(routes).find(function (k) {
      var p = k.split(' ')
      return p[0] === method && new RegExp('^' + p[1].replace(/:[a-z]\w*/gi, '([^/]+)') + '$').test(path)
    })
    await wait(opts.delay || 25)
    rec.ms = Math.round(performance.now() - at)
    if (!key) throw fetchError(404, 'Topilmadi: ' + method + ' ' + path)
    var v = routes[key]
    if (typeof v === 'function') v = await v({ url: String(url), body: opts.body, query: Object.fromEntries(new URLSearchParams(String(url).split('?')[1] || '')), params: (new RegExp('^' + key.split(' ')[1].replace(/:[a-z]\w*/gi, '([^/]+)') + '$').exec(path) || []).slice(1) })
    return clone(v)
  }
  function fetchError(code, msg) { return Object.assign(new Error(msg), { statusCode: code, name: 'FetchError' }) }
  window.fetchError = fetchError

  /* ---------- composable’lar ---------- */
  window.useState = function (key, init) {
    var a = need('useState')
    if (!a.state[key]) a.state[key] = V.ref(a.hydrating && key in a.payload.state ? clone(a.payload.state[key]) : init ? init() : undefined)
    return a.state[key]
  }
  window.useCookie = function (name, opts) {
    var a = need('useCookie')
    opts = opts || {}
    if (!a.cookieRefs[name]) {
      var raw = a.cookies[name], r = V.ref(raw !== undefined ? raw : opts.default ? opts.default() : undefined)
      V.watch(r, function (v) { a.cookies[name] = v }, { flush: 'sync' })
      a.cookieRefs[name] = r
    }
    return a.cookieRefs[name]
  }
  window.useAsyncData = function (key, fn, opts) {
    if (typeof key === 'function' && typeof fn !== 'function') throw new Error('[nuxt] useAsyncData(kalit, funksiya): kalit berilmagan')
    var a = need('useAsyncData'), K = function () { return typeof key === 'function' ? key() : V.unref(key) }
    opts = opts || {}
    var shape = function (v) {
      if (opts.transform) v = opts.transform(v)
      if (opts.pick) v = Object.fromEntries(opts.pick.map(function (k) { return [k, v[k]] }))
      return v
    }
    var data = V.ref(opts.default ? opts.default() : null), error = V.ref(null), status = V.ref('idle')
    var run = async function () {
      var k = K(), mine = (run.n = (run.n || 0) + 1)
      status.value = 'pending'
      try {
        var prev = app
        app = a
        var p = fn()
        if (!a.long) app = prev
        var v = shape(await p)
        if (mine !== run.n) return
        data.value = v
        error.value = null
        status.value = 'success'
        if (a.side === 'server' && opts.serialize !== false) a.payload.data[k] = clone(v)
      } catch (e) { if (mine === run.n) { error.value = e; status.value = 'error' } }
    }
    var out = { data: data, error: error, status: status, pending: V.computed(function () { return status.value === 'pending' }), refresh: run, execute: run }
    var first
    if (a.hydrating && K() in a.payload.data) { data.value = clone(a.payload.data[K()]); status.value = 'success'; first = Promise.resolve() }
    else if (opts.server === false && a.side === 'server') first = Promise.resolve()
    else if (opts.immediate === false) first = Promise.resolve()
    else first = run()
    if (a.side === 'client') V.watch([K].concat(opts.watch || []), function () { run() }, { flush: 'sync' })
    var p2 = first.then(function () { return out })
    return Object.assign(p2, out)
  }
  window.useFetch = function (url, opts) {
    opts = opts || {}
    var U = function () { var u = typeof url === 'function' ? url() : V.unref(url), q = opts.query && V.unref(opts.query); return q ? u + '?' + new URLSearchParams(Object.fromEntries(Object.entries(q).map(function (e) { return [e[0], V.unref(e[1])] }))) : u }
    return window.useAsyncData(opts.key || U, function () { return window.$fetch(U(), { method: opts.method, body: opts.body }) }, opts)
  }
  window.onMounted = function (fn) { need('onMounted').mounted.push(fn) }
  window.useNuxtApp = function () { return need('useNuxtApp') }
  window.defineNuxtConfig = function (c) { return c }

  /* ---------- serverda va brauzerda ishga tushirish ---------- */
  var store = {}
  var fakeStorage = { getItem: function (k) { return k in store ? store[k] : null }, setItem: function (k, v) { store[k] = String(v) }, removeItem: function (k) { delete store[k] }, clear: function () { store = {} } }
  try { Object.defineProperty(window, 'localStorage', { configurable: true, get: function () { if (app && app.side === 'server') throw new ReferenceError('localStorage is not defined (serverda u yo‘q)'); return fakeStorage } }) } catch (e) { /* bo‘lmasa — brauzerniki */ }

  // server va brauzer soati hamda vaqt zonasi har xil: hydration farqi shundan chiqadi
  var zone = null, shift = 0
  class SimDate extends realDate { constructor() { if (arguments.length) super(...arguments); else super(realDate.now() + shift) } static now() { return realDate.now() + shift } }
  ;['toLocaleTimeString', 'toLocaleDateString', 'toLocaleString'].forEach(function (m) {
    var orig = realDate.prototype[m]
    realDate.prototype[m] = function (l, o) { return orig.call(this, l, zone ? Object.assign({ timeZone: zone }, o) : o) }
  })
  function clock(side) { if (!side) { window.Date = realDate; zone = null; shift = 0 } else { window.Date = SimDate; zone = side === 'server' ? 'UTC' : 'Asia/Tashkent'; shift = side === 'server' ? 0 : 1700 } }

  var show = function (s) { return typeof s === 'string' ? s : typeof s === 'function' ? s() : JSON.stringify(Object.fromEntries(Object.entries(s || {}).filter(function (e) { return typeof e[1] !== 'function' }).map(function (e) { return [e[0], V.unref(e[1])] }))) }
  async function phase(a, setup) {
    app = a
    a.long = true
    clock(a.side)
    try { var s = await setup(); return { s: s, html: show(s) } } finally { a.long = false; app = null; clock(null) }
  }
  /** Sahifaga kirish: avval server HTML va payload tayyorlaydi, keyin brauzer hydration qiladi */
  window.visit = async function (setup, o) {
    o = o || {}
    var jar = o.cookies || {}, from = log.length
    var server = newApp('server', { cookies: Object.assign({}, jar) }), S = await phase(server, setup)
    for (var k in server.state) server.payload.state[k] = clone(server.state[k].value)
    var payload = clone(server.payload)
    var client = newApp('client', { cookies: jar, payload: payload }), C = await phase(client, setup)
    var first = C.html
    app = client; clock('client')
    try { for (var i = 0; i < client.mounted.length; i++) await client.mounted[i]() } finally { app = null }
    await V.nextTick()
    var after = show(C.s)
    clock(null)
    return { html: S.html, clientHtml: first, finalHtml: after, mismatch: S.html !== first, payload: payload, payloadKB: JSON.stringify(payload).length / 1024, requests: log.slice(from), state: C.s }
  }
  /** Bitta server jarayoniga kelgan alohida so‘rov: faqat o‘z konteksti (useState) bilan */
  window.inRequest = function (fn) {
    var prev = app
    app = newApp('server', {})
    try { return fn() } finally { app = prev }
  }

  /* ---------- server/api (h3) ---------- */
  window.defineEventHandler = function (fn) { return fn }
  window.createError = function (o) { if (typeof o === 'string') o = { statusMessage: o }; return Object.assign(new Error(o.statusMessage || o.message || 'Xato'), { statusCode: o.statusCode || o.status || 500, statusMessage: o.statusMessage, data: o.data, h3: true }) }
  window.getRouterParam = function (e, n) { return e.params[n] }
  window.getRouterParams = function (e) { return e.params }
  window.getQuery = function (e) { return e.query }
  window.getHeader = function (e, n) { return e.headers[n.toLowerCase()] }
  window.readBody = async function (e) { return clone(e.body) }
  var valid = function (v, fn) { try { var r = fn(v); if (r && r.success === false) throw r.error; return r && r.success ? r.data : r === true ? v : r } catch (x) { throw window.createError({ statusCode: 400, statusMessage: 'Validatsiya xatosi', data: x && x.issues }) } }
  window.getValidatedRouterParams = async function (e, fn) { return valid(e.params, fn) }
  window.getValidatedQuery = async function (e, fn) { return valid(e.query, fn) }
  window.readValidatedBody = async function (e, fn) { return valid(clone(e.body), fn) }
  window.setResponseStatus = function (e, c) { e.status = c }
  window.setHeader = window.setResponseHeader = function (e, k, v) { e.out[k.toLowerCase()] = v }
  window.requireUserSession = async function (e) { if (!e.user) throw window.createError({ statusCode: 401, statusMessage: 'Tizimga kiring' }); return { user: e.user } }
  window.callApi = async function (handler, o) {
    o = o || {}
    var e = { params: o.params || {}, query: o.query || {}, body: o.body, user: o.user || null, headers: o.headers || {}, status: 200, out: {} }
    try {
      var b = await handler(e)
      return { status: e.status === 200 && b === null ? 204 : e.status, body: clone(b), headers: e.out }
    } catch (x) {
      if (!x || !x.h3) return { status: 500, body: { message: 'Server Error' }, error: x, headers: e.out }
      return { status: x.statusCode, body: { message: x.statusMessage, data: clone(x.data) }, headers: e.out }
    }
  }
})()
