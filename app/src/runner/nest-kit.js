/* NestJS’ning o‘quv modeli: dekoratorlar, modullar va DI, so‘rov zanjiri (guard → interceptor → pipe → handler → filter),
   hayot sikli hook’lari, dinamik modullar, test moduli, RxJS’ning kerakli qismi va OpenAPI’ning asosi.
   Haqiqiy Nest emas, lekin qoidalari va xato matnlari o‘sha: so‘rovlar tarmoqsiz, call(app, 'GET /tasks') bilan yuboriladi. */
;(function () {
  /* ---------- Reflect metadata ---------- */
  var store = new WeakMap()
  function slot(t, p, make) {
    var m = store.get(t), k = p === undefined ? '' : p
    if (!m) { if (!make) return; store.set(t, (m = new Map())) }
    if (!m.has(k)) { if (!make) return; m.set(k, new Map()) }
    return m.get(k)
  }
  var def = (Reflect.defineMetadata = function (k, v, t, p) { slot(t, p, true).set(k, v) })
  var own = (Reflect.getOwnMetadata = function (k, t, p) { var s = slot(t, p); return s && s.get(k) })
  var get = (Reflect.getMetadata = function (k, t, p) { for (var x = t; x; x = Object.getPrototypeOf(x)) { var v = own(k, x, p); if (v !== undefined) return v } })
  Reflect.metadata = function (k, v) { return function (t, p) { def(k, v, t, p) } }

  /* ---------- xatolar ---------- */
  class HttpException extends Error {
    constructor(response, status) { super(typeof response === 'string' ? response : (response && [].concat(response.message).join('; ')) || 'Http Exception'); this.name = this.constructor.name; this.response = response; this.status = status }
    getStatus() { return this.status }
    getResponse() { return this.response }
  }
  var common = { HttpException: HttpException }
  Object.entries({ BadRequest: [400, 'Bad Request'], Unauthorized: [401, 'Unauthorized'], Forbidden: [403, 'Forbidden'], NotFound: [404, 'Not Found'], RequestTimeout: [408, 'Request Timeout'], Conflict: [409, 'Conflict'], UnprocessableEntity: [422, 'Unprocessable Entity'], InternalServerError: [500, 'Internal Server Error'], ServiceUnavailable: [503, 'Service Unavailable'] }).forEach(function (e) {
    var name = e[0] + 'Exception'
    common[name] = { [name]: class extends HttpException { constructor(m) { super(m && typeof m === 'object' && !Array.isArray(m) ? m : m === undefined ? { message: e[1][1], statusCode: e[1][0] } : { message: m, error: e[1][1], statusCode: e[1][0] }, e[1][0]) } } }[name]
  })
  common.HttpStatus = { OK: 200, CREATED: 201, ACCEPTED: 202, NO_CONTENT: 204, BAD_REQUEST: 400, UNAUTHORIZED: 401, FORBIDDEN: 403, NOT_FOUND: 404, CONFLICT: 409 }

  /* ---------- dekoratorlar ---------- */
  var on = function (t, d) { return d ? d.value : t } // metodda — funksiyaning o‘zi, klassda — klass
  var set = (common.SetMetadata = function (k, v) { var f = function (t, p, d) { def(k, v, on(t, d)) }; f.KEY = k; return f })
  common.Module = function (m) { return function (t) { def('module', m, t) } }
  common.Global = function () { return function (t) { def('global', true, t) } }
  common.Injectable = function (o) { return function (t) { def('injectable', o || {}, t) } }
  common.Controller = function (p) { return function (t) { def('prefix', p || '', t) } }
  ;['Get', 'Post', 'Put', 'Patch', 'Delete', 'Options', 'Head'].forEach(function (m) { common[m] = function (p) { return set('route', { method: m.toUpperCase(), path: p || '' }) } })
  common.HttpCode = function (c) { return set('code', c) }
  common.Header = function (k, v) { return function (t, p, d) { def('hdr', (own('hdr', d.value) || []).concat([[k, v]]), d.value) } }
  ;['Guards', 'Interceptors', 'Pipes', 'Filters'].forEach(function (k) { common['Use' + k] = function () { return set('use' + k, Array.prototype.slice.call(arguments)) } })
  common.Catch = function () { return set('catch', Array.prototype.slice.call(arguments)) }
  common.Inject = function (token) { return function (t, p, i) { if (typeof i === 'number') def('inject', Object.assign({}, own('inject', t), { [i]: token }), t); else def('props', (own('props', t.constructor) || []).concat([[p, token]]), t.constructor) } }
  common.Optional = function () { return function (t, p, i) { def('optional', Object.assign({}, own('optional', t), { [i]: true }), t) } }
  common.forwardRef = function (f) { return f() }
  common.applyDecorators = function () { var ds = arguments; return function (t, p, d) { for (var i = ds.length - 1; i >= 0; i--) ds[i](t, p, d) } }
  var arg = function (a) { return function (t, p, i) { def('args', (own('args', t, p) || []).concat([Object.assign({ i: i }, a)]), t, p) } }
  var source = function (type) { return function () { var a = Array.prototype.slice.call(arguments), key = typeof a[0] === 'string' ? a.shift() : undefined, opt = a[0] && typeof a[0] === 'object' && a[0].schema ? a.shift() : null; return arg({ type: type, key: key, schema: opt && opt.schema, pipes: a }) } }
  common.Body = source('body'); common.Query = source('query'); common.Param = source('params'); common.Headers = source('headers')
  common.Req = common.Request = function () { return arg({ type: 'req', pipes: [] }) }
  common.Res = common.Response = function (o) { return arg({ type: 'res', pass: !!(o && o.passthrough), pipes: [] }) }
  common.createParamDecorator = function (fn) { return function () { var a = Array.prototype.slice.call(arguments), isPipe = function (x) { return x && (typeof x.transform === 'function' || (x.prototype && x.prototype.transform)) }; return arg({ fn: fn, key: isPipe(a[0]) ? undefined : a[0], pipes: a.filter(isPipe) }) } }
  class Reflector {
    static createDecorator(o) { var key = (o && o.key) || Symbol('meta'), f = function (v) { return set(key, v) }; f.KEY = key; return f }
    get(k, t) { return own(k.KEY || k, t) }
    getAll(k, ts) { return ts.map(function (t) { return own(k.KEY || k, t) }) }
    getAllAndOverride(k, ts) { return this.getAll(k, ts).find(function (x) { return x !== undefined }) }
    getAllAndMerge(k, ts) { return [].concat.apply([], this.getAll(k, ts).filter(function (x) { return x !== undefined })) }
  }

  /* ---------- pipe’lar, logger, config ---------- */
  common.ParseIntPipe = class ParseIntPipe { transform(v) { if (!/^-?\d+$/.test(String(v))) throw new common.BadRequestException('Validation failed (numeric string is expected)'); return Number(v) } }
  common.ParseUUIDPipe = class ParseUUIDPipe { transform(v) { if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(v))) throw new common.BadRequestException('Validation failed (uuid is expected)'); return v } }
  common.DefaultValuePipe = class DefaultValuePipe { constructor(d) { this.d = d } transform(v) { return v === undefined || v === '' ? this.d : v } }
  common.StandardSchemaValidationPipe = class StandardSchemaValidationPipe {
    async transform(v, m) {
      if (!m || !m.schema) return v
      var r = await m.schema['~standard'].validate(v)
      if (r.issues) throw new common.BadRequestException(r.issues.map(function (i) { var p = (i.path || []).map(function (x) { return x && typeof x === 'object' ? x.key : x }).join('.'); return (p ? p + ': ' : '') + i.message }))
      return r.value
    }
  }
  common.Logger = class Logger { constructor(c) { this.c = c ? '[' + c + '] ' : '' } log(m) { console.log(this.c + m) } warn(m) { console.warn(this.c + m) } error(m) { console.error(this.c + (m && m.message || m)) } debug() {} }
  class ConfigService { get(k, d) { var v = window.process && process.env[k]; return v === undefined ? d : v } getOrThrow(k) { var v = this.get(k); if (v === undefined) throw new TypeError('Configuration key "' + k + '" does not exist'); return v } }
  class ConfigModule { static forRoot(o) { return { module: ConfigModule, global: !!(o && o.isGlobal), providers: [ConfigService], exports: [ConfigService] } } }
  def('module', { providers: [ConfigService], exports: [ConfigService] }, ConfigModule)

  /* ---------- DI konteyner ---------- */
  var tn = function (t) { return typeof t === 'function' ? t.name : typeof t === 'symbol' ? String(t) : String(t) }
  var APP = { APP_GUARD: 'APP_GUARD', APP_PIPE: 'APP_PIPE', APP_INTERCEPTOR: 'APP_INTERCEPTOR', APP_FILTER: 'APP_FILTER' }
  async function scan(root, overrides) {
    var mods = new Map()
    async function visit(ref) {
      ref = await ref
      var cls = ref && ref.module ? ref.module : ref
      if (!cls) throw new Error('Nest cannot create the module instance: imports ichida `undefined` bor (fayllar bir-birini import qilyaptimi?)')
      if (mods.has(ref)) return mods.get(ref)
      var base = own('module', cls)
      if (!base && !(ref && ref.module)) throw new Error('Classes annotated with an @Injectable(), @Catch(), and @Controller() decorator must not appear in the "imports" array of a module. ' + tn(cls) + ' — modul emas.')
      base = base || {}
      var d = ref.module ? ref : {}, m = { name: cls.name, cls: cls, providers: new Map(), app: [], global: !!(own('global', cls) || d.global), controllers: [].concat(base.controllers || [], d.controllers || []), exports: [].concat(base.exports || [], d.exports || []), imports: [], made: new Map(), ready: new Map() }
      mods.set(ref, m)
      ;[].concat(base.providers || [], d.providers || []).forEach(function (p) {
        var rec = typeof p === 'function' ? { provide: p, useClass: p } : p
        if (!rec || rec.provide === undefined) throw new Error(m.name + ': providers ichida noto‘g‘ri yozuv bor')
        if (APP[rec.provide]) m.app.push(rec); else m.providers.set(rec.provide, overrides && overrides.has(rec.provide) ? { provide: rec.provide, useValue: overrides.get(rec.provide) } : rec)
      })
      for (var r of [].concat(base.imports || [], d.imports || [])) m.imports.push(await visit(r))
      return m
    }
    var top = await visit(root)
    top.all = Array.from(mods.values())
    return top
  }
  function exported(m, token, seen) { // modul shu token’ni tashqariga chiqaradimi
    seen = seen || new Set()
    if (seen.has(m)) return null
    seen.add(m)
    for (var e of m.exports) {
      if (e === token || (e && e.provide === token)) { if (m.providers.has(token)) return m; for (var i of m.imports) { var x = exported(i, token, seen); if (x) return x } }
      var sub = m.imports.find(function (i) { return i.cls === (e && e.module || e) })
      if (sub) { var y = exported(sub, token, seen); if (y) return y }
    }
    return null
  }
  function finder(top) {
    var core = new Map([[Reflector, new Reflector()]])
    function owner(token, m) {
      if (m.providers.has(token)) return m
      for (var i of m.imports) { var o = exported(i, token); if (o) return o }
      for (var g of top.all) if (g.global) { var q = exported(g, token); if (q) return q }
      return null
    }
    async function dep(token, m, path) {
      if (core.has(token)) return core.get(token)
      var o = owner(token, m)
      if (!o) return dep.none
      if (!o.made.has(token)) o.made.set(token, make(o.providers.get(token), o, path.concat([token])))
      return o.made.get(token)
    }
    dep.none = {}
    async function build(cls, m, path) {
      var types = get('design:paramtypes', cls) || [], inj = own('inject', cls) || {}, opt = own('optional', cls) || {}, n = Math.max(types.length, cls.length), toks = [], args = []
      for (var i = 0; i < n; i++) toks.push(inj[i] !== undefined ? inj[i] : types[i])
      for (i = 0; i < n; i++) {
        if (path.indexOf(toks[i]) >= 0 && toks[i] !== undefined) throw new Error('Nest cannot instantiate class ' + tn(cls) + ' because of a circular dependency: ' + path.slice(path.indexOf(toks[i])).concat([toks[i]]).map(tn).join(' -> '))
        var v = toks[i] === undefined || toks[i] === Object ? dep.none : await dep(toks[i], m, path)
        if (v === dep.none) { if (opt[i]) v = undefined; else throw missing(tn(cls), toks, i, m) }
        args.push(v)
      }
      var o = new cls(...args)
      for (var p of own('props', cls) || []) o[p[0]] = await dep(p[1], m, path)
      return o
    }
    function missing(name, toks, i, m) {
      var list = toks.map(function (t, k) { return k === i ? '?' : t === undefined ? 'dependency' : tn(t) }).join(', '), bad = toks[i] === undefined || toks[i] === Object ? 'dependency' : tn(toks[i])
      return new Error("Nest can't resolve dependencies of the " + name + ' (' + list + '). Please make sure that the argument "' + bad + '" at index [' + i + '] is available in the ' + m.name + ' context.')
    }
    async function make(p, m, path) {
      if ('useValue' in p) return p.useValue
      if (p.useClass) return build(p.useClass, m, path)
      if (p.useExisting) { var e = await dep(p.useExisting, m, path); if (e === dep.none) throw missing(tn(p.provide), [p.useExisting], 0, m); return e }
      if (p.useFactory) {
        var a = []
        for (var i = 0; i < (p.inject || []).length; i++) { var v = await dep(p.inject[i], m, path); if (v === dep.none) throw missing(tn(p.provide), p.inject, i, m); a.push(v) }
        return p.useFactory(...a)
      }
      throw new Error(tn(p.provide) + ': useClass, useValue, useFactory yoki useExisting kerak')
    }
    return { dep: dep, build: build, make: make }
  }

  /* ---------- RxJS’dan kerakligi: bitta qiymatli oqim ---------- */
  class Observable { constructor(run) { this.run = run } pipe() { return Array.prototype.slice.call(arguments).reduce(function (s, op) { return op(s) }, this) } subscribe(o) { var f = typeof o === 'function' ? { next: o } : o || {}; this.run().then(function (v) { f.next && f.next(v); f.complete && f.complete() }, function (e) { f.error && f.error(e) }) } }
  class TimeoutError extends Error { constructor() { super('Timeout has occurred'); this.name = 'TimeoutError' } }
  var lift = function (v) { return v instanceof Observable ? v : new Observable(function () { return Promise.resolve(v) }) }
  var rx = {
    Observable: Observable, TimeoutError: TimeoutError,
    of: function (v) { return new Observable(async function () { return v }) }, from: lift,
    throwError: function (f) { return new Observable(async function () { throw typeof f === 'function' ? f() : f }) },
    map: function (f) { return function (s) { return new Observable(async function () { return f(await s.run()) }) } },
    tap: function (f) { return function (s) { return new Observable(async function () { try { var v = await s.run(); (typeof f === 'function' ? f : f.next || function () {})(v); return v } catch (e) { if (f && f.error) f.error(e); throw e } }) } },
    catchError: function (f) { return function (s) { return new Observable(async function () { try { return await s.run() } catch (e) { return lift(f(e, s)).run() } }) } },
    finalize: function (f) { return function (s) { return new Observable(async function () { try { return await s.run() } finally { f() } }) } },
    switchMap: function (f) { return function (s) { return new Observable(async function () { return lift(f(await s.run())).run() }) } },
    timeout: function (o) { var ms = typeof o === 'number' ? o : o.each || o.first; return function (s) { return new Observable(function () { return new Promise(function (res, rej) { var t = setTimeout(function () { rej(new TimeoutError()) }, ms); s.run().then(function (v) { clearTimeout(t); res(v) }, function (e) { clearTimeout(t); rej(e) }) }) }) } },
    firstValueFrom: function (o) { return o.run() }, lastValueFrom: function (o) { return o.run() },
  }
  rx.mergeMap = rx.concatMap = rx.switchMap

  /* ---------- ilova ---------- */
  var value = function (v) { return v instanceof Observable ? v.run() : v }
  async function createApp(root, overrides) {
    var top = await scan(root, overrides), F = finder(top), glob = { guards: [], pipes: [], interceptors: [], filters: [] }, routes = [], live = [], mws = [], prefix = '', hooks = false, closed = false
    for (var m of top.all) for (var tok of m.providers.keys()) { if (!m.made.has(tok)) m.made.set(tok, F.make(m.providers.get(tok), m, [tok])); var got = await m.made.get(tok); m.ready.set(tok, got); live.push(got) }
    var kinds = { APP_GUARD: 'guards', APP_PIPE: 'pipes', APP_INTERCEPTOR: 'interceptors', APP_FILTER: 'filters' }
    for (m of top.all) for (var p of m.app) { var g = await F.make(p, m, [p.provide]); glob[kinds[p.provide]].push(g); live.push(g) }
    var inst = async function (x, m) { return typeof x === 'function' ? F.build(x, m, [x]) : x }
    for (m of top.all) for (var C of m.controllers) {
      var ctl = await F.build(C, m, [C])
      live.push(ctl)
      for (var k of Object.getOwnPropertyNames(C.prototype)) {
        var fn = C.prototype[k], r = typeof fn === 'function' && own('route', fn)
        if (!r) continue
        var use = {}
        for (var kind of ['Guards', 'Interceptors', 'Pipes', 'Filters']) { use[kind.toLowerCase()] = []; for (var x of [].concat(own('use' + kind, C) || [], own('use' + kind, fn) || [])) use[kind.toLowerCase()].push(await inst(x, m)) }
        routes.push({ method: r.method, path: ('/' + [own('prefix', C), r.path].filter(Boolean).join('/')).replace(/\/+/g, '/').replace(/(.)\/$/, '$1'), cls: C, fn: fn, key: k, ctl: ctl, use: use, args: own('args', C.prototype, k) || [] })
      }
    }
    live = Array.from(new Set(live)).filter(function (x) { return x && typeof x === 'object' })
    var fire = async function (h, a) { for (var o of live) if (typeof o[h] === 'function') await o[h](a) }
    await fire('onModuleInit'); await fire('onApplicationBootstrap')
    var app = {
      routes: routes, __top: top,
      useGlobalGuards() { glob.guards.push(...arguments) }, useGlobalPipes() { glob.pipes.push(...arguments) }, useGlobalInterceptors() { glob.interceptors.push(...arguments) }, useGlobalFilters() { glob.filters.push(...arguments) },
      setGlobalPrefix(x) { prefix = '/' + x.replace(/^\/|\/$/g, '') }, use(f) { mws.push(f) }, enableShutdownHooks() { hooks = true }, enableCors() {}, async init() { return app }, async listen() { return app },
      get(t) { for (var m of top.all) if (m.ready.has(t)) return m.ready.get(t); var c = live.find(function (o) { return typeof t === 'function' && o instanceof t }); if (c) return c; throw new Error('Nest could not find ' + tn(t) + ' element (this provider does not exist in the current context)') },
      async resolve(t) { return app.get(t) },
      async close(sig) { if (closed) return; closed = true; await fire('onModuleDestroy'); await fire('beforeApplicationShutdown', sig); await fire('onApplicationShutdown', sig) },
      async signal(s) { if (hooks) await app.close(s || 'SIGTERM'); else console.warn('SIGTERM keldi, lekin enableShutdownHooks() chaqirilmagan: hook’lar ishlamadi') },
      async inject(o) {
        var u = new URL(o.url, 'http://x'), res = { statusCode: 0, headers: {}, sent: false, body: undefined }
        var done, finished = new Promise(function (r) { done = r })
        Object.assign(res, { status(c) { res.statusCode = c; return res }, setHeader(k, v) { res.headers[k.toLowerCase()] = String(v); return res }, cookie(k, v) { res.headers['set-cookie'] = k + '=' + v; return res }, json(b) { res.body = b === undefined ? undefined : JSON.parse(JSON.stringify(b)); res.sent = true; done(); return res } })
        res.header = res.set = res.setHeader; res.send = res.json; res.end = function () { return res.json() }
        var req = { method: o.method, url: u.pathname + u.search, originalUrl: u.pathname + u.search, path: u.pathname, query: Object.fromEntries(u.searchParams), headers: Object.fromEntries(Object.entries(o.headers || {}).map(function (e) { return [e[0].toLowerCase(), e[1]] })), body: o.body === undefined ? {} : JSON.parse(JSON.stringify(o.body)), params: {}, get(h) { return req.headers[h.toLowerCase()] } }
        try { for (var f of mws) await new Promise(function (ok, no) { var x = f(req, res, function (e) { e ? no(e) : ok() }); if (res.sent) ok(); if (x && x.catch) x.catch(no) }) } catch (e) { return fail(e, null, req, res) }
        if (res.sent) return out(res)
        var path = u.pathname, hit = null
        if (prefix) path = path.startsWith(prefix + '/') || path === prefix ? path.slice(prefix.length) || '/' : null
        if (path !== null) for (var r of routes) {
          if (r.method !== o.method) continue
          var names = [], mm = new RegExp('^' + r.path.replace(/:(\w+)/g, function (_, n) { names.push(n); return '([^/]+)' }) + '/?$').exec(path)
          if (mm) { hit = r; names.forEach(function (n, i) { req.params[n] = decodeURIComponent(mm[i + 1]) }); break }
        }
        if (!hit) return fail(new common.NotFoundException('Cannot ' + o.method + ' ' + u.pathname), null, req, res)
        var ctx = { getClass: function () { return hit.cls }, getHandler: function () { return hit.fn }, getType: function () { return 'http' }, getArgs: function () { return [req, res] }, switchToHttp: function () { return { getRequest: function () { return req }, getResponse: function () { return res } } } }
        try {
          for (var g of glob.guards.concat(hit.use.guards)) if (!(await value(await g.canActivate(ctx)))) throw new common.ForbiddenException({ message: 'Forbidden resource', error: 'Forbidden', statusCode: 403 })
          var raw = hit.args.find(function (a) { return a.type === 'res' }), pipes = glob.pipes.concat(hit.use.pipes)
          var next = { handle: function () { return new Observable(async function () {
            var args = []
            for (var a of hit.args) {
              var v = a.fn ? await a.fn(a.key, ctx) : a.type === 'req' ? req : a.type === 'res' ? res : a.key !== undefined ? req[a.type][a.key] : req[a.type]
              if (a.type !== 'req' && a.type !== 'res') for (var pp of (a.fn ? [] : pipes).concat(a.pipes)) { if (typeof pp === 'function') pp = new pp(); v = await pp.transform(v, { type: a.type, data: a.key, schema: a.schema }) }
              args[a.i] = v
            }
            return value(await hit.ctl[hit.key](...args))
          }) } }
          glob.interceptors.concat(hit.use.interceptors).reverse().forEach(function (it) { var nx = next; next = { handle: function () { return new Observable(async function () { return value(await it.intercept(ctx, nx)) }) } } })
          var result = await next.handle().run()
          if (raw && !raw.pass) { await Promise.race([finished, window.__tick(120)]); if (!res.sent) return { status: 0, body: undefined, headers: res.headers, hung: true }; return out(res) }
          for (var h of own('hdr', hit.fn) || []) res.setHeader(h[0], h[1])
          if (!res.sent) { res.statusCode = res.statusCode || own('code', hit.fn) || (o.method === 'POST' ? 201 : 200); res.json(res.statusCode === 204 ? undefined : result) }
          return out(res)
        } catch (e) { return fail(e, hit, req, res, ctx) }
      },
    }
    async function fail(e, hit, req, res, ctx) {
      var host = ctx || { switchToHttp: function () { return { getRequest: function () { return req }, getResponse: function () { return res } } } }
      for (var f of [].concat(hit ? hit.use.filters.slice().reverse() : [], glob.filters.slice().reverse())) {
        var types = own('catch', f.constructor) || []
        if (types.length && !types.some(function (t) { return e instanceof t })) continue
        await f.catch(e, host)
        if (res.sent) return out(res)
      }
      var isHttp = e instanceof HttpException, r = isHttp ? e.getResponse() : { statusCode: 500, message: 'Internal server error' }
      if (!isHttp) console.error('[ExceptionsHandler] ' + (e && e.message || e))
      res.status(isHttp ? e.getStatus() : 500).json(typeof r === 'string' ? { statusCode: e.getStatus(), message: r } : r)
      return out(res)
    }
    var out = function (res) { return { status: res.statusCode || 200, body: res.body, headers: res.headers } }
    return app
  }
  // so‘rov yuborish: await call(app, 'POST /tasks', { body, headers })
  window.call = function (app, line, o) { var p = line.split(' '); return app.inject(Object.assign({ method: p[0], url: p[1] }, o)) }

  /* ---------- OpenAPI ---------- */
  var sw = { ApiProperty: function () { return function () {} }, ApiPropertyOptional: function () { return function () {} } }
  var add = function (k, v) { return function (t, p, d) { var x = on(t, d); def(k, (own(k, x) || []).concat([v]), x) } }
  sw.ApiTags = function () { return set('tags', Array.prototype.slice.call(arguments)) }
  sw.ApiBearerAuth = function () { return set('bearer', true) }
  sw.ApiOperation = function (o) { return set('op', o) }
  sw.ApiParam = function (o) { return add('params', o) }
  sw.ApiQuery = function (o) { return add('queries', o) }
  sw.ApiBody = function (o) { return set('bodydoc', o) }
  Object.entries({ Ok: 200, Created: 201, Accepted: 202, NoContent: 204, BadRequest: 400, Unauthorized: 401, Forbidden: 403, NotFound: 404, Conflict: 409, UnprocessableEntity: 422, TooManyRequests: 429 }).forEach(function (e) { sw['Api' + e[0] + 'Response'] = function (o) { return add('responses', Object.assign({ status: e[1] }, o)) } })
  sw.ApiResponse = function (o) { return add('responses', o) }
  sw.DocumentBuilder = class { constructor() { this.d = { info: { title: '', version: '1.0' } } } setTitle(t) { this.d.info.title = t; return this } setVersion(v) { this.d.info.version = v; return this } setDescription(v) { this.d.info.description = v; return this } addBearerAuth() { this.d.components = { securitySchemes: { bearer: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } }; return this } build() { return this.d } }
  sw.SwaggerModule = { setup: function () {}, createDocument: function (app, cfg) {
    var doc = Object.assign({ openapi: '3.1.0' }, cfg, { paths: {} }), js = function (s) { return s && window.z ? window.z.toJSONSchema(s, { io: 'input' }) : {} }
    app.routes.forEach(function (r) {
      var path = r.path.replace(/:(\w+)/g, '{$1}'), body = r.args.find(function (a) { return a.type === 'body' }), o = Object.assign({ operationId: r.cls.name + '_' + r.key }, own('op', r.fn), { parameters: [], responses: {} }), tags = own('tags', r.fn) || own('tags', r.cls)
      if (tags) o.tags = tags
      if (own('bearer', r.fn) || own('bearer', r.cls)) o.security = [{ bearer: [] }]
      r.args.filter(function (a) { return a.type === 'params' && a.key }).forEach(function (a) { var d = (own('params', r.fn) || []).find(function (p) { return p.name === a.key }); o.parameters.push(Object.assign({ in: 'path', required: true, schema: { type: 'string' } }, d, { name: a.key })) })
      ;(own('queries', r.fn) || []).forEach(function (q) { o.parameters.push(Object.assign({ in: 'query', required: false, schema: { type: 'string' } }, q)) })
      if (body && body.schema) o.requestBody = { required: true, content: { 'application/json': { schema: js(body.schema) } } }
      ;(own('responses', r.fn) || []).concat(own('responses', r.cls) || []).forEach(function (x) { var y = { description: x.description || '' }; if (x.headers) y.headers = x.headers; if (x.schema) y.content = { 'application/json': { schema: x.schema['~standard'] ? js(x.schema) : x.schema } }; o.responses[x.status] = y })
      if (!Object.keys(o.responses).length) o.responses[r.method === 'POST' ? 201 : 200] = { description: '' }
      ;(doc.paths[path] = doc.paths[path] || {})[r.method.toLowerCase()] = o
    })
    return doc
  } }

  /* ---------- JWT (o‘quv imzosi) ---------- */
  var b64 = function (o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }, sig = function (s, k) { var h = 5381; s = s + '.' + k; for (var i = 0; i < s.length; i++) h = (h * 33) ^ s.charCodeAt(i); return (h >>> 0).toString(36) }
  class JwtService {
    constructor(o) { this.o = o || {} }
    async signAsync(p, o) { var ttl = Object.assign({}, this.o.signOptions, o).expiresIn || '15m', n = typeof ttl === 'number' ? ttl : parseInt(ttl) * ({ s: 1, m: 60, h: 3600, d: 86400 }[String(ttl).slice(-1)] || 1), now = Math.floor(Date.now() / 1000), x = b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64(Object.assign({}, p, { iat: now, exp: now + n })); if (!this.o.secret) throw new Error('secretOrPrivateKey must have a value'); return x + '.' + sig(x, this.o.secret) }
    async verifyAsync(t) { var p = String(t || '').split('.'), e = function (m) { return Object.assign(new Error(m), { name: 'JsonWebTokenError' }) }; if (p.length !== 3) throw e('jwt malformed'); if (sig(p[0] + '.' + p[1], this.o.secret) !== p[2]) throw e('invalid signature'); var d = JSON.parse(decodeURIComponent(escape(atob(p[1].replace(/-/g, '+').replace(/_/g, '/'))))); if (d.exp * 1000 < Date.now()) throw e('jwt expired'); return d }
  }
  class JwtModule { static register(o) { return { module: JwtModule, global: !!o.global, providers: [{ provide: JwtService, useValue: new JwtService(o) }], exports: [JwtService] } } static registerAsync(o) { return { module: JwtModule, global: !!o.global, imports: o.imports || [], providers: [{ provide: JwtService, inject: o.inject || [], useFactory: async function () { return new JwtService(await o.useFactory(...arguments)) } }], exports: [JwtService] } } }

  var core = Object.assign({ Reflector: Reflector, NestFactory: { create: function (m) { return createApp(m) }, createApplicationContext: function (m) { return createApp(m) } } }, APP)
  var testing = { Test: { createTestingModule: function (m) {
    class TestRoot {}
    def('module', m, TestRoot)
    var over = new Map(), b = { overrideProvider: function (t) { return { useValue: function (v) { over.set(t, v); return b } } }, compile: async function () { var app = await createApp(TestRoot, over); return Object.assign(app, { createNestApplication: function () { return app } }) } }
    return b
  } } }
  window.__mods = Object.assign(window.__mods || {}, { '@nestjs/common': common, '@nestjs/core': core, '@nestjs/testing': testing, '@nestjs/config': { ConfigModule: ConfigModule, ConfigService: ConfigService }, '@nestjs/swagger': sw, '@nestjs/jwt': { JwtModule: JwtModule, JwtService: JwtService }, rxjs: rx, 'rxjs/operators': rx })
})()
