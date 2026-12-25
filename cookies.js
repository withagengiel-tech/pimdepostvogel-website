/* Cookie-Auswahl, Google Tag Manager, Google Analytics und Meta-Pixel.
   Tag Manager (und damit Google Analytics und der Meta-Pixel) wird erst geladen, nachdem ein Besucher auf "Einverstanden" klickt.
   Ohne Auswahl oder bei "Lieber nicht" wird nichts von Google geladen. */
(function () {
  var GTM_ID = 'GTM-5PXP69KR'; // GA4 (G-1PMTZM2R92) wird über Tag Manager geladen
  var KEY = 'pim-de-cookies-v2'; // v2: Einwilligung umfasst jetzt auch den Meta-Pixel
  try { localStorage.removeItem('pim-de-cookies-v1'); } catch (e) {}

  function lees() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function bewaar(w) { try { localStorage.setItem(KEY, w); } catch (e) {} }

  function laadAnalytics() {
    if (window.__pimGA) return;
    window.__pimGA = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { dataLayer.push(arguments); }
    // Nur Statistik; alles für Werbung bleibt aus.
    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
    document.head.appendChild(s);
  }

  function wisTrackingCookies() {
    var domeinen = ['', location.hostname, '.' + location.hostname.replace(/^www\./, '')];
    document.cookie.split(';').forEach(function (c) {
      var naam = c.split('=')[0].trim();
      if (naam.indexOf('_ga') === 0 || naam === '_fbp' || naam === '_fbc') {
        domeinen.forEach(function (d) {
          document.cookie = naam + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
        });
      }
    });
  }

  function verbergBanner() {
    var b = document.getElementById('cookiebanner');
    if (b) b.remove();
  }

  function toonBanner() {
    if (document.getElementById('cookiebanner')) return;
    var b = document.createElement('div');
    b.id = 'cookiebanner';
    b.className = 'cookiebanner';
    b.setAttribute('role', 'dialog');
    b.setAttribute('aria-label', 'Cookie-Auswahl');
    b.innerHTML =
      '<p><strong>Dürfen wir Cookies verwenden?</strong> ' +
      'Mit deiner Einwilligung verwenden wir Google Analytics, um zu sehen, wie viele Besucher kommen und welche Folgen beliebt sind, ' +
      'und den Meta-Pixel, um unsere Werbung auf Facebook und Instagram zu messen und zu verbessern. ' +
      'Auf dieser Website selbst gibt es keine Werbung. <a href="datenschutz.html">Mehr in unserer Datenschutzerklärung</a>.</p>' +
      '<div class="cookiebanner__knoppen">' +
      '<button type="button" class="cookieknop cookieknop--nee" data-keuze="nee">Lieber nicht</button>' +
      '<button type="button" class="cookieknop cookieknop--ja" data-keuze="ja">Einverstanden</button>' +
      '</div>';
    b.addEventListener('click', function (e) {
      var k = e.target.getAttribute && e.target.getAttribute('data-keuze');
      if (!k) return;
      var oud = lees();
      bewaar(k);
      verbergBanner();
      if (k === 'ja') {
        laadAnalytics();
      } else if (oud === 'ja') {
        // Einwilligung widerrufen: Analytics sofort stoppen, Cookies löschen und ohne Analytics neu laden.
        if (window.dataLayer) {
          (function () { dataLayer.push(arguments); })('consent', 'update', { analytics_storage: 'denied' });
        }
        wisTrackingCookies();
        location.reload();
      }
    });
    document.body.appendChild(b);
  }

  // Klick auf eine Folge messen (nur wenn Analytics geladen ist).
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.afl');
    if (!a || !window.__pimGA) return;
    var t = a.querySelector('.afl__titel');
    window.dataLayer.push({ event: 'folge_klick', folge: t ? t.textContent : a.href });
  });

  // Link "Cookie-Einstellungen" in der Fußzeile.
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-cookie-instellingen]')) {
      e.preventDefault();
      toonBanner();
    }
  });

  var keuze = lees();
  if (keuze === 'ja') laadAnalytics();
  else wisTrackingCookies(); // ohne Einwilligung nie Analytics- oder Meta-Cookies stehen lassen
  if (!keuze) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', toonBanner);
    else toonBanner();
  }
})();
