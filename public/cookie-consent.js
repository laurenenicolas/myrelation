/* MyLoveLab - Bandeau de consentement + chargement conditionnel des outils de mesure.
 * Vanilla JS, chargé par app/layout.tsx via <Script src="/cookie-consent.js" />.
 *
 * Règles appliquées (CNIL, lignes directrices cookies) :
 *   - aucun outil de mesure (Microsoft Clarity, Google Analytics 4) n'est chargé
 *     tant que la personne n'a pas cliqué « Accepter » ;
 *   - refuser est aussi simple qu'accepter (deux boutons de même niveau) ;
 *   - le choix (accepté OU refusé) est mémorisé 6 mois, puis redemandé ;
 *   - le choix peut être modifié à tout moment (/politique-confidentialite).
 *
 * Le choix est stocké dans localStorage (clé mylovelab_cookie_consent) au
 * format JSON { v: 2, value: 'accepted' | 'refused', at: <timestamp> }.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'mylovelab_cookie_consent';
  var CLARITY_ID = 'wu92rr32yp';
  var GA4_ID = 'G-CE0CDHM7KM';
  var VALIDITY_MS = 182 * 24 * 60 * 60 * 1000; // 6 mois

  // ---------- Textes (français par défaut, anglais si <html lang> commence par « en ») ----------
  var TEXTS = {
    fr: {
      aria: 'Consentement aux cookies de mesure d’audience',
      text:
        'Ce site utilise des cookies pour mesurer son audience et améliorer votre expérience. ' +
        'Vous pouvez accepter ou refuser, et changer d’avis à tout moment. ',
      more: 'En savoir plus',
      policy: '/politique-confidentialite',
      refuse: 'Refuser',
      accept: 'Accepter',
      noteLoaded:
        'Le bandeau est à nouveau affiché. Comme tu avais accepté, rafraîchis la page après ton choix pour que les outils déjà chargés soient arrêtés.',
      noteFresh: 'Le bandeau est à nouveau affiché : fais ton choix.',
    },
    en: {
      aria: 'Consent to audience measurement cookies',
      text:
        'This site uses cookies to measure its audience and improve your experience. ' +
        'You can accept or decline, and change your mind at any time. ',
      more: 'Learn more',
      policy: '/en/politique-confidentialite',
      refuse: 'Decline',
      accept: 'Accept',
      noteLoaded:
        'The banner is showing again. Since you had accepted, refresh the page after your choice so the tools already loaded are stopped.',
      noteFresh: 'The banner is showing again: make your choice.',
    },
  };

  // Langue lue au moment de l'affichage (et non une fois pour toutes) : <html lang> peut changer.
  function getTexts() {
    var lang = '';
    try { lang = (document.documentElement.lang || '').toLowerCase(); } catch (e) { /* silent */ }
    return lang.indexOf('en') === 0 ? TEXTS.en : TEXTS.fr;
  }

  // Compatibilité avec l'ancien composant CookieStatus.
  window.__mlbCookieMode = 'gated';

  // ---------- Chargement des outils (uniquement après « Accepter ») ----------
  function loadClarity() {
    (function (c, l, a, r, i, t, y) {
      c[a] =
        c[a] ||
        function () {
          (c[a].q = c[a].q || []).push(arguments);
        };
      t = l.createElement(r);
      t.async = 1;
      t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0];
      y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', CLARITY_ID);
    // Signale à Clarity que le consentement a été donné (API consent).
    try { window.clarity('consent'); } catch (e) { /* silent */ }
  }

  function loadGA4() {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', GA4_ID, { anonymize_ip: true });
  }

  function loadTracking() {
    if (window.__mylovelabTrackingLoaded) return;
    window.__mylovelabTrackingLoaded = true;
    try { loadClarity(); } catch (e) { /* silent */ }
    try { loadGA4(); } catch (e) { /* silent */ }
  }

  // ---------- Mémorisation du choix ----------
  function readStored() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var obj = JSON.parse(raw);
      if (!obj || obj.v !== 2) return null; // ancien format : on redemande
      if (obj.value !== 'accepted' && obj.value !== 'refused') return null;
      if (typeof obj.at !== 'number' || Date.now() - obj.at > VALIDITY_MS) return null; // expiré
      return obj;
    } catch (e) {
      return null;
    }
  }

  function getConsent() {
    var s = readStored();
    return s ? s.value : null;
  }

  function setConsent(value) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: 2, value: value, at: Date.now() }));
    } catch (e) {
      /* silent */
    }
    if (value === 'accepted') {
      loadTracking();
    }
    // Prévient les composants de page (ex. statut sur /politique-confidentialite).
    try { window.dispatchEvent(new CustomEvent('mlb-consent-change', { detail: value })); } catch (e) { /* silent */ }
  }

  // ---------- Bandeau ----------
  function ensureBannerStyles() {
    if (document.getElementById('mlb-cookie-banner-styles')) return;
    var style = document.createElement('style');
    style.id = 'mlb-cookie-banner-styles';
    style.textContent = [
      '#mlb-cookie-banner{',
      '  position:fixed;bottom:0;left:0;right:0;z-index:99999;',
      '  background:#2A2A2A;color:#FFF8F0;',
      "  font-family:'Roboto',ui-sans-serif,system-ui,-apple-system,sans-serif;",
      '  box-shadow:0 -10px 32px -8px rgba(0,0,0,.35);',
      '  padding:16px 20px;',
      '  animation:mlb-slide-up .35s ease-out;',
      '}',
      '@keyframes mlb-slide-up{from{transform:translateY(100%)}to{transform:translateY(0)}}',
      '#mlb-cookie-banner .mlb-wrap{',
      '  max-width:1180px;margin:0 auto;',
      '  display:flex;flex-wrap:wrap;gap:14px 18px;',
      '  align-items:center;justify-content:space-between;',
      '}',
      '#mlb-cookie-banner .mlb-text{',
      '  flex:1 1 320px;font-size:13.5px;line-height:1.55;',
      '  color:#FFF8F0;margin:0;',
      '}',
      '#mlb-cookie-banner .mlb-text a{color:#F08399;text-decoration:underline;}',
      '#mlb-cookie-banner .mlb-actions{display:flex;gap:10px;flex-shrink:0;}',
      '#mlb-cookie-banner button{',
      '  font-family:inherit;font-size:13.5px;font-weight:600;',
      '  padding:10px 18px;border-radius:999px;cursor:pointer;',
      '  transition:background .15s ease,border-color .15s ease;',
      '}',
      '#mlb-cookie-banner .mlb-accept{background:#E63E5C;color:#fff;border:1px solid #E63E5C;}',
      '#mlb-cookie-banner .mlb-accept:hover{background:#C42D49;}',
      '#mlb-cookie-banner .mlb-refuse{background:#FFF8F0;color:#2A2A2A;border:1px solid #FFF8F0;}',
      '#mlb-cookie-banner .mlb-refuse:hover{background:#fff;}',
      '@media(max-width:520px){',
      '  #mlb-cookie-banner .mlb-actions{width:100%;}',
      '  #mlb-cookie-banner button{flex:1;}',
      '}',
    ].join('');
    document.head.appendChild(style);
  }

  function showBanner() {
    if (document.getElementById('mlb-cookie-banner')) return;
    ensureBannerStyles();

    var t = getTexts();
    var banner = document.createElement('div');
    banner.id = 'mlb-cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', t.aria);
    banner.innerHTML =
      '<div class="mlb-wrap">' +
      '  <p class="mlb-text">' +
      '    ' + t.text +
      '    <a href="' + t.policy + '">' + t.more + '</a>' +
      '  </p>' +
      '  <div class="mlb-actions">' +
      '    <button type="button" class="mlb-refuse">' + t.refuse + '</button>' +
      '    <button type="button" class="mlb-accept">' + t.accept + '</button>' +
      '  </div>' +
      '</div>';

    document.body.appendChild(banner);

    banner.querySelector('.mlb-accept').addEventListener('click', function () {
      setConsent('accepted');
      banner.remove();
    });
    banner.querySelector('.mlb-refuse').addEventListener('click', function () {
      setConsent('refused');
      banner.remove();
    });
  }

  // ---------- API publique (page politique de confidentialité) ----------
  window.resetCookieConsent = function () {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      /* silent */
    }
    showBanner();
    var t = getTexts();
    return {
      reset: true,
      mode: 'gated',
      note: window.__mylovelabTrackingLoaded ? t.noteLoaded : t.noteFresh,
    };
  };

  window.getCookieConsent = function () {
    return getConsent();
  };

  // ---------- Démarrage ----------
  function init() {
    var consent = getConsent();
    if (consent === 'accepted') {
      loadTracking();
    } else if (consent === 'refused') {
      // rien à charger
    } else {
      showBanner();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
