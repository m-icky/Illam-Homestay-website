/**
 * ILLAM HOMESTAY: Site interactions
 * ------------------------------------------------------------------
 * Vanilla JavaScript (ES2020), no dependencies.
 * Every feature is a self-contained init function. They run in order,
 * and an error in one never stops the others.
 *
 * Real-world details (contact, location, facilities) come from
 * js/config.js. They are always inserted with textContent / DOM APIs,
 * never as raw HTML.
 */
(() => {
  'use strict';

  /* ------------------------------------------------------------------
     Shared helpers
     ------------------------------------------------------------------ */
  const CONFIG = window.ILLAM_CONFIG || {};
  const SHOW_PLACEHOLDERS = CONFIG.showPlaceholders !== false;
  const root = document.documentElement;

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const media = (query) => window.matchMedia(query);
  const onMediaChange = (mql, fn) => (mql.addEventListener ? mql.addEventListener('change', fn) : mql.addListener(fn));
  const str = (value) => (typeof value === 'string' ? value.trim() : '');

  const reducedMotion = media('(prefers-reduced-motion: reduce)');
  const finePointer = media('(hover: hover) and (pointer: fine)');
  const desktop = media('(min-width: 1024px)');

  /** Create an element. `text` sets textContent; other keys become attributes. */
  const el = (tag, props = {}, children = []) => {
    const node = document.createElement(tag);
    Object.entries(props).forEach(([key, value]) => {
      if (value === undefined || value === null || value === false) return;
      if (key === 'text') node.textContent = value;
      else if (key === 'class') node.className = value;
      else node.setAttribute(key, value === true ? '' : value);
    });
    children.forEach((child) => child && node.append(child));
    return node;
  };

  const newTabHint = () => el('span', { class: 'sr-only', text: ' (opens in a new tab)' });

  /* ------------------------------------------------------------------
     Contact & location data, validated once
     ------------------------------------------------------------------ */
  const contact = (() => {
    const c = CONFIG.contact || {};
    const loc = CONFIG.location || {};
    const addr = loc.address || {};

    const whatsapp = str(c.whatsapp).replace(/\D/g, '');
    const phones = (Array.isArray(c.phone) ? c.phone : [c.phone])
      .map(str)
      .filter((number) => number.replace(/\D/g, '').length >= 6);
    const email = str(c.email);

    const isNumber = (v) => v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v));
    const hasCoords = isNumber(loc.latitude) && isNumber(loc.longitude);
    const lat = hasCoords ? Number(loc.latitude) : null;
    const lng = hasCoords ? Number(loc.longitude) : null;
    const query = hasCoords ? `${lat},${lng}` : str(loc.mapsQuery);

    const streetLines = (Array.isArray(addr.street) ? addr.street : [addr.street]).map(str).filter(Boolean);
    const address = {
      street: streetLines.join(', '),
      landmark: str(addr.landmark),
      locality: str(addr.locality),
      district: str(addr.district),
      region: str(addr.region),
      postalCode: str(addr.postalCode),
      country: str(addr.country),
    };
    const hasAddress = Boolean(address.street || address.locality);
    // Indian style: street lines, landmark, "Town – PIN", "State, Country"
    const town = [address.locality, address.district].filter(Boolean).join(', ');
    const addressLines = hasAddress
      ? [
        ...streetLines,
        address.landmark,
        [town, address.postalCode].filter(Boolean).join(' – '),
        [address.region, address.country].filter(Boolean).join(', '),
      ].filter(Boolean)
      : [];

    const mapsLinkRaw = str(loc.mapsLink);
    const embedRaw = str(loc.mapEmbedUrl);
    const encoded = encodeURIComponent(query);

    return {
      whatsapp: whatsapp.length >= 8 && whatsapp.length <= 15 ? whatsapp : '',
      phone: phones[0] || '',
      phones,
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : '',
      address,
      hasAddress,
      addressLines,
      hasCoords,
      lat,
      lng,
      query,
      directions: query ? `https://www.google.com/maps/dir/?api=1&destination=${encoded}` : '',
      mapsLink: /^https:\/\//i.test(mapsLinkRaw) ? mapsLinkRaw : (query ? `https://www.google.com/maps/search/?api=1&query=${encoded}` : ''),
      embed: /^https:\/\/www\.google\.com\/maps\/embed/i.test(embedRaw) ? embedRaw : (query ? `https://www.google.com/maps?q=${encoded}&z=15&output=embed` : ''),
      nearby: Array.isArray(loc.nearby) ? loc.nearby.filter((n) => n && str(n.name)) : [],
      social: Object.entries(CONFIG.social || {})
        .map(([key, url]) => [key, str(url)])
        .filter(([, url]) => /^https:\/\//i.test(url)),
    };
  })();

  const telHref = (number) => `tel:${number.replace(/[^\d+]/g, '')}`;
  const whatsappHref = (text) => `https://wa.me/${contact.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
  const formatIntl = (digits) => (digits.length > 10
    ? `+${digits.slice(0, digits.length - 10)} ${digits.slice(-10, -5)} ${digits.slice(-5)}`
    : `+${digits}`);

  /* ------------------------------------------------------------------
     1. Page-load animation
     ------------------------------------------------------------------ */
  function initPreloader() {
    const preloader = $('.preloader');
    const reveal = () => {
      root.classList.add('is-ready');
      try { sessionStorage.setItem('illam-visited', '1'); } catch (_) { /* storage unavailable */ }
      if (preloader) window.setTimeout(() => preloader.remove(), 1700);
    };

    if (!preloader || root.classList.contains('no-preloader') || reducedMotion.matches) {
      reveal();
      return;
    }

    const hero = $('.hero__image');
    const heroReady = hero && !hero.complete
      ? new Promise((resolve) => {
        hero.addEventListener('load', resolve, { once: true });
        hero.addEventListener('error', resolve, { once: true });
      })
      : Promise.resolve();
    const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    const minimum = new Promise((resolve) => window.setTimeout(resolve, Math.max(0, 1000 - performance.now())));
    const maximum = new Promise((resolve) => window.setTimeout(resolve, 2400));

    Promise.race([Promise.all([heroReady, fontsReady, minimum]), maximum]).then(reveal, reveal);
  }

  /* ------------------------------------------------------------------
     2. Contact details (phone, WhatsApp, email, address, socials)
     ------------------------------------------------------------------ */
  function initContactBindings() {
    const renderers = {
      phone: (node) => {
        if (!contact.phones.length) return null;
        const fragment = document.createDocumentFragment();
        contact.phones.forEach((number, i) => {
          if (i) fragment.append(el('br'));
          fragment.append(el('a', { href: telHref(number), text: `${node.dataset.prefix || ''}${number}` }));
        });
        return fragment;
      },
      whatsapp: (node) => contact.whatsapp && el('a', {
        href: whatsappHref('Hello Illam Homestay, I would like to enquire about a stay.'),
        target: '_blank',
        rel: 'noopener',
        text: `${node.dataset.prefix || ''}${formatIntl(contact.whatsapp)}`,
      }, [newTabHint()]),
      // <wbr> lets a long address wrap before the "@" on narrow screens, not mid-word.
      email: () => {
        if (!contact.email) return null;
        const at = contact.email.indexOf('@');
        return el('a', { href: `mailto:${contact.email}` }, [contact.email.slice(0, at), el('wbr'), contact.email.slice(at)]);
      },
      address: () => {
        if (!contact.hasAddress) return null;
        const fragment = document.createDocumentFragment();
        contact.addressLines.forEach((line, i) => {
          if (i) fragment.append(el('br'));
          fragment.append(line);
        });
        return fragment;
      },
      maps: () => contact.mapsLink && el('a', { href: contact.mapsLink, target: '_blank', rel: 'noopener', text: 'Open in Google Maps' }, [newTabHint()]),
    };

    $$('[data-contact]').forEach((node) => {
      const render = renderers[node.dataset.contact];
      const content = render ? render(node) : null;
      if (content) node.replaceChildren(content);
      else if (!SHOW_PLACEHOLDERS) node.closest('[data-contact-wrap]')?.setAttribute('hidden', '');
    });

    // WhatsApp buttons: <a data-whatsapp="Pre-filled message" hidden>
    $$('a[data-whatsapp]').forEach((link) => {
      if (!contact.whatsapp) return;
      link.href = whatsappHref(link.dataset.whatsapp || 'Hello Illam Homestay, I would like to enquire about a stay.');
      link.target = '_blank';
      link.rel = 'noopener';
      link.append(newTabHint());
      link.hidden = false;
    });

    const socialList = $('[data-social]');
    if (socialList) {
      const labels = { instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube', tripadvisor: 'Tripadvisor' };
      if (contact.social.length) {
        socialList.replaceChildren(...contact.social.map(([key, url]) => el('li', {}, [
          el('a', { href: url, target: '_blank', rel: 'noopener me', text: labels[key] || key }, [newTabHint()]),
        ])));
      } else if (!SHOW_PLACEHOLDERS) {
        $('[data-social-wrap]')?.setAttribute('hidden', '');
      }
    }
  }

  /* ------------------------------------------------------------------
     3. Facilities (rendered from config; unconfirmed items are tagged)
     ------------------------------------------------------------------ */
  const ICONS = {
    ac: '<rect x="5" y="8" width="30" height="12" rx="1.5"/><path d="M9 16h22"/><path d="M12 25c0 2.2-1.6 3.2-1.6 5.5M20 25v6.5M28 25c0 2.2 1.6 3.2 1.6 5.5"/>',
    linen: '<path d="M6 31h28M8 31v-5h24v5M10 26v-5h20v5M12 21v-5h16v5"/><path d="M20 16c0-3.5 2.6-6.5 7-7-0.4 4.2-3 7-7 7Z"/>',
    shower: '<path d="M8 34V10a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v3"/><path d="M14 18a6 6 0 0 1 12 0Z"/><path d="M16 22v2M20 22v4M24 22v2M18 28v2M22 28v2"/>',
    hotwater: '<path d="M20 6s-9 10-9 17a9 9 0 0 0 18 0c0-7-9-17-9-17Z"/><path d="M16 24a4 4 0 0 0 4 4"/>',
    wardrobe: '<rect x="9" y="5" width="22" height="28" rx="1"/><path d="M20 5v28M17 17v4M23 17v4M11 33v2.5M29 33v2.5"/>',
    lounge: '<path d="M8 22v-6a3 3 0 0 1 3-3h18a3 3 0 0 1 3 3v6"/><path d="M5 23a2.5 2.5 0 0 1 5 0v3h20v-3a2.5 2.5 0 0 1 5 0v7H5Z"/><path d="M8 30v3M32 30v3"/>',
    dining: '<circle cx="20" cy="20" r="7.5"/><path d="M8 7v7a2 2 0 0 0 4 0V7M10 14v19"/><path d="M32 7c-2.5 1.5-3.5 4.5-3.5 9H32v17"/>',
    parking: '<path d="M4 15 20 6l16 9"/><path d="M10 31v-5l2.5-6h15l2.5 6v5Z"/><path d="M10 31v2.5M30 31v2.5M13.5 27h2M24.5 27h2"/>',
    wifi: '<path d="M6 16a20 20 0 0 1 28 0M10.5 21a13.5 13.5 0 0 1 19 0M15 26a7 7 0 0 1 10 0"/><circle cx="20" cy="31" r="1.3"/>',
    fan: '<path d="M20 5v8"/><circle cx="20" cy="16" r="3"/><path d="M17 16H6c0 2 2 3.2 4 3.2h7M23 16h11c0 2-2 3.2-4 3.2h-7M20 19v5"/>',
    kitchen: '<path d="M8 18h24v10a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5Z"/><path d="M4 20h4M32 20h4M15 18v-1.5a5 5 0 0 1 10 0V18"/><path d="M15 10c0-1.5 1-2 1-3.5M20 10c0-1.5 1-2 1-3.5M25 10c0-1.5 1-2 1-3.5"/>',
    tv: '<rect x="5" y="8" width="30" height="20" rx="1.5"/><path d="M14 33h12M20 28v5"/>',
    breakfast: '<path d="M8 16h20v8a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8Z"/><path d="M28 18h2a4 4 0 0 1 0 8h-2.5"/><path d="M14 7c0 2 2 2 2 4M20 7c0 2 2 2 2 4M6 35h24"/>',
    garden: '<path d="M8 32C8 18 18 8 33 7c0 15-10 25-24 25Z"/><path d="M8 32 22 18"/>',
    power: '<path d="M22 5 10 22h9l-2 13 12-17h-9Z"/>',
    key: '<circle cx="13" cy="20" r="6"/><path d="M19 20h16M30 20v5M35 20v4"/>',
    leaf: '<path d="M8 32C8 18 18 8 33 7c0 15-10 25-24 25Z"/><path d="M8 32 22 18"/>',
    bed: '<path d="M5 31V9M5 25h30v6M35 31v-9a4 4 0 0 0-4-4H17v7"/><circle cx="11" cy="20" r="3"/>',
    kettle: '<path d="M9 33h22"/><path d="M12 33l1.6-14h12.8L28 33"/><path d="M13.6 21 8 16.5V21l4.8 4"/><path d="M15 19c0-4 2.2-6.5 5-6.5s5 2.5 5 6.5"/><path d="M19 12.5V10h2v2.5"/>',
  };

  const facilityIcon = (name) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 40 40');
    svg.setAttribute('class', 'facility__icon');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.innerHTML = ICONS[name] || ICONS.leaf; // trusted, static markup from ICONS
    return svg;
  };

  function initFacilities() {
    const list = $('[data-facilities]');
    if (!list) return;

    const all = Array.isArray(CONFIG.facilities) ? CONFIG.facilities : [];
    const items = all.filter((f) => f && str(f.title) && (f.confirmed === true || SHOW_PLACEHOLDERS));

    if (!items.length) {
      if (SHOW_PLACEHOLDERS) {
        list.append(el('li', { class: 'facilities__empty' }, [
          el('span', { class: 'placeholder', text: 'Facilities will be listed here once confirmed by the hosts' }),
        ]));
      } else {
        $('[data-facilities-section]')?.setAttribute('hidden', '');
        $$('[data-facilities-link]').forEach((item) => item.setAttribute('hidden', ''));
      }
      return;
    }

    const fragment = document.createDocumentFragment();
    items.forEach((facility, i) => {
      const item = el('li', { class: 'facility', 'data-reveal': true });
      item.style.setProperty('--delay', `${(i % 4) * 0.08}s`);
      item.append(facilityIcon(str(facility.icon)), el('h3', { class: 'facility__title', text: str(facility.title) }));
      if (str(facility.description)) item.append(el('p', { class: 'facility__text', text: str(facility.description) }));
      if (facility.confirmed !== true) item.append(el('span', { class: 'facility__tag', text: 'To be confirmed' }));
      fragment.append(item);
    });
    list.append(fragment);

    if (items.some((f) => f.confirmed !== true)) $('[data-facilities-note]')?.removeAttribute('hidden');
  }

  /* ------------------------------------------------------------------
     4. Location: directions, nearby places and a lazily loaded map
     ------------------------------------------------------------------ */
  function initLocation() {
    const directions = $('[data-directions]');
    const mapsLink = $('[data-maps-link]');
    const directionsPlaceholder = $('[data-directions-placeholder]');

    if (contact.directions && directions) {
      directions.href = contact.directions;
      directions.append(newTabHint());
      directions.hidden = false;
    }
    if (contact.mapsLink && mapsLink) {
      mapsLink.href = contact.mapsLink;
      mapsLink.append(newTabHint());
      mapsLink.hidden = false;
    }
    if (contact.directions || contact.mapsLink || !SHOW_PLACEHOLDERS) directionsPlaceholder?.remove();

    const nearby = $('[data-nearby]');
    if (nearby) {
      if (contact.nearby.length) {
        const list = el('ul', { class: 'nearby-list' });
        contact.nearby.forEach((place) => {
          list.append(el('li', {}, [
            el('span', { text: str(place.name) }),
            str(place.distance) ? el('span', { class: 'nearby-list__distance', text: str(place.distance) }) : null,
          ]));
        });
        nearby.replaceChildren(list);
      } else if (!SHOW_PLACEHOLDERS) {
        nearby.closest('[data-contact-wrap]')?.setAttribute('hidden', '');
      }
    }

    const frame = $('[data-map]');
    if (!frame) return;

    if (!contact.embed) {
      // Nothing verified to show: hide the whole section on the live site.
      if (!SHOW_PLACEHOLDERS && !contact.hasAddress && !contact.nearby.length) {
        $('#location')?.setAttribute('hidden', '');
        $$('a[href="#location"]').forEach((link) => link.closest('li')?.setAttribute('hidden', ''));
      }
      return;
    }

    const placeholder = $('[data-map-placeholder]', frame);
    if (placeholder) {
      $('.map-placeholder__title', placeholder).textContent = 'Loading map…';
      $('.map-placeholder__text', placeholder)?.remove();
    }

    const loadMap = () => {
      const iframe = el('iframe', {
        src: contact.embed,
        title: 'Map showing the location of Illam Homestay',
        loading: 'lazy',
        referrerpolicy: 'no-referrer-when-downgrade',
        allowfullscreen: true,
      });
      iframe.addEventListener('load', () => placeholder?.remove(), { once: true });
      frame.append(iframe);
    };

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          loadMap();
        }
      }, { rootMargin: '400px 0px' });
      observer.observe(frame);
    } else {
      loadMap();
    }
  }

  /* ------------------------------------------------------------------
     5. Structured data: enrich the LodgingBusiness schema with verified details
     ------------------------------------------------------------------ */
  function initStructuredData() {
    const node = $('#structured-data');
    if (!node) return;

    let data;
    try { data = JSON.parse(node.textContent); } catch (_) { return; }

    const base = str(CONFIG.site && CONFIG.site.url) || `${window.location.origin}/`;
    const absolute = (path) => {
      try { return new URL(path, base).href; } catch (_) { return path; }
    };

    data.url = absolute('./');
    data.logo = absolute('assets/images/logo.png');
    data.image = [
      'assets/images/hero-image.jpg',
      'assets/images/og-image.jpg',
      ...$$('[data-gallery] .g-link').slice(1, 6).map((link) => link.getAttribute('href')),
    ].map(absolute);

    if (contact.phone) data.telephone = contact.phone;
    if (contact.email) data.email = contact.email;

    const a = contact.address;
    const postal = { '@type': 'PostalAddress' };
    if (a.street) postal.streetAddress = [a.street, a.landmark].filter(Boolean).join(', ');
    if (a.locality) postal.addressLocality = a.locality;
    if (a.region) postal.addressRegion = a.region;
    if (a.postalCode) postal.postalCode = a.postalCode;
    if (a.country) postal.addressCountry = /^india$/i.test(a.country) ? 'IN' : a.country;
    data.address = postal;

    if (contact.hasCoords) data.geo = { '@type': 'GeoCoordinates', latitude: contact.lat, longitude: contact.lng };
    if (contact.mapsLink) data.hasMap = contact.mapsLink;
    if (contact.social.length) data.sameAs = contact.social.map(([, url]) => url);

    const confirmed = (Array.isArray(CONFIG.facilities) ? CONFIG.facilities : []).filter((f) => f && f.confirmed === true && str(f.title));
    if (confirmed.length) {
      data.amenityFeature = confirmed.map((f) => ({ '@type': 'LocationFeatureSpecification', name: str(f.title), value: true }));
    }

    node.textContent = JSON.stringify(data, null, 2);
  }

  /* ------------------------------------------------------------------
     6. Header: scroll state, colour theme per section, active link
     ------------------------------------------------------------------ */
  function initHeader() {
    const header = $('[data-header]');
    if (!header) return;

    const sections = $$('[data-nav-theme]');
    const navLinks = $$('[data-nav-link]');
    const menuLinks = $$('.mobile-menu__link');
    let ticking = false;
    let currentTheme = '';
    let currentTarget = '';

    const update = () => {
      ticking = false;
      const scrollY = window.scrollY;
      const probe = header.offsetHeight / 2;
      const middle = window.innerHeight * 0.42;
      let theme = 'light';
      let target = 'home';

      for (const section of sections) {
        if (section.hidden) continue;
        const rect = section.getBoundingClientRect();
        if (rect.top <= probe && rect.bottom > probe) theme = section.dataset.navTheme;
        if (rect.top <= middle && rect.bottom > middle && section.dataset.navTarget) target = section.dataset.navTarget;
      }
      if (theme === 'hero') theme = scrollY > 8 ? 'dark' : 'hero';

      header.classList.toggle('is-scrolled', scrollY > 8);

      if (theme !== currentTheme) {
        currentTheme = theme;
        header.dataset.theme = theme;
      }
      if (target !== currentTarget) {
        currentTarget = target;
        navLinks.forEach((link) => {
          const active = link.dataset.navLink === target;
          link.classList.toggle('is-active', active);
          if (active) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
        menuLinks.forEach((link) => link.classList.toggle('is-active', link.getAttribute('href') === `#${target}`));
      }
    };

    const requestUpdate = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
    update();
  }

  /* ------------------------------------------------------------------
     7. Mobile menu: open/close, focus trap, scroll lock
     ------------------------------------------------------------------ */
  function initMobileMenu() {
    const toggle = $('[data-menu-toggle]');
    const menu = $('[data-mobile-menu]');
    if (!toggle || !menu) return;

    let isOpen = false;
    let returnFocus = null;

    const focusable = () => [toggle, ...$$('a[href], button:not([disabled])', menu)]
      .filter((node) => !node.closest('[hidden]'));

    const setOpen = (open, { restoreFocus = true } = {}) => {
      if (open === isOpen) return;
      isOpen = open;
      menu.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      root.classList.toggle('menu-open', open);
      root.classList.toggle('scroll-locked', open);

      if (open) {
        returnFocus = document.activeElement;
        window.requestAnimationFrame(() => $('a[href]', menu)?.focus({ preventScroll: true }));
      } else if (restoreFocus) {
        const target = returnFocus && returnFocus !== document.body && document.contains(returnFocus) ? returnFocus : toggle;
        target.focus({ preventScroll: true });
      }
    };

    toggle.addEventListener('click', () => setOpen(!isOpen));

    menu.addEventListener('click', (event) => {
      if (event.target.closest('a[href^="#"]')) setOpen(false, { restoreFocus: false });
    });

    document.addEventListener('keydown', (event) => {
      if (!isOpen) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key === 'Tab') {
        const items = focusable();
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    onMediaChange(desktop, (event) => {
      if (event.matches) setOpen(false, { restoreFocus: false });
    });
  }

  /* ------------------------------------------------------------------
     8. In-page links: move keyboard focus to the target section
        (CSS scroll-behavior handles the smooth scrolling)
     ------------------------------------------------------------------ */
  function initAnchors() {
    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey) return;
      const id = link.getAttribute('href').slice(1);
      const target = id && document.getElementById(id);
      if (!target) return;
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  }

  /* ------------------------------------------------------------------
     9. Scroll-triggered reveals
     ------------------------------------------------------------------ */
  function initReveal() {
    const items = $$('[data-reveal]');
    if (!items.length) return;

    if (!('IntersectionObserver' in window) || reducedMotion.matches) {
      items.forEach((node) => node.classList.add('is-revealed'));
      return;
    }

    $$('[data-gallery] > .g-item').forEach((node, i) => node.style.setProperty('--delay', `${(i % 3) * 0.08}s`));

    // Clip-path reveals start fully clipped, and IntersectionObserver honours the
    // target's own clip-path, so those are observed through their (unclipped) parent.
    const targets = new Map();
    items.forEach((node) => {
      const watched = node.dataset.reveal === 'image' && node.parentElement ? node.parentElement : node;
      if (!targets.has(watched)) targets.set(watched, []);
      targets.get(watched).push(node);
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        targets.get(entry.target)?.forEach((node) => node.classList.add('is-revealed'));
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    targets.forEach((_, watched) => observer.observe(watched));
  }

  /* ------------------------------------------------------------------
     10. Parallax (desktop, fine pointer, motion allowed)
     ------------------------------------------------------------------ */
  function initParallax() {
    const layers = $$('[data-parallax]');
    if (!layers.length || !('IntersectionObserver' in window)) return;

    const visible = new Set();
    let enabled = false;
    let ticking = false;

    const update = () => {
      ticking = false;
      if (!enabled) return;
      const viewport = window.innerHeight;
      // Read all positions first, then write, to avoid layout thrashing
      const offsets = Array.from(visible, (layer) => {
        const rect = layer.parentElement.getBoundingClientRect();
        const speed = parseFloat(layer.dataset.parallax) || 0.1;
        return [layer, -((rect.top + rect.height / 2) - viewport / 2) * speed];
      });
      offsets.forEach(([layer, y]) => { layer.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`; });
    };

    const requestUpdate = () => {
      if (enabled && !ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => (entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target)));
      requestUpdate();
    }, { rootMargin: '120px 0px' });

    const evaluate = () => {
      enabled = desktop.matches && finePointer.matches && !reducedMotion.matches;
      if (enabled) requestUpdate();
      else layers.forEach((layer) => { layer.style.transform = ''; });
    };

    layers.forEach((layer) => observer.observe(layer));
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
    [desktop, finePointer, reducedMotion].forEach((mql) => onMediaChange(mql, evaluate));
    evaluate();
  }

  /* Pause the hero's endless background drift while it is off-screen */
  function initHeroMotion() {
    const hero = $('.hero');
    if (!hero || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(([entry]) => {
      hero.classList.toggle('is-offscreen', !entry.isIntersecting);
    }).observe(hero);
  }

  /* ------------------------------------------------------------------
     11. Gallery lightbox (native <dialog>: focus trap, Esc, inert page)
     ------------------------------------------------------------------ */
  function initLightbox() {
    const dialog = $('[data-lightbox]');
    const links = $$('[data-gallery] .g-link');
    // Without <dialog> support, links simply open the full-size photo.
    if (!dialog || !links.length || typeof dialog.showModal !== 'function') return;

    const image = $('[data-lb-img]', dialog);
    const source = $('[data-lb-source]', dialog);
    const stage = $('[data-lb-stage]', dialog);
    const current = $('[data-lb-current]', dialog);
    const total = $('[data-lb-total]', dialog);
    const category = $('[data-lb-category]', dialog);
    const caption = $('[data-lb-caption]', dialog);

    const items = links.map((link) => {
      const picture = link.querySelector('picture');
      const webp = picture?.querySelector('source');
      const img = picture?.querySelector('img');
      return {
        webp: webp ? webp.getAttribute('srcset') : '',
        jpg: img ? img.getAttribute('srcset') : '',
        src: link.getAttribute('href'),
        alt: img ? img.getAttribute('alt') : '',
        category: link.dataset.category || '',
        caption: link.dataset.caption || '',
      };
    });

    const pad = (n) => String(n).padStart(2, '0');
    const wrap = (i) => (i + items.length) % items.length;
    let index = 0;
    let trigger = null;
    let sequence = 0;
    let suppressClick = false;

    total.textContent = pad(items.length);

    const preload = (i) => {
      const item = items[wrap(i)];
      const img = new Image();
      img.sizes = '100vw';
      img.srcset = item.webp || item.jpg;
    };

    const apply = (item) => {
      source.sizes = '100vw';
      source.srcset = item.webp;
      image.sizes = '100vw';
      image.srcset = item.jpg;
      image.src = item.src;
      image.alt = item.alt;
      current.textContent = pad(index + 1);
      category.textContent = item.category;
      caption.textContent = item.caption;
    };

    const show = (i, direction = 0) => {
      index = wrap(i);
      const item = items[index];
      const token = ++sequence;

      if (!direction || reducedMotion.matches) {
        apply(item);
        return;
      }

      image.style.setProperty('--dir', direction);
      image.classList.remove('is-entering');
      image.classList.add('is-leaving');

      window.setTimeout(() => {
        if (token !== sequence) return;
        apply(item);
        image.classList.remove('is-leaving');
        image.classList.add('is-entering');
        const enter = () => window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
          if (token === sequence) image.classList.remove('is-entering');
        }));
        if (image.complete) enter();
        else {
          image.addEventListener('load', enter, { once: true });
          image.addEventListener('error', enter, { once: true });
        }
      }, 230);

      preload(index + direction);
    };

    const open = (i, link) => {
      trigger = link;
      show(i);
      dialog.showModal();
      root.classList.add('scroll-locked');
      document.dispatchEvent(new CustomEvent('illam:lightbox-open', { detail: { dialog } }));
      window.requestAnimationFrame(() => dialog.classList.add('is-visible'));
      preload(i + 1);
      preload(i - 1);
    };

    const close = () => {
      if (!dialog.open) return;
      dialog.classList.remove('is-visible');
      if (reducedMotion.matches) dialog.close();
      else window.setTimeout(() => dialog.open && dialog.close(), 320);
    };

    dialog.addEventListener('close', () => {
      dialog.classList.remove('is-visible');
      root.classList.remove('scroll-locked');
      document.dispatchEvent(new CustomEvent('illam:lightbox-close'));
      trigger?.focus({ preventScroll: true });
    });

    // Escape: run the animated close instead of the instant default
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      close();
    });

    links.forEach((link, i) => {
      link.addEventListener('click', (event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        open(i, link);
      });
    });

    $('[data-lb-prev]', dialog).addEventListener('click', () => show(index - 1, -1));
    $('[data-lb-next]', dialog).addEventListener('click', () => show(index + 1, 1));
    $('[data-lb-close]', dialog).addEventListener('click', close);

    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        show(index + 1, 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        show(index - 1, -1);
      }
    });

    // Clicking the empty area around the photo closes the viewer
    dialog.addEventListener('click', (event) => {
      if (suppressClick) return;
      if (event.target === dialog || event.target === stage || event.target.classList.contains('lightbox__figure')) close();
    });

    // Touch swipe
    let startX = 0;
    let startY = 0;
    let tracking = false;
    stage.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse') return;
      tracking = true;
      startX = event.clientX;
      startY = event.clientY;
    });
    stage.addEventListener('pointerup', (event) => {
      if (!tracking) return;
      tracking = false;
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        suppressClick = true;
        window.setTimeout(() => { suppressClick = false; }, 350);
        const direction = dx < 0 ? 1 : -1;
        show(index + direction, direction);
      }
    });
    stage.addEventListener('pointercancel', () => { tracking = false; });
  }

  /* ------------------------------------------------------------------
     12. Nearby attractions: an endless carousel
         It drifts slowly and stops on hover, on keyboard focus and with
         the Pause button. It can also be dragged, swiped or scrolled
         sideways. Without JavaScript, or when reduced motion is requested,
         it stays a plain row that scrolls natively.
     ------------------------------------------------------------------ */
  function initCarousel() {
    const carousel = $('[data-carousel]');
    if (!carousel || reducedMotion.matches) return;

    const viewport = $('[data-carousel-viewport]', carousel);
    const track = $('[data-carousel-track]', carousel);
    const list = $('[data-carousel-list]', carousel);
    const toggle = $('[data-carousel-toggle]', carousel);
    const toggleLabel = toggle && $('[data-carousel-toggle-label]', toggle);
    if (!viewport || !track || !list || list.children.length < 2) return;

    // A second copy of the list makes the loop seamless. It is hidden from
    // screen readers and the tab order, but its cards stay clickable.
    const copy = list.cloneNode(true);
    copy.removeAttribute('data-carousel-list');
    copy.setAttribute('aria-hidden', 'true');
    $$('a', copy).forEach((link) => link.setAttribute('tabindex', '-1'));
    $$('[id]', copy).forEach((node) => node.removeAttribute('id'));
    track.append(copy);
    carousel.classList.add('is-enhanced');

    const SPEED = 0.032;  // drift speed in px per ms (about 32px a second)
    let x = 0;            // how far the track has moved left, in px
    let span = 0;         // width of one copy of the list, in px
    let gap = 0;          // space between cards, in px
    let speed = 0;        // current drift speed; eases in and out
    let velocity = 0;     // momentum left over from a swipe, in px per ms
    let target = null;    // offset to glide to when a card receives keyboard focus
    let frame = 0;
    let last = 0;
    const state = { visible: false, hover: false, focus: false, paused: false, dragging: false, resting: false };

    const drifting = () => state.visible && !state.hover && !state.focus && !state.paused
      && !state.dragging && !state.resting && !reducedMotion.matches;
    const busy = () => drifting() || speed > 0 || velocity !== 0 || target !== null;
    const isKeyboardFocus = (node) => {
      try { return node.matches(':focus-visible'); } catch (_) { return true; }
    };

    const setFocus = (focused) => {
      state.focus = focused;
      carousel.classList.toggle('is-focused', focused);
    };

    const render = () => {
      // Stay within one copy of the list, except while a focused card has to stay in view
      if (span && !state.focus) x = ((x % span) + span) % span;
      track.style.transform = `translate3d(${(-x).toFixed(2)}px, 0, 0)`;
    };

    // The animation loop runs only while something is moving, then stops.
    const tick = (now) => {
      const dt = Math.min(now - last, 50);
      last = now;
      if (target !== null) {
        x += (target - x) * Math.min(1, dt / 110);
        if (Math.abs(target - x) < 0.5) { x = target; target = null; }
      } else if (velocity) {
        x += velocity * dt;
        velocity *= 0.996 ** dt;
        if (Math.abs(velocity) < 0.02) velocity = 0;
      }
      const goal = drifting() ? SPEED : 0;
      speed += (goal - speed) * Math.min(1, dt / 220);
      if (!goal && speed < 0.001) speed = 0;
      x += speed * dt;
      render();
      frame = busy() ? window.requestAnimationFrame(tick) : 0;
    };

    const start = () => {
      if (frame || !busy()) return;
      last = performance.now();
      frame = window.requestAnimationFrame(tick);
    };

    const measure = () => {
      const progress = span ? x / span : null;
      gap = parseFloat(getComputedStyle(list).columnGap) || 0;
      span = list.getBoundingClientRect().width;
      if (progress === null) {
        // Begin with a card lined up under the heading and the previous one peeking in
        const heading = $('.container', carousel.closest('section') || document);
        const edge = heading ? heading.getBoundingClientRect().left - viewport.getBoundingClientRect().left : 0;
        x = span - edge;
      } else {
        x = progress * span;
      }
      render();
    };

    /* Hover (mouse only) */
    viewport.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') state.hover = true;
    });
    viewport.addEventListener('pointerleave', (event) => {
      if (event.pointerType !== 'mouse') return;
      state.hover = false;
      start();
    });

    /* Keyboard: stop, and glide the focused card fully into view */
    list.addEventListener('focusin', (event) => {
      const card = event.target.closest('.place');
      if (!card || !isKeyboardFocus(event.target)) return;
      setFocus(true);
      speed = 0;
      velocity = 0;
      viewport.scrollLeft = 0;
      const view = viewport.getBoundingClientRect();
      const box = card.getBoundingClientRect();
      const pos = box.left - view.left + x;                          // the card's place on the track
      const hi = pos - gap;                                           // card at the left edge
      const lo = Math.min(hi, pos + box.width + gap - view.width);    // card at the right edge
      const clamp = (value) => Math.min(Math.max(value, lo), hi);
      // The strip repeats, so start from whichever identical-looking offset is nearest
      let from = x;
      [x - span, x + span].forEach((option) => {
        if (option < -gap || option > 2 * span - view.width) return;
        if (Math.abs(clamp(option) - option) < Math.abs(clamp(from) - from)) from = option;
      });
      x = from;
      if (clamp(x) !== x) target = clamp(x);
      render();
      start();
    });
    list.addEventListener('focusout', (event) => {
      if (list.contains(event.relatedTarget)) return;
      setFocus(false);
      start();
    });

    /* Drag with the mouse, swipe on touch screens */
    let drag = null;
    let suppressClick = false;
    let restTimer = 0;

    viewport.addEventListener('pointerdown', (event) => {
      if (drag || (event.pointerType === 'mouse' && event.button !== 0)) return;
      suppressClick = false;
      velocity = 0;
      target = null;
      drag = { id: event.pointerId, type: event.pointerType, startX: event.clientX, lastX: event.clientX, moved: false, samples: [] };
      // A finger on the strip holds it still, so a tap lands on the card it was aimed at
      if (event.pointerType !== 'mouse') { state.dragging = true; speed = 0; }
    });
    viewport.addEventListener('pointermove', (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      if (!drag.moved) {
        if (Math.abs(event.clientX - drag.startX) < 6) return;
        drag.moved = true;
        state.dragging = true;
        setFocus(false);
        speed = 0;
        carousel.classList.add('is-dragging');
        try { viewport.setPointerCapture(event.pointerId); } catch (_) { /* pointer already released */ }
      }
      x -= event.clientX - drag.lastX;
      drag.lastX = event.clientX;
      drag.samples.push({ x: event.clientX, t: event.timeStamp });
      if (drag.samples.length > 12) drag.samples.shift();
      render();
    });
    // How fast the pointer was moving over its last ~100ms, in px per ms (positive = towards the left)
    const flickSpeed = (now) => {
      const recent = drag.samples.filter((sample) => now - sample.t <= 100);
      if (recent.length < 2) return 0;
      const first = recent[0];
      const lastSample = recent[recent.length - 1];
      const v = (first.x - lastSample.x) / Math.max(32, lastSample.t - first.t);
      return Math.max(-2.5, Math.min(2.5, v));
    };
    const endDrag = (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      if (drag.moved) {
        suppressClick = true;
        carousel.classList.remove('is-dragging');
        velocity = flickSpeed(event.timeStamp); // a quick flick carries on for a moment
      }
      if (drag.type !== 'mouse') {
        // Give touch users a moment before the drift resumes
        state.resting = true;
        window.clearTimeout(restTimer);
        restTimer = window.setTimeout(() => { state.resting = false; start(); }, 2500);
      }
      state.dragging = false;
      drag = null;
      start();
    };
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
    // Only our own capture ending counts: on touch screens the card first touched holds an implicit
    // capture, and handing it to the viewport fires a (bubbling) lostpointercapture on that card.
    viewport.addEventListener('lostpointercapture', (event) => { if (event.target === viewport) endDrag(event); });
    // A drag must not also open the card it ended on
    viewport.addEventListener('click', (event) => {
      if (!suppressClick) return;
      suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    }, true);
    viewport.addEventListener('dragstart', (event) => event.preventDefault());

    /* Sideways trackpad scrolling, or Shift + mouse wheel */
    viewport.addEventListener('wheel', (event) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      setFocus(false);
      velocity = 0;
      target = null;
      x += event.deltaX * (event.deltaMode === 1 ? 16 : 1);
      render();
    }, { passive: false });

    // The strip is moved with transforms only; undo any scrolling a browser does on focus
    viewport.addEventListener('scroll', () => { if (viewport.scrollLeft) viewport.scrollLeft = 0; }, { passive: true });

    /* Pause / Play button */
    if (toggle) {
      toggle.hidden = false;
      toggle.addEventListener('click', () => {
        state.paused = !state.paused;
        carousel.classList.toggle('is-paused', state.paused);
        if (toggleLabel) toggleLabel.textContent = state.paused ? 'Play' : 'Pause';
        start();
      });
    }

    /* Move only while on screen */
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        state.visible = entry.isIntersecting;
        start();
      }).observe(viewport);

      // Cards outside the strip are clipped, so native lazy loading would fetch each photo
      // only as it slides in. Load them all shortly before the section comes into view instead.
      const images = $$('img', track);
      const preload = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        preload.disconnect();
        images.forEach((img) => { img.loading = 'eager'; });
      }, { rootMargin: '600px 0px' });
      preload.observe(carousel);
    } else {
      state.visible = true;
    }

    let resizeFrame = 0;
    window.addEventListener('resize', () => {
      window.cancelAnimationFrame(resizeFrame);
      resizeFrame = window.requestAnimationFrame(measure);
    }, { passive: true });
    onMediaChange(reducedMotion, start);

    measure();
    start();
  }

  /* ------------------------------------------------------------------
     13. Custom cursor (desktop with a mouse; never on touch devices)
     ------------------------------------------------------------------ */
  function initCursor() {
    const cursor = $('[data-cursor-root]');
    if (!cursor) return;
    if (!finePointer.matches || reducedMotion.matches) {
      cursor.remove();
      return;
    }

    const dot = $('.cursor__dot', cursor);
    const ring = $('.cursor__ring', cursor);
    const label = $('.cursor__label', cursor);
    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let frame = 0;
    let visible = false;

    root.classList.add('has-cursor');

    // The loop runs only while the ring is catching up, then stops.
    const render = () => {
      ringX += (mouseX - ringX) * 0.2;
      ringY += (mouseY - ringY) * 0.2;
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;
      frame = Math.abs(mouseX - ringX) > 0.1 || Math.abs(mouseY - ringY) > 0.1 ? window.requestAnimationFrame(render) : 0;
    };

    const onMove = (event) => {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      mouseX = event.clientX;
      mouseY = event.clientY;
      if (!visible) {
        visible = true;
        ringX = mouseX;
        ringY = mouseY;
        cursor.classList.add('is-visible');
      }
      if (!frame) frame = window.requestAnimationFrame(render);
    };

    const onOver = (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      const field = target.closest('input, textarea, select, iframe');
      const view = !field && target.closest('[data-cursor="view"]');
      const link = !field && !view && target.closest('a[href], button, [role="button"], label, summary');
      if (view && label) label.textContent = view.dataset.cursorLabel || 'View';
      cursor.classList.toggle('is-hidden', Boolean(field));
      cursor.classList.toggle('is-view', Boolean(view));
      cursor.classList.toggle('is-link', Boolean(link));
    };

    const hide = () => {
      visible = false;
      cursor.classList.remove('is-visible');
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('pointerdown', () => cursor.classList.add('is-down'), { passive: true });
    document.addEventListener('pointerup', () => cursor.classList.remove('is-down'), { passive: true });
    document.documentElement.addEventListener('mouseleave', hide);
    window.addEventListener('blur', hide);

    // A modal <dialog> renders in the top layer, so move the cursor inside it while open
    document.addEventListener('illam:lightbox-open', (event) => event.detail.dialog.append(cursor));
    document.addEventListener('illam:lightbox-close', () => document.body.append(cursor));

    const disable = () => {
      root.classList.remove('has-cursor');
      cursor.remove();
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
    };
    onMediaChange(finePointer, (event) => { if (!event.matches) disable(); });
    onMediaChange(reducedMotion, (event) => { if (event.matches) disable(); });
  }

  /* ------------------------------------------------------------------
     14. Booking enquiry form → WhatsApp (or email) message
     ------------------------------------------------------------------ */
  function initEnquiryForm() {
    const form = $('#enquiry-form');
    if (!form) return;

    const fields = {
      name: form.elements.namedItem('name'),
      phone: form.elements.namedItem('phone'),
      checkin: form.elements.namedItem('checkin'),
      checkout: form.elements.namedItem('checkout'),
      guests: form.elements.namedItem('guests'),
      message: form.elements.namedItem('message'),
    };
    const status = $('[data-form-status]', form);
    const nightsHint = $('[data-nights]', form);
    const channelNote = $('[data-form-channel]', form);

    // Dates are handled as local calendar days (no UTC shifts)
    const toISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const fromISO = (value) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
      const [y, m, d] = value.split('-').map(Number);
      const date = new Date(y, m - 1, d);
      return date.getMonth() === m - 1 ? date : null;
    };
    const addDays = (date, days) => {
      const copy = new Date(date);
      copy.setDate(copy.getDate() + days);
      return copy;
    };
    const formatDate = (date) => date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    const nightsBetween = (a, b) => Math.round((b - a) / 86400000);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    fields.checkin.min = toISO(today);
    fields.checkout.min = toISO(addDays(today, 1));

    if (!contact.whatsapp) {
      channelNote.textContent = contact.email
        ? 'Your enquiry opens as a pre-filled email for you to send. Nothing is stored on this website.'
        : 'Online enquiries will be available once the homestay’s contact details are added.';
    }

    const rules = {
      name: (input) => {
        const value = input.value.trim();
        if (!value) return 'Please enter your name.';
        if (value.length < 2) return 'Please enter your full name.';
        return '';
      },
      phone: (input) => {
        const value = input.value.trim();
        if (!value) return 'Please enter a phone number so we can reach you.';
        const digits = value.replace(/\D/g, '');
        if (!/^[0-9+()\-\s]+$/.test(value) || digits.length < 7 || digits.length > 15) {
          return 'Please enter a valid phone number. Include the country code if you are outside India.';
        }
        return '';
      },
      checkin: (input) => {
        if (!input.value) return 'Please choose your check-in date.';
        const date = fromISO(input.value);
        if (!date) return 'Please choose a valid date.';
        if (date < today) return 'The check-in date cannot be in the past.';
        return '';
      },
      checkout: (input) => {
        if (!input.value) return 'Please choose your check-out date.';
        const out = fromISO(input.value);
        if (!out) return 'Please choose a valid date.';
        const checkin = fromISO(fields.checkin.value);
        if (checkin && out <= checkin) return 'The check-out date must be after the check-in date.';
        if (out <= today) return 'The check-out date must be in the future.';
        return '';
      },
      guests: (input) => (input.value ? '' : 'Please select the number of guests.'),
      message: (input) => (input.value.length > 1000 ? 'Please keep your message under 1,000 characters.' : ''),
    };

    const setError = (name, message) => {
      const input = fields[name];
      const field = input.closest('.field');
      const error = document.getElementById(`${input.id}-error`);
      field.classList.toggle('is-invalid', Boolean(message));
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
      if (error) error.textContent = message;
      input.setCustomValidity(message); // keeps the HTML5 constraint API in sync
    };

    const validate = (name) => {
      const message = rules[name](fields[name]);
      setError(name, message);
      return !message;
    };

    // Room choice: one of the room types (with a count of 1–4), or the whole property.
    // Each room input carries data-room-name ("Illam Nila") and data-room-kind ("single room").
    const roomInputs = $$('input[name="room"]', form);
    const countInputs = $$('input[name="rooms"]', form);
    const countLabel = $('[data-room-count-label]', form);
    const checkedInput = (inputs) => inputs.find((input) => input.checked) || null;
    const checkedValue = (inputs) => (checkedInput(inputs) || {}).value || '';
    const needsCount = () => {
      const value = checkedValue(roomInputs);
      return Boolean(value) && value !== 'whole';
    };

    const groups = {
      room: {
        node: $('[data-room-group]', form),
        inputs: roomInputs,
        rule: () => (checkedValue(roomInputs) ? '' : 'Please choose a room or the whole property.'),
      },
      rooms: {
        node: $('[data-room-count]', form),
        inputs: countInputs,
        rule: () => (!needsCount() || checkedValue(countInputs) ? '' : 'Please choose how many rooms you need.'),
      },
    };

    const validateGroup = (name) => {
      const group = groups[name];
      if (!group.node) return true;
      const message = group.rule();
      group.node.classList.toggle('is-invalid', Boolean(message));
      group.inputs.forEach((input) => input.setAttribute('aria-invalid', message ? 'true' : 'false'));
      const error = document.getElementById(`${group.node.id}-error`);
      if (error) error.textContent = message;
      return !message;
    };

    const updateRoomCount = () => {
      const show = needsCount();
      if (groups.rooms.node) groups.rooms.node.hidden = !show;
      if (show) {
        const kind = checkedInput(roomInputs).dataset.roomKind || 'room';
        if (countLabel) countLabel.textContent = `Number of ${kind}s`;
        if (!checkedValue(countInputs) && countInputs[0]) countInputs[0].checked = true; // start at 1
      }
      validateGroup('rooms');
      if (groups.room.node && groups.room.node.classList.contains('is-invalid')) validateGroup('room');
    };
    roomInputs.forEach((input) => input.addEventListener('change', updateRoomCount));
    countInputs.forEach((input) => input.addEventListener('change', () => validateGroup('rooms')));

    // "Enquire" links pick a room: <a href="#contact" data-room-pick="double">, or ?room=double from another page
    const pickRoom = (value) => {
      const input = roomInputs.find((item) => item.value === value);
      if (!input) return;
      input.checked = true;
      updateRoomCount();
    };
    document.addEventListener('click', (event) => {
      const link = event.target.closest('[data-room-pick]');
      if (link) pickRoom(link.dataset.roomPick);
    });
    try {
      const requested = new URLSearchParams(window.location.search).get('room');
      if (requested) pickRoom(requested);
    } catch (_) { /* URLSearchParams unavailable */ }

    const updateNights = () => {
      const a = fromISO(fields.checkin.value);
      const b = fromISO(fields.checkout.value);
      if (a && b && b > a) {
        const nights = nightsBetween(a, b);
        nightsHint.textContent = `${nights} night${nights === 1 ? '' : 's'}`;
      } else {
        nightsHint.textContent = '';
      }
    };

    Object.keys(fields).forEach((name) => {
      const input = fields[name];
      input.addEventListener('blur', () => {
        if (input.value || input.getAttribute('aria-invalid') === 'true') validate(name);
      });
      input.addEventListener('input', () => {
        if (input.getAttribute('aria-invalid') === 'true') validate(name);
      });
    });

    fields.checkin.addEventListener('change', () => {
      const checkin = fromISO(fields.checkin.value);
      fields.checkout.min = toISO(addDays(checkin && checkin >= today ? checkin : today, 1));
      if (fields.checkout.value) validate('checkout');
      updateNights();
    });
    fields.checkout.addEventListener('change', updateNights);

    const showStatus = (type, lines, link) => {
      status.className = `form-status form-status--${type}`;
      const nodes = lines.map((text) => el('p', { text }));
      if (link) {
        const external = /^https?:/i.test(link.href);
        nodes.push(el('p', {}, [el('a', {
          href: link.href,
          target: external ? '_blank' : null,
          rel: external ? 'noopener' : null,
          text: link.label,
        }, external ? [newTabHint()] : [])]));
      }
      status.replaceChildren(...nodes);
    };

    const buildMessage = () => {
      const checkin = fromISO(fields.checkin.value);
      const checkout = fromISO(fields.checkout.value);
      const nights = nightsBetween(checkin, checkout);
      const guests = fields.guests.value;
      const room = checkedInput(roomInputs);
      const roomCount = Number(checkedValue(countInputs)) || 1;
      const roomLines = room.value === 'whole'
        ? ['Room: Whole property']
        : [
          `Room: ${room.dataset.roomName || room.value} (${room.dataset.roomKind || 'room'})`,
          `Number of rooms: ${roomCount}`,
        ];
      const lines = [
        '*Booking enquiry: Illam Homestay*',
        '',
        `Name: ${fields.name.value.trim()}`,
        `Phone: ${fields.phone.value.trim()}`,
        `Check-in: ${formatDate(checkin)}`,
        `Check-out: ${formatDate(checkout)} (${nights} night${nights === 1 ? '' : 's'})`,
        ...roomLines,
        `Guests: ${/^\d+$/.test(guests) ? guests : guests.toLowerCase()}`,
      ];
      const note = fields.message.value.trim();
      if (note) lines.push('', 'Message:', note);
      lines.push('', 'Sent from the Illam Homestay website');
      return lines.join('\n');
    };

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      // In page order, so focus goes to the first problem
      const order = ['name', 'phone', 'checkin', 'checkout', 'room', 'rooms', 'guests', 'message'];
      const invalid = order.filter((name) => !(groups[name] ? validateGroup(name) : validate(name)));
      if (invalid.length || !form.checkValidity()) {
        const count = invalid.length;
        showStatus('error', [count > 1
          ? `Please check the ${count} highlighted fields and try again.`
          : 'Please check the highlighted field and try again.']);
        const first = invalid[0] || 'name';
        const target = groups[first] ? (groups[first].inputs.find((input) => input.checked) || groups[first].inputs[0]) : fields[first];
        target.focus();
        return;
      }

      const firstName = fields.name.value.trim().split(/\s+/)[0];
      const text = buildMessage();

      if (contact.whatsapp) {
        const url = whatsappHref(text);
        const win = window.open(url, '_blank');
        if (win) {
          try { win.opener = null; } catch (_) { /* cross-origin */ }
        }
        showStatus('success', [
          win
            ? `Thank you, ${firstName}. WhatsApp has opened with your enquiry. Please press Send in WhatsApp so your message reaches us.`
            : `Thank you, ${firstName}. Your enquiry is ready. Please open WhatsApp using the link below and press Send.`,
        ], { href: url, label: win ? 'WhatsApp didn’t open? Open it here' : 'Open WhatsApp to send your enquiry' });
        return;
      }

      if (contact.email) {
        const subject = `Booking enquiry: ${fields.name.value.trim()}`;
        const url = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
        window.location.href = url;
        showStatus('success', [
          `Thank you, ${firstName}. Your email app should now open with your enquiry. Please press Send to deliver it.`,
        ], { href: url, label: 'Email app didn’t open? Try again' });
        return;
      }

      showStatus('error', [
        'Online enquiries are not available yet because the homestay’s contact details are still being added. Please check back soon.',
      ]);
    });
  }

  /* ------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------ */
  const run = (fn) => {
    try { fn(); } catch (error) { console.error(`[Illam] ${fn.name} failed:`, error); }
  };

  [
    initPreloader,
    initContactBindings,
    initFacilities,
    initLocation,
    initStructuredData,
    initHeader,
    initMobileMenu,
    initAnchors,
    initReveal,
    initParallax,
    initHeroMotion,
    initLightbox,
    initCarousel,
    initCursor,
    initEnquiryForm,
  ].forEach(run);
})();
