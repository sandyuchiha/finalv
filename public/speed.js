// Warms the cache for below-the-fold images and videos once the first screen is done,
// so they are already downloaded when the visitor scrolls to them. Changes nothing visually.
;(function () {
  var c = navigator.connection || {}
  if (c.saveData || /(^|-)(2g|3g)$/.test(c.effectiveType || "")) return
  var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 300) }
  function run() {
    var imgs = Array.prototype.slice.call(document.querySelectorAll('img[loading="lazy"]'))
    var vids = Array.prototype.slice.call(document.querySelectorAll("video")).filter(function (v) { return v.preload === "none" && v.getBoundingClientRect().top > innerHeight })
    var i = 0
    function nextImg() {
      if (i >= imgs.length) return nextVid(0)
      var im = imgs[i++]
      if (im.complete && im.naturalWidth) return nextImg()
      im.addEventListener("load", function () { setTimeout(nextImg, 60) }, { once: true })
      im.addEventListener("error", nextImg, { once: true })
      im.loading = "eager"
    }
    function nextVid(j) {
      if (j >= vids.length) return
      var v = vids[j]
      if (/^https?:\/\//.test(v.currentSrc || v.src) && v.src.indexOf(location.host) < 0) return nextVid(j + 1)
      v.preload = "auto"
      var done = false
      function go() { if (done) return; done = true; setTimeout(function () { nextVid(j + 1) }, 200) }
      v.addEventListener("canplaythrough", go, { once: true }); setTimeout(go, 15000)
    }
    nextImg()
  }
  function start() {
    var hv = Array.prototype.slice.call(document.querySelectorAll("video")).filter(function (v) { return v.offsetParent !== null })[0], fired = false
    function go() { if (fired) return; fired = true; setTimeout(function () { idle(run) }, 800) }
    if (hv && hv.readyState < 4) { hv.addEventListener("canplaythrough", go, { once: true }); setTimeout(go, 7000) } else go()
  }
  if (document.readyState === "complete") start(); else window.addEventListener("load", start)
})()

// Accessibility clean-up (labels for icon links, no aria-label on <p>, main landmark). No visual change.
;(function () {
  function label(a) {
    var h = a.getAttribute("href") || ""
    if (/^mailto:/.test(h)) return "Email Vicky Poovai"
    if (/instagram\.com/.test(h)) return "Instagram"
    if (/linkedin\.com/.test(h)) return "LinkedIn"
    if (/^tel:/.test(h)) return "Call Vicky Poovai"
    if (/contact/.test(h)) return "Contact"
    return "Vicky Poovai home"
  }
  function fix() {
    var m = document.getElementById("main"); if (m && !m.getAttribute("role")) m.setAttribute("role", "main")
    document.querySelectorAll("p[aria-label]").forEach(function (p) { p.removeAttribute("aria-label") })
    document.querySelectorAll("a[href]").forEach(function (a) {
      if (a.hasAttribute("aria-label") || (a.textContent || "").trim() || a.querySelector("img[alt]:not([alt=''])")) return
      a.setAttribute("aria-label", label(a))
    })
  }
  var timer
  function soon() { clearTimeout(timer); timer = setTimeout(fix, 400) }
  function start() { fix(); try { new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-label"] }) } catch (e) {} setTimeout(function () { try { fix() } catch (e) {} }, 3000) }
  if (document.readyState === "complete") start(); else window.addEventListener("load", start)
})()
