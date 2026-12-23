const CACHE = 'phy201-hub-v44';
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/og-card.png",
  "./assets/katex/katex.min.css",
  "./assets/katex/katex.min.js",
  "./assets/katex/fonts/KaTeX_AMS-Regular.woff2",
  "./assets/katex/fonts/KaTeX_Caligraphic-Bold.woff2",
  "./assets/katex/fonts/KaTeX_Caligraphic-Regular.woff2",
  "./assets/katex/fonts/KaTeX_Fraktur-Bold.woff2",
  "./assets/katex/fonts/KaTeX_Fraktur-Regular.woff2",
  "./assets/katex/fonts/KaTeX_Main-Bold.woff2",
  "./assets/katex/fonts/KaTeX_Main-BoldItalic.woff2",
  "./assets/katex/fonts/KaTeX_Main-Italic.woff2",
  "./assets/katex/fonts/KaTeX_Main-Regular.woff2",
  "./assets/katex/fonts/KaTeX_Math-BoldItalic.woff2",
  "./assets/katex/fonts/KaTeX_Math-Italic.woff2",
  "./assets/katex/fonts/KaTeX_SansSerif-Bold.woff2",
  "./assets/katex/fonts/KaTeX_SansSerif-Italic.woff2",
  "./assets/katex/fonts/KaTeX_SansSerif-Regular.woff2",
  "./assets/katex/fonts/KaTeX_Script-Regular.woff2",
  "./assets/katex/fonts/KaTeX_Size1-Regular.woff2",
  "./assets/katex/fonts/KaTeX_Size2-Regular.woff2",
  "./assets/katex/fonts/KaTeX_Size3-Regular.woff2",
  "./assets/katex/fonts/KaTeX_Size4-Regular.woff2",
  "./assets/katex/fonts/KaTeX_Typewriter-Regular.woff2",
  "./assets/lec_figs/ampere_eq.jpg",
  "./assets/lec_figs/antenna.jpg",
  "./assets/lec_figs/beta_decay_fig.jpg",
  "./assets/lec_figs/isotopes_fig.jpg",
  "./assets/lec_figs/ke_speed.jpg",
  "./assets/lec_figs/kmax_f.jpg",
  "./assets/lec_figs/laser_cavity.jpg",
  "./assets/lec_figs/photo_iv.jpg",
  "./assets/lec_figs/rad_compare.jpg",
  "./assets/lec_figs/rutherford_alpha.jpg",
  "./assets/lec_figs/smoke_detector.jpg",
  "./assets/lec_figs/spectrum.jpg",
  "./assets/lec_figs/stability_band.jpg",
  "./assets/lec_figs/stim_abs.jpg",
  "./assets/lec_figs/truck_ball.jpg"
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = e.request.url;
  const isDoc = e.request.mode === 'navigate' || url.endsWith('.html') || url.endsWith('/phy-201-study-hub/') || url.endsWith('/');
  if (isDoc) {
    // Network-first for HTML so new releases appear immediately on refresh (cache fallback offline)
    e.respondWith(
      fetch(e.request).then(res => {
        if (res && res.status === 200) {
          const cp = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, cp));
        }
        return res;
      }).catch(() => caches.match(e.request))
    );
    return;
  }
  const isFont = url.includes('fonts.googleapis.com') || url.includes('fonts.gstatic.com');
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      if (res && (res.status === 200 || (isFont && res.type === 'opaque'))) {
        const cp = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, cp));
      }
      return res;
    }).catch(() => hit))
  );
});
