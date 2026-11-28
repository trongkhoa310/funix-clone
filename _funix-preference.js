(() => {
  const key = 'funix.language';
  const vietnamese = /^\/vi(?:\/|$)/.test(location.pathname) || document.documentElement.lang === 'vi';
  const current = vietnamese ? 'vi' : 'en';

  let preferred;
  try { preferred = localStorage.getItem(key); } catch {}
  function remember(language) {
    preferred = language;
    try { localStorage.setItem(key, language); } catch {}
  }

  function alternate(language) {
    const link = document.querySelector(`link[rel="alternate"][hreflang="${language}"]`);
    if (!link || location.pathname.endsWith('/404.html')) return null;
    const url = new URL(link.href);
    if (url.origin !== location.origin) return url; // static clone: allow cross-origin alternate (original site)
    url.search = location.search;
    url.hash = location.hash;
    return url;
  }

  if (vietnamese) remember('vi');
  // Tắt tự chuyển hướng: link EN/VI luôn mở đúng trang được chọn (VI là trang chính).
  if (false && !vietnamese && preferred === 'vi' && !document.documentElement.hasAttribute('data-funix-url-language')) {
    const target = alternate('vi');
    if (target && target.href.split('#')[0] !== location.href.split('#')[0]) {
      location.replace(target);
      return;
    }
  }

  const bar = document.createElement('nav');
  bar.className = 'funix-language-header';
  bar.setAttribute('aria-label', vietnamese ? 'Ngôn ngữ' : 'Language');
  const status = document.createElement('span');
  status.className = 'funix-language-status';
  status.setAttribute('role', 'status');

  for (const [language, label, name] of [['en', 'EN', 'English'], ['vi', 'VI', 'Tiếng Việt']]) {
    const target = language === current ? new URL(location.href) : alternate(language);
    const control = document.createElement(target ? 'a' : 'button');
    if (target) control.href = target.href;
    else control.type = 'button';
    control.lang = language;
    control.setAttribute('aria-label', name);
    control.textContent = label;
    if (language === current) control.setAttribute('aria-current', 'page');
    control.addEventListener('click', (event) => {
      remember(language);
      if (!target || language === current) {
        event.preventDefault();
        status.textContent = target ? '' : 'Đã lưu tiếng Việt. Trang này chưa có bản dịch.';
      }
    });
    bar.append(control);
  }
  bar.prepend(status);
  const old = document.querySelector('.funix-lang');
  if (old) old.remove();
  const header = document.querySelector('header > .wrap.top:has(> a > img[src$="_funix-logo.png"])');
  // Webflow nav: đặt EN/VI cùng hàng với menu, ngay trước nút CTA.
  const navActions = document.querySelector('.nav_wrap .nav_action-container');
  if (navActions) {
    bar.classList.add('is-in-nav');
    navActions.prepend(bar);
  } else if (header) {
    header.append(bar);
    // Keep the server-rendered switch available when JavaScript is disabled.
    const fallback = header.querySelector('.links a[hreflang]');
    if (fallback) fallback.hidden = true;
  } else {
    document.body.prepend(bar);
  }
})();
