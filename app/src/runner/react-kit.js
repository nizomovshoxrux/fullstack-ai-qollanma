/* React mashqlari uchun yordamchi: render(<App />) → { text, html, find, findAll, click, type, rerender, unmount } */
;(function () {
  var R = window.React, D = window.ReactDOM
  var tick = function (ms) { return window.__tick(ms || 0) }
  window.render = async function (el) {
    var host = document.createElement('div')
    document.getElementById('__tests').appendChild(host)
    var root = D.createRoot(host, { onUncaughtError: function (e) { w.error = e }, onCaughtError: function (e) { w.error = e } })
    var flush = function (fn) { D.flushSync(fn); return tick(5) }
    var need = function (sel) { var x = typeof sel === 'string' ? host.querySelector(sel) : sel; if (!x) throw new Error('Element topilmadi: ' + sel); return x }
    var w = {
      host: host, error: null,
      text: function () { return host.textContent },
      html: function () { return host.innerHTML },
      find: function (s) { return host.querySelector(s) },
      findAll: function (s) { return Array.prototype.slice.call(host.querySelectorAll(s)) },
      click: function (s) { var x = need(s); return flush(function () { x.click() }) },
      type: function (s, v) {
        var x = need(s), proto = x.tagName === 'TEXTAREA' ? HTMLTextAreaElement : x.tagName === 'SELECT' ? HTMLSelectElement : HTMLInputElement
        // React qiymatni o‘zi kuzatadi: setter’ni prototipdan chaqirmasa, onChange ishlamaydi
        Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(x, v)
        return flush(function () { x.dispatchEvent(new Event(x.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })) })
      },
      act: flush,
      rerender: function (e) { return flush(function () { root.render(e) }) },
      unmount: function () { D.flushSync(function () { root.unmount() }); host.remove(); return tick(5) },
    }
    await flush(function () { root.render(el) })
    if (w.error) throw w.error
    return w
  }
  // “Ko‘rinish” oynasi: App bo‘lsa — chizamiz
  window.__reactPreview = function (App) {
    var root = D.createRoot(document.getElementById('app'), { onUncaughtError: function (e) { console.error(e) } })
    root.render(R.createElement(App))
  }
})()
