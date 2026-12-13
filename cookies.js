/* Cookiekeuze, Google Tag Manager en Google Analytics.
   Tag Manager (en daarmee Google Analytics) wordt pas geladen nadat een bezoeker op "Akkoord" klikt.
   Zonder keuze of bij "Liever niet" wordt er niets van Google geladen. */
(function () {
  var GTM_ID = 'GTM-W98C2CK6'; // GA4 (G-8LWG3FZZZB) wordt via Tag Manager geladen
  var KEY = 'pim-cookies';

  function lees() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function bewaar(w) { try { localStorage.setItem(KEY, w); } catch (e) {} }

  function laadAnalytics() {
    if (window.__pimGA) return;
    window.__pimGA = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { dataLayer.push(arguments); }
    // Alleen statistieken; alles voor advertenties blijft uit.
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

  function wisGaCookies() {
    var domeinen = ['', location.hostname, '.' + location.hostname.replace(/^www\./, '')];
    document.cookie.split(';').forEach(function (c) {
      var naam = c.split('=')[0].trim();
      if (naam.indexOf('_ga') === 0) {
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
    b.setAttribute('aria-label', 'Cookiekeuze');
    b.innerHTML =
      '<p><strong>Mogen we meten hoe de site gebruikt wordt?</strong> ' +
      'Met jouw toestemming gebruiken we Google Analytics om te zien hoeveel bezoekers er komen en welke afleveringen populair zijn. ' +
      'Geen advertenties, geen profielen. <a href="privacy.html" target="_blank" rel="noopener">Meer in onze privacyverklaring</a>.</p>' +
      '<div class="cookiebanner__knoppen">' +
      '<button type="button" class="cookieknop cookieknop--nee" data-keuze="nee">Liever niet</button>' +
      '<button type="button" class="cookieknop cookieknop--ja" data-keuze="ja">Akkoord</button>' +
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
        // Toestemming ingetrokken: Analytics direct stoppen, cookies weg en zonder Analytics herladen.
        if (window.dataLayer) {
          (function () { dataLayer.push(arguments); })('consent', 'update', { analytics_storage: 'denied' });
        }
        wisGaCookies();
        location.reload();
      }
    });
    document.body.appendChild(b);
  }

  // Klik op een aflevering meten (alleen als Analytics geladen is).
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.afl');
    if (!a || !window.__pimGA) return;
    var t = a.querySelector('.afl__titel');
    window.dataLayer.push({ event: 'aflevering_klik', aflevering: t ? t.textContent : a.href });
  });

  // Knop "Cookie-instellingen" in de voettekst.
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-cookie-instellingen]')) {
      e.preventDefault();
      toonBanner();
    }
  });

  var keuze = lees();
  if (keuze === 'ja') laadAnalytics();
  else wisGaCookies(); // zonder toestemming nooit Analytics-cookies laten staan
  if (!keuze) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', toonBanner);
    else toonBanner();
  }
})();
