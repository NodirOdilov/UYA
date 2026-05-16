/**
 * Injects the global site footer before .bottom-nav (or before first body script if absent).
 * Runs synchronously so i18n can translate [data-i18n] on DOMContentLoaded.
 */
(function (global) {
  function buildFooterEl() {
    var footer = document.createElement('footer');
    footer.id = 'site-footer';
    footer.className = 'site-footer';
    footer.setAttribute('role', 'contentinfo');

    footer.innerHTML =
      '<div class="site-footer-main">' +
      '<div class="site-footer-inner">' +
      '<div class="sf-brand">' +
      '<a href="index.html" class="sf-logo" aria-label="Uya"><span class="sf-logo-mark">Uya</span></a>' +
      '<p class="sf-tagline" data-i18n="footer.tagline"></p>' +
      '<div class="sf-social" role="list">' +
      '<a href="https://t.me/uya_uz" class="sf-social-btn" target="_blank" rel="noopener noreferrer" role="listitem" data-i18n-aria="footer.social_telegram">' +
      '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0h-.056zm5.654 8.166c-.18 1.897-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.064-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.479.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>' +
      '</a>' +
      '<a href="privacy.html#social-networks" class="sf-social-btn" role="listitem" data-i18n-aria="footer.social_instagram">' +
      '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>' +
      '</a>' +
      '<a href="privacy.html#social-networks" class="sf-social-btn" role="listitem" data-i18n-aria="footer.social_youtube">' +
      '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/></svg>' +
      '</a>' +
      '</div>' +
      '</div>' +
      '<nav class="sf-col" aria-labelledby="sf-heading-explore">' +
      '<h4 id="sf-heading-explore" class="sf-heading" data-i18n="footer.col_explore"></h4>' +
      '<ul class="sf-links">' +
      '<li><a href="index.html" data-i18n="footer.link_home"></a></li>' +
      '<li><a href="search.html" data-i18n="footer.link_search"></a></li>' +
      '<li><a href="submit.html" data-i18n="footer.link_post"></a></li>' +
      '</ul>' +
      '</nav>' +
      '<nav class="sf-col" aria-labelledby="sf-heading-account">' +
      '<h4 id="sf-heading-account" class="sf-heading" data-i18n="footer.col_account"></h4>' +
      '<ul class="sf-links">' +
      '<li><a href="auth.html" data-i18n="footer.link_login"></a></li>' +
      '<li><a href="profile.html" data-i18n="footer.link_profile"></a></li>' +
      '<li><a href="profile.html#saved" data-i18n="footer.link_saved_hint"></a></li>' +
      '</ul>' +
      '</nav>' +
      '<nav class="sf-col" aria-labelledby="sf-heading-legal">' +
      '<h4 id="sf-heading-legal" class="sf-heading" data-i18n="footer.col_legal"></h4>' +
      '<ul class="sf-links">' +
      '<li><a href="terms.html" data-i18n="footer.link_terms"></a></li>' +
      '<li><a href="privacy.html" data-i18n="footer.link_privacy"></a></li>' +
      '<li><a href="cookies.html" data-i18n="footer.link_cookies"></a></li>' +
      '</ul>' +
      '</nav>' +
      '<div class="sf-col sf-contact">' +
      '<h4 class="sf-heading" data-i18n="footer.col_contact"></h4>' +
      '<a class="sf-mail" href="mailto:support@uya.uz">support@uya.uz</a>' +
      '<p class="sf-phone"><span data-i18n="footer.phone_display"></span></p>' +
      '<p class="sf-hours" data-i18n="footer.support_hours"></p>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '<div class="site-footer-bottom">' +
      '<div class="site-footer-bottom-inner">' +
      '<p class="sf-copy"><span data-i18n="footer.copyright"></span></p>' +
      '<div class="sf-developer">' +
      '<span class="sf-developer-label" data-i18n="footer.developed_by">Developer:</span>' +
      '<a class="sf-developer-link" href="https://github.com/NodirOdilov/Uya" target="_blank" rel="noopener noreferrer" aria-label="Uya on GitHub">' +
      '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.87-1.54-3.87-1.54-.52-1.32-1.27-1.67-1.27-1.67-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.68 1.25 3.34.96.1-.74.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.18-3.1-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.62 1.58.23 2.75.11 3.04.74.81 1.18 1.84 1.18 3.1 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.67.8.55C20.21 21.39 23.5 17.08 23.5 12 23.5 5.65 18.35.5 12 .5z"/></svg>' +
      '<span>Nodir Odilov</span>' +
      '</a>' +
      '</div>' +
      '<div class="sf-legal-inline">' +
      '<a href="privacy.html" data-i18n="footer.link_privacy_short"></a>' +
      '<span class="sf-dot" aria-hidden="true">·</span>' +
      '<a href="terms.html" data-i18n="footer.link_terms_short"></a>' +
      '</div>' +
      '</div>' +
      '</div>';

    return footer;
  }

  function insertSiteFooter() {
    if (document.getElementById('site-footer')) return;
    var footer = buildFooterEl();
    var bn = document.querySelector('.bottom-nav');
    if (bn && bn.parentNode) {
      bn.parentNode.insertBefore(footer, bn);
      return;
    }
    var scripts = document.body.querySelectorAll('script[src]');
    var first = scripts[0];
    if (first && first.parentNode === document.body) {
      first.parentNode.insertBefore(footer, first);
      return;
    }
    document.body.appendChild(footer);
  }

  insertSiteFooter();
})(typeof window !== 'undefined' ? window : this);
