;(function () {
  try {
    var p = location.pathname || ''
    var familie =
      p.indexOf('/projects/k2-familie') === 0 ||
      p.indexOf('/k2-familie-handbuch') === 0 ||
      p === '/familie' ||
      p === '/familie/'
    var apf =
      !familie &&
      (p === '/dev-view' ||
        p === '/dev-view/' ||
        p === '/apf' ||
        p === '/apf/' ||
        p === '/mobile-connect' ||
        p === '/mobile-connect/')
    var antonio =
      !familie &&
      !apf &&
      (p === '/antonio' ||
        p === '/antonio/' ||
        p.indexOf('/projects/ristorante-antonio') === 0)
    var q = location.search || ''
    var vonAlltag = /(?:\?|&)von=(?:admin|alltag)(?:&|$)/.test(q)
    var antonioAdmin =
      antonio &&
      (p === '/projects/ristorante-antonio' ||
        p === '/projects/ristorante-antonio/' ||
        p === '/projects/ristorante-antonio/admin' ||
        p === '/projects/ristorante-antonio/admin/' ||
        vonAlltag)
    var m = document.createElement('link')
    m.rel = 'manifest'
    m.href = familie
      ? '/manifest-k2-familie.json'
      : apf
        ? '/manifest-apf.json'
        : antonio
          ? (antonioAdmin
              ? '/manifest-ristorante-antonio-admin.json'
              : '/manifest-ristorante-antonio.json')
          : '/manifest.json'
    document.head.appendChild(m)
    if (!familie && !apf && !antonio) return
    if (familie) {
      var ap = document.querySelector('link[rel="apple-touch-icon"]')
      if (ap) ap.setAttribute('href', '/k2-familie-icon-192.png')
      var t = document.querySelector('meta[name="apple-mobile-web-app-title"]')
      if (t) t.setAttribute('content', 'K2 Familie')
      var tc = document.querySelector('meta[name="theme-color"]')
      if (!tc) {
        tc = document.createElement('meta')
        tc.setAttribute('name', 'theme-color')
        document.head.appendChild(tc)
      }
      tc.setAttribute('content', '#b54a1e')
      var fi = document.querySelector('link[rel="icon"]')
      if (fi) fi.setAttribute('href', '/k2-familie-icon-192.png')
      var tit = document.querySelector('title')
      if (tit) tit.textContent = 'K2 Familie'
      var md = document.querySelector('meta[name="description"]')
      if (md)
        md.setAttribute(
          'content',
          'K2 Familie – Stammbaum, Momente und Erinnerungen gemeinsam pflegen.'
        )
      return
    }
    if (apf) {
      var ap2 = document.querySelector('link[rel="apple-touch-icon"]')
      if (ap2) ap2.setAttribute('href', '/apf-icon-192.png')
      var t2 = document.querySelector('meta[name="apple-mobile-web-app-title"]')
      if (t2) t2.setAttribute('content', 'APf')
      var tc2 = document.querySelector('meta[name="theme-color"]')
      if (!tc2) {
        tc2 = document.createElement('meta')
        tc2.setAttribute('name', 'theme-color')
        document.head.appendChild(tc2)
      }
      tc2.setAttribute('content', '#0d1b2a')
      var fi2 = document.querySelector('link[rel="icon"]')
      if (fi2) fi2.setAttribute('href', '/apf-icon-192.png')
      var tit2 = document.querySelector('title')
      if (tit2) tit2.textContent = 'APf'
      var md2 = document.querySelector('meta[name="description"]')
      if (md2)
        md2.setAttribute(
          'content',
          'K2 Arbeitsplattform – Smart Panel, Projekte, Admin am Handy.'
        )
      return
    }
    var ap3 = document.querySelector('link[rel="apple-touch-icon"]')
    if (ap3) ap3.setAttribute('href', '/ristorante-antonio/icon-192.png')
    var t3 = document.querySelector('meta[name="apple-mobile-web-app-title"]')
    if (t3) t3.setAttribute('content', 'Antonio')
    var tc3 = document.querySelector('meta[name="theme-color"]')
    if (!tc3) {
      tc3 = document.createElement('meta')
      tc3.setAttribute('name', 'theme-color')
      document.head.appendChild(tc3)
    }
    tc3.setAttribute('content', '#1a120e')
    var fi3 = document.querySelector('link[rel="icon"]')
    if (fi3) fi3.setAttribute('href', '/ristorante-antonio/icon-192.png')
    var tit3 = document.querySelector('title')
    if (tit3) tit3.textContent = 'Ristorante Antonio'
    var md3 = document.querySelector('meta[name="description"]')
    if (md3)
      md3.setAttribute(
        'content',
        'Ristorante Antonio in Eferding – Speisekarte, Reservierung und Abholung.'
      )
  } catch (e) {}
})()
