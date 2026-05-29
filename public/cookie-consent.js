/* MyLoveLab - Bandeau cookies + chargement conditionnel du tracking
 * Vanilla JS, partage entre les pages HTML statiques (landing, mentions, etc.)
 * et les pages Next.js (via <Script src="/cookie-consent.js" /> dans layout.tsx).
 *
 * ============================================================
 * ⚠️  TOGGLE PRINCIPAL — phase MVP vs phase publique
 * ============================================================
 * CONSENT_REQUIRED contrôle le comportement :
 *   - false (MVP, test avec amis) : Clarity + GA4 sont chargés
 *     IMMÉDIATEMENT pour tout le monde, pas de bandeau. Tous les
 *     visiteurs sont analysés. Toute la mécanique de consentement
 *     reste en place dans le code, juste désactivée.
 *   - true  (production / RGPD strict) : bandeau "Accepter/Refuser"
 *     à la 1re visite, tracking conditionnel, choix mémorisé.
 *
 * Pour réactiver le mode RGPD strict : passer à true et redéployer.
 * ============================================================
 */
(function () {
  'use strict';

  // ⬇⬇⬇  LE SEUL ENDROIT À MODIFIER POUR RÉACTIVER LE BANDEAU  ⬇⬇⬇
  var CONSENT_REQUIRED = false;
  // ⬆⬆⬆

  var STORAGE_KEY = 'mylovelab_cookie_consent';
  var CLARITY_ID = 'wu92rr32yp';
  var GA4_ID = 'G-CE0CDHM7KM';

  // Exposé pour permettre aux pages d'adapter leur UI (ex: politique-confidentialite)
  window.__mlbCookieMode = CONSENT_REQUIRED ? 'gated' : 'always-on';

  // ---------- Tracking loaders ----------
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
    window.gtag('config', GA4_ID);
  }

  function loadTracking() {
    if (window.__mylovelabTrackingLoaded) return;
    window.__mylovelabTrackingLoaded = true;
    try { loadClarity(); } catch (e) { /* silent */ }
    try { loadGA4(); } catch (e) { /* silent */ }
  }

  // ---------- Consent storage ----------
  function getConsent() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function setConsent(value) {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch (e) {
      /* silent */
    }
    if (value === 'accepted') {
      loadTracking();
    }
  }

  // ---------- Banner UI ----------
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
      '  padding:9px 18px;border-radius:999px;cursor:pointer;border:none;',
      '  transition:background .15s ease,border-color .15s ease;',
      '}',
      '#mlb-cookie-banner .mlb-accept{background:#E63E5C;color:#fff;}',
      '#mlb-cookie-banner .mlb-accept:hover{background:#C42D49;}',
      '#mlb-cookie-banner .mlb-refuse{background:transparent;color:#FFF8F0;border:1px solid rgba(255,255,255,.35);}',
      '#mlb-cookie-banner .mlb-refuse:hover{border-color:#FFF8F0;}',
      '@media(max-width:520px){',
      '  #mlb-cookie-banner .mlb-actions{width:100%;justify-content:flex-end;}',
      '}',
    ].join('');
    document.head.appendChild(style);
  }

  function showBanner() {
    if (document.getElementById('mlb-cookie-banner')) return;
    ensureBannerStyles();

    var banner = document.createElement('div');
    banner.id = 'mlb-cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Consentement aux cookies');
    banner.innerHTML =
      '<div class="mlb-wrap">' +
      '  <p class="mlb-text">' +
      '    On utilise des cookies pour mesurer l’audience du site et l’améliorer. Tu peux accepter ou refuser. ' +
      '    <a href="/politique-confidentialite">En savoir plus</a>' +
      '  </p>' +
      '  <div class="mlb-actions">' +
      '    <button type="button" class="mlb-refuse">Refuser</button>' +
      '    <button type="button" class="mlb-accept">Accepter</button>' +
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

  // ---------- Public API ----------
  // Permet de re-demander le consentement (utilisé sur la page politique-confidentialite)
  window.resetCookieConsent = function () {
    if (!CONSENT_REQUIRED) {
      // En mode MVP, le bandeau n'existe pas. On informe via la valeur de retour.
      return {
        reset: false,
        mode: 'always-on',
        note: "La gestion individuelle du consentement n’est pas activée dans la phase actuelle du site. Microsoft Clarity et Google Analytics 4 sont actifs pour tous les visiteurs afin d’améliorer le service.",
      };
    }
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      /* silent */
    }
    // Si on avait déjà chargé Clarity/GA4 dans cette session, ils restent en mémoire
    // jusqu'au prochain refresh. On informe l'utilisateur via le retour.
    showBanner();
    return {
      reset: true,
      mode: 'gated',
      note: 'Le bandeau cookies est à nouveau affiché. Si tu avais accepté précédemment, rafraîchis la page pour que Clarity et GA4 ne soient plus actifs.',
    };
  };

  // Permet aux pages de savoir l'état (utile pour afficher des messages)
  window.getCookieConsent = function () {
    return getConsent();
  };

  // ---------- Init ----------
  function init() {
    // Mode MVP : on charge le tracking direct, sans bandeau
    if (!CONSENT_REQUIRED) {
      loadTracking();
      return;
    }

    // Mode RGPD strict : on respecte le choix utilisateur
    var consent = getConsent();
    if (consent === 'accepted') {
      loadTracking();
    } else if (consent === 'refused') {
      // ne rien faire
    } else {
      // pas encore de choix → bandeau
      showBanner();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
