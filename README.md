# Illam Homestay: website

A single-page website for Illam Homestay. It is built with plain HTML, CSS and JavaScript: there are no frameworks, no build step and no server-side code. Booking enquiries go out by WhatsApp, phone or email, using details you set in one file.

- [Preview it on your computer](#preview-it-on-your-computer)
- [Before going live](#before-going-live)
- [Editing your details: `js/config.js`](#editing-your-details-jsconfigjs)
- [Setting the domain](#setting-the-domain)
- [Photographs](#photographs)
- [Nearby attractions](#nearby-attractions)
- [Booking enquiry form](#booking-enquiry-form)
- [Logo, favicon and fonts](#logo-favicon-and-fonts)
- [Hosting, caching and compression](#hosting-caching-and-compression)
- [Accessibility and performance](#accessibility-and-performance)

---

## Project structure

```
illam-homestay/
├── index.html            Page markup, meta tags, structured data
├── css/style.css         All styles (design tokens are CSS variables at the top)
├── js/config.js          ← YOUR DETAILS: contact, location, social, facilities
├── js/script.js          Behaviour: navigation, animations, gallery, lightbox, carousel, form
├── assets/
│   ├── images/           Hero, logo, Open Graph image
│   │   ├── gallery/      Property photographs (WebP + JPEG, several sizes each)
│   │   └── attractions/  Nearby attractions photos (Wikimedia Commons, WebP + JPEG)
│   ├── icons/            Favicons and app icons
│   └── fonts/            Self-hosted Cormorant Garamond and DM Sans (woff2)
├── favicon.ico
├── site.webmanifest
├── robots.txt
├── sitemap.xml
└── README.md
```

## Preview it on your computer

Opening `index.html` directly mostly works. A small local web server is closer to the real site:

```bash
cd illam-homestay
python3 -m http.server 8000
# then open http://localhost:8000
```

The intro curtain plays once per browser tab session. Open a new tab to see it again.

## Before going live

Work through this list. Every item is something only the owner can supply or confirm.

- [ ] **Contact.** Set your WhatsApp number, phone and email in `js/config.js`. At least one of WhatsApp or email is needed for the enquiry form to send.
- [ ] **Location.** Fill in the address and `mapsQuery`, or the latitude and longitude. Add an embed URL if you want the exact pin.
- [ ] **Nearby places.** Add only places and distances you have checked yourself. Leave the list empty otherwise.
- [ ] **Facilities.** Set `confirmed: true` on each facility that is accurate. Remove or reword the others.
- [ ] **Social.** Add full profile URLs, or leave them empty. Empty ones are hidden; nothing shows a dead icon.
- [ ] **Domain.** Replace `https://www.example.com/` everywhere it appears. See [Setting the domain](#setting-the-domain).
- [ ] **Switch off placeholders.** Set `showPlaceholders: false` in `js/config.js`.
- [ ] **Test the form.** Send a test enquiry from a phone and check it arrives in your WhatsApp or email.
- [ ] **Search engines.** After launch, submit `sitemap.xml` in Google Search Console. You may also want to create or claim a Google Business Profile.

## Editing your details: `js/config.js`

This is the only file you need for day-to-day changes. Each setting has a comment beside it explaining what it does. After saving, raise the `?v=` number on the `config.js` line near the bottom of `index.html` (for example `?v=1` → `?v=2`). Otherwise returning visitors may keep seeing the old file. See [Caching](#hosting-caching-and-compression).

### `showPlaceholders`

| Value | What visitors see |
| --- | --- |
| `true` (the default) | Missing details appear as clearly marked placeholders, such as *"WhatsApp number to be added"*, and unconfirmed facilities carry a "To be confirmed" tag. Use this while preparing the site. |
| `false` | Anything missing or unconfirmed is hidden. If no facility is confirmed, the Facilities section and its menu link disappear. If no location details are set, the same happens to the Location section. **Use this for the live site.** |

### `contact`

```js
contact: {
  whatsapp: "91XXXXXXXXXX",     // digits only, with country code, no "+" or spaces
  phone: "+91 XXXXX XXXXX",     // shown exactly as typed; the dial link is built from the digits
  email: "stay@yourdomain.com",
},
```

- The WhatsApp number is the destination of the enquiry form, and it also feeds the WhatsApp links. If you leave it empty, the form falls back to email. If both are empty, the form shows a polite error instead of pretending to send.
- Obvious typos are not shown: a WhatsApp number that isn't 8–15 digits, a phone number with fewer than 6 digits, or an email address without a valid form.

### `location`

- `address` – fill in the parts that apply. Empty parts are skipped.
- `mapsQuery` – what Google Maps should search for, for example `"Illam Homestay, <town>, Kerala"`. This drives the embedded map, **Get Directions** and **Open in Google Maps**.
- `latitude` / `longitude` – optional and more precise. When both are set, they replace `mapsQuery` for the map, directions and maps link, and are added to the structured data.
- `mapsLink` – optional. Your own Google Maps share link (`https://maps.app.goo.gl/...`).
- `mapEmbedUrl` – optional. The `src` from Google Maps → Share → *Embed a map*. It must start with `https://www.google.com/maps/embed`.
- `nearby` – verified places only: `{ name: "Place", distance: "4 km" }`.

The map is loaded only when a visitor scrolls near it, so it doesn't slow down the first view.

### `social`

Paste full profile URLs starting with `https://` (for example `https://www.instagram.com/yourpage/`). Only filled-in entries are shown. If all are empty, the whole "Follow" column is hidden.

### `facilities`

```js
{ icon: "wifi", title: "Wi-Fi", description: "Complimentary Wi-Fi throughout the house.", confirmed: true },
```

- The eight starting items are only what can be *seen* in the supplied photographs. They all start as `confirmed: false`.
- Reorder the list to change the display order. Delete an item to remove it.
- Available icons: `ac`, `linen`, `shower`, `hotwater`, `wardrobe`, `lounge`, `dining`, `parking`, `wifi`, `fan`, `kitchen`, `tv`, `breakfast`, `garden`, `power`, `key`, `leaf`.
- Confirmed facilities are also listed for search engines, as `amenityFeature` in the structured data. Unconfirmed ones never are.

### What else reads from this file

The page builds its contact details (header, menu, booking section, footer) and its search-engine data (the JSON-LD `LodgingBusiness` block) from `config.js`. You never need to copy a phone number or address into `index.html`.

## Setting the domain

Replace `https://www.example.com/` with the real address, including the trailing slash, in:

| File | Where |
| --- | --- |
| `index.html` | `<link rel="canonical">`, `og:url`, `og:image`, `twitter:image`, and the `url` / `logo` / `image` values in the structured-data block |
| `js/config.js` | `site.url` |
| `robots.txt` | the `Sitemap:` line |
| `sitemap.xml` | every `<loc>`. Also update `<lastmod>` whenever the site changes. |

Social networks need the absolute `og:image` URL to show the link preview, which is why it has to be the real domain.

## Photographs

All photographs of the house are the property photos supplied for this project; no stock images are used. (The Nearby attractions photos are the one exception: they show the places themselves, and come from Wikimedia Commons. See [Nearby attractions](#nearby-attractions).) They were cropped only to remove screenshot borders, then exported in several sizes as WebP with JPEG fallbacks.

| Supplied file | Used as | Where |
| --- | --- | --- |
| `14.jpeg` | `hero-image`, `exterior-entrance`, `exterior-roofline` (crop), `og-image` (crop) | Hero, gallery, Experience "Heritage" card, link previews |
| `13.jpeg` | `bedroom-lattice-windows` | Gallery, Unwind background |
| `11.jpeg` | `living-room-seating` | Gallery |
| `6.jpeg` | `living-room-garden-window` | Gallery, Experience card |
| `5.jpeg` | `staircase-indoor-garden` | Gallery, Welcome section |
| `3.jpeg` | `dining-area` | Gallery, Welcome section |
| `1.jpeg` | `bedroom-warm-wood` | Gallery, Experience card |
| `2.jpeg` | `bedroom-seating-corner` | Gallery, Experience card |
| `7.jpeg` | `wardrobe-mirror` | Gallery |
| `4.jpeg` | `lounge-sofa` | Gallery |
| `9.jpeg` | `bathroom-shower` | Gallery |
| `10.jpeg` | `bathroom-green-tiles` | Gallery |
| `12.jpeg` (right half) | `bathroom-wood-tones` | Gallery |

**Not used, because they repeat another photo:** `8.jpeg`, `15.jpeg` and `16.jpeg` (copies of `2.jpeg`, `13.jpeg` and `9.jpeg`), and the left half of `12.jpeg` (the same wardrobe as `7.jpeg`). No photo appears twice in the gallery.

### Improving the hero

The hero uses `14.jpeg`, a 1150 × 1280 portrait photo, which is enlarged on wide screens. A **landscape exterior photo at least 2400 px wide** would look noticeably sharper on large displays. To swap it in:

1. Export it as `hero-image.jpg` / `.webp` (full size), plus `hero-image-960` and `hero-image-640` versions, into `assets/images/`.
2. Update the `width` and `height` on the hero `<img>` and the `imagesrcset` in the hero `<link rel="preload">` in `index.html`.
3. Adjust `--pos` (the focal point, for example `50% 40%`) on the hero `<img>` if the subject is off-centre.

### Adding or changing gallery photos

Each gallery photo is one `<li class="g-item">` in the `#gallery` section of `index.html`. Copy an existing item and change:

- the file names in `href`, `srcset` and `src`;
- `width` / `height` – the real pixel size of the `src` file (this prevents layout jumps);
- `alt` – a plain description of what the photo shows;
- `data-category` and `data-caption` – shown on hover and in the lightbox. Also change the matching `g-meta` text.

Use widths of about **480, 800 and 1200 px** in both WebP and JPEG. Any tool that exports WebP will do, for example Squoosh, or Photoshop's *Export As*.

The desktop layout is a hand-composed mosaic tuned for **exactly 13 photos**: see the `.g-item:nth-child(...)` rules under "Desktop" in `css/style.css`. Reordering or replacing photos keeps the layout. To add or remove photos, adjust those `grid-area` rules, or delete the desktop block to fall back to the automatic tablet layout. The lightbox picks up new items automatically.

## Nearby attractions

The **Nearby Attractions** section, between "Slow Down. Breathe." and Location, shows ten places around Trivandrum as cards in an endless, slowly drifting strip.

- **Hover** over the strip with a mouse and it stops; it carries on when the mouse leaves.
- **Click or tap** a card to open a Google search for that place in a new tab.
- **Drag** it with the mouse, **swipe** it on a phone, or scroll sideways on a trackpad. After a swipe it rests for a moment before drifting again.
- **Pause / Play** below the strip stops it for as long as the visitor likes. Pressing Tab to a card also stops it and brings that card fully into view.
- With **reduced motion** turned on, or **without JavaScript**, it is a still row that scrolls sideways instead.

### Editing a card

Each card is one `<li class="place">` inside `#attractions` in `index.html`. To change one, edit:

- the title inside `<a class="place__link">`, and the short description in `<p class="place__text">`;
- the small label above the title, in `<p class="place__cat">` (Temple, Beach, Palace and so on);
- the link's `href`, which is a Google search: `https://www.google.com/search?q=Napier+Museum+Thiruvananthapuram` (words joined with `+`). To open Google Maps instead, use `https://www.google.com/maps/search/?api=1&query=Napier+Museum+Thiruvananthapuram`;
- the photo: the file names in `srcset` and `src`, and the `alt` text describing what the photo shows.

To add a place, copy a whole `<li class="place">…</li>` block; to remove one, delete its block. The strip adjusts by itself: there is no fixed number of cards. Keep at least four or five so the loop doesn't look sparse on wide screens. If you add or replace a photo, also update **Photo credits** under the strip (and the table below) unless the photo is your own.

Card photos are **4:5 portrait** crops exported at **480 × 600** and **800 × 1000**, as WebP plus JPEG, into `assets/images/attractions/`.

### Photo credits

These photos are freely licensed from [Wikimedia Commons](https://commons.wikimedia.org/) and were cropped to 4:5. Every licence except CC0 requires credit, which the page gives under **Photo credits** below the strip. Keep that list if you keep the photos. CC BY-SA also asks that changed versions (these crops) are shared under the same licence.

| Place | Photographer | Licence | Original |
| --- | --- | --- | --- |
| Sree Padmanabhaswamy Temple | Aravind Sivaraj | CC BY-SA 3.0 | [File page](https://commons.wikimedia.org/wiki/File:Padmanabhaswamy_Temple_Gopuram,_eastern_view.JPG) |
| Kovalam Beach | Amitbalani | CC0 | [File page](https://commons.wikimedia.org/wiki/File:Lighthouse_at_Kovalam_Beach,_Thiruvananthapuram.jpg) |
| Napier Museum | Shagil Kannur | CC BY-SA 4.0 | [File page](https://commons.wikimedia.org/wiki/File:The_Napier_Museum_of_Thiruvananthapuram,_Kerala_03.jpg) |
| Kuthiramalika Palace | Gausanchennai | CC BY-SA 4.0 | [File page](https://commons.wikimedia.org/wiki/File:Palace001.jpg) |
| Shanghumugham Beach | Navaneeth Krishnan S | CC BY-SA 4.0 | [File page](https://commons.wikimedia.org/wiki/File:Sagarakanyaka_(The_Mermaid)_1990_Concrete,_Shankumugham_Beach,_Thiruvananthapuram_by_Kanayi_Kunhiraman_04.jpg) |
| Ponmudi | Sujithshivam511 | CC BY-SA 4.0 | [File page](https://commons.wikimedia.org/wiki/File:Ponmudi,_kerala_India.jpg) |
| Poovar Island | Arindambasu2 | CC BY-SA 4.0 | [File page](https://commons.wikimedia.org/wiki/File:Poovar_backwaters_boat_ride,_Kerala,_India.jpg) |
| Kanakakunnu Palace | Jkurkure | CC BY-SA 4.0 | [File page](https://commons.wikimedia.org/wiki/File:Kanakakkunnu-palace-trivandrum.jpg) |
| Neyyar Wildlife Sanctuary | JVN5871 | CC BY-SA 4.0 | [File page](https://commons.wikimedia.org/wiki/File:Neyyar_dam_reservoir_1.jpg) |
| Veli Tourist Village | Aravind Sivaraj | CC BY-SA 3.0 | [File page](https://commons.wikimedia.org/wiki/File:Sunset_at_Veli_Lake.jpg) |

## Booking enquiry form

The form sends its answers as a pre-filled WhatsApp message (or email); see [`contact`](#contact). As well as name, phone, dates and guests, it asks for a **Room**:

- **Single room** or **Double room**: the guest then also chooses the **number of rooms**, from 1 to 4 (it starts at 1). The message reads, for example, *Rooms: 2 double rooms*.
- **Whole property**: no room count is asked. The message reads *Room: Whole property*.

The options are in `index.html`, in the two `<fieldset>`s inside `#enquiry-form`. To allow more than 4 rooms, copy the last `<label class="choice__option">` line in the "Number of rooms" fieldset and change its `value` and number. To rename an option, change only the text inside `<span class="choice__box">`, and keep its `value` (`single`, `double` or `whole`), because the script relies on it.

## Logo, favicon and fonts

- **Logo.** `assets/images/logo.png` is the supplied logo. Only the screenshot borders and excess white margin were trimmed; it has not been redrawn or recoloured. It sits on an ivory plate so it stays legible over photographs and dark sections.
- **Favicon and app icons.** These are the house emblem from the same logo, centred on white: `favicon.ico`, `assets/icons/*`. If you get a vector (SVG) version of the logo, sharper icons can be made from it.
- **Fonts.** Cormorant Garamond and DM Sans are self-hosted as variable `woff2` files (Latin subset), so no request goes to Google Fonts. Both are licensed under the [SIL Open Font License 1.1](https://openfontlicense.org), which permits use on commercial websites.

## Hosting, caching and compression

The site is static. Upload the folder's contents to any web host: Netlify, Cloudflare Pages, GitHub Pages, or ordinary shared hosting. HTTPS is strongly recommended. Most hosts provide it free.

### Caching

The recommended policy:

| Files | Cache-Control | Why |
| --- | --- | --- |
| `index.html` (and `/`) | `no-cache` | Visitors always get the latest page, which points to the latest CSS and JS. |
| `css/*`, `js/*` | `public, max-age=31536000, immutable` | Safe because `index.html` references them as `style.css?v=1` and so on. **Raise the `?v=` number in `index.html` whenever you edit one of these files**, including `config.js`. |
| `assets/*`, `favicon.ico` | `public, max-age=31536000, immutable` | Images and fonts. If you replace an image, give it a new file name. |
| `robots.txt`, `sitemap.xml`, `site.webmanifest` | `public, max-age=86400` | |

If you would rather not manage `?v=` numbers, use `no-cache` for `css/*` and `js/*` as well. Browsers then check for changes on each visit, which is still fast because unchanged files aren't downloaded again.

### Compression

Enable **Brotli** or **gzip** for HTML, CSS, JS, JSON, XML, SVG and `.webmanifest`. Images and `woff2` fonts are already compressed. Netlify, Cloudflare and GitHub Pages compress automatically.

**Netlify / Cloudflare Pages:** create a file named `_headers` in the site root:

```
/
  Cache-Control: no-cache
/index.html
  Cache-Control: no-cache
/css/*
  Cache-Control: public, max-age=31536000, immutable
/js/*
  Cache-Control: public, max-age=31536000, immutable
/assets/*
  Cache-Control: public, max-age=31536000, immutable
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
```

**Apache / cPanel hosting:** create `.htaccess` in the site root:

```apache
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml application/xml text/xml application/manifest+json
</IfModule>

AddType application/manifest+json .webmanifest
AddType font/woff2 .woff2
AddType image/webp .webp

<IfModule mod_headers.c>
  <FilesMatch "\.(html)$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
  <FilesMatch "\.(css|js|webp|jpg|jpeg|png|ico|woff2)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
  Header set X-Content-Type-Options "nosniff"
  Header set Referrer-Policy "strict-origin-when-cross-origin"
</IfModule>
```

**Nginx:**

```nginx
gzip on;
gzip_types text/css application/javascript application/json image/svg+xml application/xml application/manifest+json;

location = /index.html { add_header Cache-Control "no-cache"; }
location ~* \.(css|js|webp|jpg|jpeg|png|ico|woff2)$ {
  add_header Cache-Control "public, max-age=31536000, immutable";
}
```

### robots.txt and sitemap.xml

- `robots.txt` allows all crawlers and points to the sitemap. Update the domain in it.
- `sitemap.xml` lists the one page plus key photos, for Google Images. Update the domain in it, and `<lastmod>` when content changes.
- If the site is reachable both with and without `www`, have your host redirect one to the other. Make sure the canonical URL in `index.html` matches the version you keep.

## Accessibility and performance

What is built in, so it isn't undone by accident during later edits:

- **Keyboard.**
  - A skip link and visible focus outlines.
  - The mobile menu traps focus and closes with Escape.
  - The lightbox is a native `<dialog>`: arrow keys move between photos, Escape closes it, and focus returns to the photo that was opened.
- **Screen readers.**
  - Headings are in order (one `h1`, then `h2`/`h3`) and every photo has descriptive `alt` text. Decorative images use `alt=""`.
  - Form errors are announced and linked to their fields.
  - The form result is read out through a live region.
- **Reduced motion.** If the visitor's device asks for less motion, the intro curtain, the hero's slow background zoom, the light running around the logo, parallax, reveal animations and custom cursor are all switched off, and the Nearby attractions strip stands still as a row that scrolls sideways.
- **Touch devices.** No custom cursor, no parallax, and gallery captions are always visible.
- **Without JavaScript.** All content is still visible, gallery photos open as plain image links, and the Nearby attractions cards form a row that scrolls sideways.
- **Moving content.** The attractions strip stops on mouse hover and on keyboard focus, and has a visible Pause button. Its moving copy of the cards is hidden from screen readers and skipped by Tab, so each place is announced and reached only once.
- **Performance.**
  - The hero image and fonts are preloaded.
  - Every other image is lazy-loaded at the size the screen needs, with WebP plus JPEG fallback.
  - Explicit image dimensions prevent layout shift.
  - There are no third-party scripts. The Google map loads only when it is scrolled near.
  - The first load on a phone is about 0.5 MB in 15 requests (measured without compression). Gallery photos load as the visitor scrolls.

When editing, keep `width`/`height` and `alt` on every new image, keep `loading="lazy"` on everything except the hero, and test the page with the keyboard alone.

### Browser support

Current versions of Chrome, Edge, Safari (macOS and iOS 15.4+), Firefox and Samsung Internet. Older browsers still get readable content and working links.
