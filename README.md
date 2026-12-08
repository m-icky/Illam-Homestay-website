# Illam Homestay: website

The website for Illam Homestay: a one-page homepage plus a page for each room and a Nearby Attractions guide. It is built with plain HTML, CSS and JavaScript: there are no frameworks, no build step and no server-side code. Booking enquiries go out by WhatsApp, phone or email, using details you set in one file.

- [Preview it on your computer](#preview-it-on-your-computer)
- [Before going live](#before-going-live)
- [Editing your details: `js/config.js`](#editing-your-details-jsconfigjs)
- [Setting the domain](#setting-the-domain)
- [Search keywords (SEO)](#search-keywords-seo)
- [Rooms and tariff](#rooms-and-tariff)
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
├── index.html            Homepage markup, meta tags, structured data
├── rooms/
│   ├── illam-nila-non-ac-single-trivandrum/index.html       Room page: Illam Nila
│   ├── illam-malar-ac-double-trivandrum/index.html          Room page: Illam Malar
│   └── illam-tara-premium-ac-double-trivandrum/index.html   Room page: Illam Tara
├── nearby-attractions/index.html   Guide to the ten places: timings, rules, distances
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

- [x] **Contact.** WhatsApp, both phone numbers and the email are set in `js/config.js`. The WhatsApp number is assumed to be the first phone number (+91 98470 82894). Check that it is the one that has WhatsApp.
- [ ] **Location.** The address is filled in. The map currently points at Uppidamoodu Bridge, beside the house, because Google Maps doesn't know the residents' association. For an exact pin, add `latitude` / `longitude` or your Google Maps share link (`mapsLink`). Also check the landmark spelling: the room details say "Uppulamoodu"; the site uses "Uppidamoodu", the spelling Google Maps uses.
- [ ] **Nearby places.** The four landmarks from the room details are listed, without distances. Add a distance only if you have measured it from the house.
- [x] **Facilities.** All twelve facilities are confirmed. Nine come from the room details; fresh linen and towels, the dining area and the covered car porch were confirmed afterwards.
- [ ] **Rooms and tariff.** Check the room names, prices and notes. See [Rooms and tariff](#rooms-and-tariff).
- [ ] **Social.** Add full profile URLs, or leave them empty. Empty ones are hidden; nothing shows a dead icon.
- [ ] **Domain.** Replace `https://www.example.com/` everywhere it appears, on all five pages. See [Setting the domain](#setting-the-domain).
- [ ] **Switch off placeholders.** Set `showPlaceholders: false` in `js/config.js`.
- [ ] **Test the form.** Send a test enquiry from a phone and check it arrives in your WhatsApp or email.
- [ ] **Search engines.** After launch, submit `sitemap.xml` in Google Search Console. You may also want to create or claim a Google Business Profile.

## Editing your details: `js/config.js`

This is the only file you need for contact details, location and facilities. Each setting has a comment beside it explaining what it does. The room pages and the Nearby Attractions page read it too, so a new phone number appears everywhere at once. (Room names and prices are not in this file. See [Rooms and tariff](#rooms-and-tariff).)

After saving, raise the `?v=` number on the `config.js` line near the bottom of `index.html` and of the four inner pages (for example `?v=2` → `?v=3`). Otherwise returning visitors may keep seeing the old file. See [Caching](#caching).

### `showPlaceholders`

| Value | What visitors see |
| --- | --- |
| `true` (the default) | Missing details appear as clearly marked placeholders, such as *"WhatsApp number to be added"*, and unconfirmed facilities carry a "To be confirmed" tag. Use this while preparing the site. |
| `false` | Anything missing or unconfirmed is hidden. If no facility is confirmed, the Facilities section and its menu link disappear. If no location details are set, the same happens to the Location section. **Use this for the live site.** |

### `contact`

```js
contact: {
  whatsapp: "919847082894",                        // digits only, with country code, no "+" or spaces
  phone: ["+91 98470 82894", "+91 95390 00641"],   // one number in quotes, or a list; shown exactly as typed
  email: "illamhomestay2026@gmail.com",
},
```

- The WhatsApp number is the destination of the enquiry form, and it also feeds the WhatsApp links, including the **WhatsApp us** button on each room page. If you leave it empty, the form falls back to email and those buttons are hidden. If both are empty, the form shows a polite error instead of pretending to send.
- `phone` can be a single number (`"+91 98470 82894"`) or a list. Every number in a list is shown and can be tapped to call. The first one is the main number, used in the structured data for search engines.
- Obvious typos are not shown: a WhatsApp number that isn't 8–15 digits, a phone number with fewer than 6 digits, or an email address without a valid form.

### `location`

- `address` – fill in the parts that apply. Empty parts are skipped. `street` can be one line or a list of lines; each is shown on its own line. `landmark` (for example *Near Uppidamoodu Bridge*) is shown under the street and helps guests and taxi drivers.
- `mapsQuery` – what Google Maps should search for, for example `"Illam Homestay, <town>, Kerala"`. This drives the embedded map, **Get Directions** and **Open in Google Maps**. It is set to Uppidamoodu Bridge for now; once the homestay has its own Google Business Profile, change it to `"Illam Homestay, Vanchiyoor, Thiruvananthapuram"`.
- `latitude` / `longitude` – optional and more precise. When both are set, they replace `mapsQuery` for the map, directions and maps link, and are added to the structured data.
- `mapsLink` – optional. Your own Google Maps share link (`https://maps.app.goo.gl/...`).
- `mapEmbedUrl` – optional. The `src` from Google Maps → Share → *Embed a map*. It must start with `https://www.google.com/maps/embed`.
- `nearby` – verified places only: `{ name: "Place", distance: "4 km" }`. The distance is optional.

The map is loaded only when a visitor scrolls near it, so it doesn't slow down the first view.

### `social`

Paste full profile URLs starting with `https://` (for example `https://www.instagram.com/yourpage/`). Only filled-in entries are shown. If all are empty, the whole "Follow" column is hidden.

### `facilities`

```js
{ icon: "wifi", title: "Wi-Fi", description: "Complimentary Wi-Fi throughout the house.", confirmed: true },
```

- All twelve items are `confirmed: true`. When you add a facility you aren't sure of yet, give it `confirmed: false`: while `showPlaceholders` is `true` it carries a "To be confirmed" tag, and a note appears under the grid.
- Reorder the list to change the display order. Delete an item to remove it.
- Available icons: `ac`, `linen`, `shower`, `hotwater`, `wardrobe`, `lounge`, `dining`, `parking`, `wifi`, `fan`, `kitchen`, `tv`, `breakfast`, `garden`, `power`, `key`, `leaf`, `bed`, `kettle`.
- Confirmed facilities are also listed for search engines, as `amenityFeature` in the structured data. Unconfirmed ones never are.

### What else reads from this file

Every page builds its contact details (menu, booking section, footer) from `config.js`, and the homepage also builds its search-engine data (the JSON-LD `LodgingBusiness` block) from it. You never need to copy a phone number or address into the HTML.

## Setting the domain

Replace `https://www.example.com/` with the real address, including the trailing slash, in:

| File | Where |
| --- | --- |
| `index.html` | `<link rel="canonical">`, `og:url`, `og:image`, `twitter:image`, and the `url` / `logo` / `image` values in the structured-data block |
| `rooms/*/index.html` (three files) | `<link rel="canonical">`, `og:url`, `og:image`, `twitter:image`, and every URL in the structured-data block |
| `nearby-attractions/index.html` | the same as the room pages |
| `js/config.js` | `site.url` |
| `robots.txt` | the `Sitemap:` line |
| `sitemap.xml` | every `<loc>` and `<image:loc>`. Also update `<lastmod>` whenever the site changes. |

A find-and-replace across the whole folder for `https://www.example.com/` catches them all. Social networks need the absolute `og:image` URL to show the link preview, which is why it has to be the real domain.

## Search keywords (SEO)

Each page targets its own search phrases:

| Page | Main phrases |
| --- | --- |
| Homepage | homestay in Trivandrum / Thiruvananthapuram; near Padmanabhaswamy Temple, East Fort and the airport; long stay, family and group homestay |
| Illam Nila | budget single room in Trivandrum, non-AC room, affordable homestay near Padmanabhaswamy Temple, solo and monthly stays |
| Illam Malar | AC double room in Trivandrum, AC rooms near Padmanabhaswamy Temple, couple-friendly, near the airport and East Fort |
| Illam Tara | premium homestay in Trivandrum, premium AC double room, family homestay near the temple, long stays, group bookings |
| Nearby Attractions | Padmanabhaswamy Temple timings and dress code, places to visit in Trivandrum, and each of the ten places by name |

They appear in four places on each page, from most to least important:

1. **`<title>` and `<meta name="description">`.** This is what Google shows in search results. Keep titles to about 60 characters and descriptions to about 160, or they get cut off.
2. **The visible text.** Headings and paragraphs mention Thiruvananthapuram (Trivandrum), Vanchiyoor, East Fort, Sree Padmanabhaswamy Temple, the airport, monthly stays, and families and groups, in ordinary sentences. Keep it that way: Google penalises hidden text and phrases repeated unnaturally.
3. **`"keywords"` in the structured data** (the `application/ld+json` block in the `<head>`).
4. **`<meta name="keywords">`**, the full list of phrases for that page. Google ignores this tag, and Bing gives it little weight. It is mainly a record of what each page targets.

To add a phrase, add it to that page's keywords tag and its `"keywords"` line. If the phrase matters, also work it naturally into the title, description or text.

For searches like "homestay in Trivandrum", the on-page words help, but local rankings depend most on a **Google Business Profile**: the right map pin, photos, opening details and guest reviews. Set it up once the domain is live, and link it to this site.

## Rooms and tariff

The homepage's **Rooms & Tariff** section (`#rooms`) shows the three room types as cards, a band for booking the whole property, and short notes on long stays, the kitchen, extra guests and pets. Each card links to its own room page.

| Room | Type | Tariff | Page |
| --- | --- | --- | --- |
| Illam Nila | Non-AC single | ₹1,500 a night | `rooms/illam-nila-non-ac-single-trivandrum/` |
| Illam Malar | AC double | ₹2,500 a night | `rooms/illam-malar-ac-double-trivandrum/` |
| Illam Tara | Premium AC double | ₹3,000 a night | `rooms/illam-tara-premium-ac-double-trivandrum/` |

The room details say there are five rooms in all, but not how many of each type, so the site doesn't say either.

The names Nila, Malar and Tara come from the headings in the room details. Some of the details' body text calls the double rooms *Tejas* and *Vaibhavam*; the site uses Malar and Tara throughout.

Each room page has a description, who the room suits, highlights, an "At a glance" box, three questions and answers, links to the other rooms, an **Enquire about this room** button and a **WhatsApp us** button. **Enquire** opens the homepage form with that room already selected (see [Booking enquiry form](#booking-enquiry-form)). The room pages use the exterior photo for now. Photos of each room would make them stronger: add them to the room's `page-hero` and the "About" section, following the gallery photo pattern.

### Changing a price

A price is written in several places, because search engines read some and visitors read others. For a room, change it in:

1. **`index.html`**, the room's `room-card__price` in `#rooms`;
2. **`index.html`** `<head>`, the `description`, `og:description` and `twitter:description` if they mention the starting price, and `priceRange` in the structured data;
3. **the room's page**: the `<title>`, `description`, `og:` and `twitter:` tags, the `"price"` in the structured data, the `page-hero__price`, the Tariff row under "At a glance", and any question or answer that gives the price (both in the page and in the `FAQPage` structured data);
4. **the other two room pages**, where the room appears under "Other rooms".

Searching the folder for the old amount (for example `1,500` and `1500`) finds every place. Keep the `<span class="currency">₹</span>` around the rupee sign in visible text: the site's fonts have no ₹ character, so it is drawn in the system font.

### Renaming a room

Search the whole folder for the old name and replace it. That covers the cards, the room pages, the form options (`data-room-name` and `.choice__name`) and the structured data. If you also want a new web address, rename the room's folder in `rooms/`, then update the links to it, its canonical and structured-data URLs, and `sitemap.xml`.

## Photographs

All photographs of the house are the property photos supplied for this project; no stock images are used. (The Nearby attractions photos are the one exception: they show the places themselves, and come from Wikimedia Commons. See [Nearby attractions](#nearby-attractions).) They were cropped only to remove screenshot borders, then exported in several sizes as WebP with JPEG fallbacks.

| Supplied file | Used as | Where |
| --- | --- | --- |
| `14.jpeg` | `hero-image`, `exterior-entrance`, `exterior-roofline` (crop), `og-image` (crop) | Hero, gallery, Experience "Heritage" card, room page headers, link previews |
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

The **Nearby Attractions** section, between "Slow Down. Breathe." and Location, shows ten places around Trivandrum as cards in an endless, slowly drifting strip. They run in the order of the hosts' list: Sree Padmanabhaswamy Temple, Kuthiramalika Palace, Napier Museum, Kanakakkunnu Palace, Shankhumugham Beach, Veli Tourist Village, Kovalam Beach, Poovar Island, Neyyar Dam and Ponmudi.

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

### The Nearby Attractions page

`nearby-attractions/index.html`, linked as **Opening times & visiting rules** beside the section heading, gives each place a fuller entry: what it is, the distance, opening times, dress code or other rules, and a **Find on Google** link. The text comes from the hosts' details. Distances there are measured from East Fort, the airport or the city centre, as the details give them, not from the homestay, and the page says so.

Opening times and rules change, so check them about once a year. If you add or remove a place, change both the homepage card and the page entry, the "On this page" links at the top of the page, and the `ItemList` in the page's structured data.

### Photo credits

These photos are freely licensed from [Wikimedia Commons](https://commons.wikimedia.org/) and were cropped to 4:5. Every licence except CC0 requires credit, which the page gives under **Photo credits** below the strip. Keep that list if you keep the photos. CC BY-SA also asks that changed versions (these crops) are shared under the same licence.

| Place | Photographer | Licence | Original |
| --- | --- | --- | --- |
| Sree Padmanabhaswamy Temple | Aravind Sivaraj | CC BY-SA 3.0 | [File page](https://commons.wikimedia.org/wiki/File:Padmanabhaswamy_Temple_Gopuram,_eastern_view.JPG) |
| Kuthiramalika Palace | Gausanchennai | CC BY-SA 4.0 | [File page](https://commons.wikimedia.org/wiki/File:Palace001.jpg) |
| Napier Museum | Shagil Kannur | CC BY-SA 4.0 | [File page](https://commons.wikimedia.org/wiki/File:The_Napier_Museum_of_Thiruvananthapuram,_Kerala_03.jpg) |
| Kanakakkunnu Palace | Jkurkure | CC BY-SA 4.0 | [File page](https://commons.wikimedia.org/wiki/File:Kanakakkunnu-palace-trivandrum.jpg) |
| Shankhumugham Beach | Navaneeth Krishnan S | CC BY-SA 4.0 | [File page](https://commons.wikimedia.org/wiki/File:Sagarakanyaka_(The_Mermaid)_1990_Concrete,_Shankumugham_Beach,_Thiruvananthapuram_by_Kanayi_Kunhiraman_04.jpg) |
| Veli Tourist Village | Aravind Sivaraj | CC BY-SA 3.0 | [File page](https://commons.wikimedia.org/wiki/File:Sunset_at_Veli_Lake.jpg) |
| Kovalam Beach | Amitbalani | CC0 | [File page](https://commons.wikimedia.org/wiki/File:Lighthouse_at_Kovalam_Beach,_Thiruvananthapuram.jpg) |
| Poovar Island | Arindambasu2 | CC BY-SA 4.0 | [File page](https://commons.wikimedia.org/wiki/File:Poovar_backwaters_boat_ride,_Kerala,_India.jpg) |
| Neyyar Dam | JVN5871 | CC BY-SA 4.0 | [File page](https://commons.wikimedia.org/wiki/File:Neyyar_dam_reservoir_1.jpg) |
| Ponmudi | Sujithshivam511 | CC BY-SA 4.0 | [File page](https://commons.wikimedia.org/wiki/File:Ponmudi,_kerala_India.jpg) |

The Nearby Attractions page uses the same photos and repeats the same credits at the bottom.

## Booking enquiry form

The form sends its answers as a pre-filled WhatsApp message (or email); see [`contact`](#contact). As well as name, phone, dates and guests, it asks for a **Room**:

- **Illam Nila**, **Illam Malar** or **Illam Tara**: the guest then also chooses the **number of rooms**, from 1 to 4 (it starts at 1). The message reads, for example, *Room: Illam Nila (single room)* and *Number of rooms: 2*.
- **Whole property**: no room count is asked. The message reads *Room: Whole property*.

The form can also arrive with a room already chosen:

- the **Enquire** buttons on the homepage room cards and the whole-property band carry `data-room-pick="single"` (or `double`, `premium`, `whole`) and select that option as they scroll to the form;
- the room pages link to `../../?room=single#contact` (and so on), which selects the room when the homepage opens.

The options are in `index.html`, in the two `<fieldset>`s inside `#enquiry-form`. Each room option has:

- a `value` (`single`, `double`, `premium` or `whole`), which the script and the links above rely on, so keep it;
- `data-room-name` and `data-room-kind`, which are the room name and kind written into the message;
- the visible name and short description, in `.choice__name` and `.choice__meta`.

The count goes up to 4 for every room type, even if fewer rooms of that type exist; the hosts reply with what is free. To raise the limit, copy the last `<label class="choice__option">` line in the "Number of rooms" fieldset and change its `value` and number.

## Logo, favicon and fonts

- **Logo.** `assets/images/logo.png` is the supplied logo. Only the screenshot borders and excess white margin were trimmed; it has not been redrawn or recoloured. It sits on an ivory plate so it stays legible over photographs and dark sections.
- **Favicon and app icons.** These are the house emblem from the same logo, centred on white: `favicon.ico`, `assets/icons/*`. If you get a vector (SVG) version of the logo, sharper icons can be made from it.
- **Fonts.** Cormorant Garamond and DM Sans are self-hosted as variable `woff2` files (Latin subset), so no request goes to Google Fonts. Both are licensed under the [SIL Open Font License 1.1](https://openfontlicense.org), which permits use on commercial websites.
- **Numbers.** Cormorant Garamond's numerals are old-style (the "1" looks like an "I", and the 9 and 4 drop below the line), which made phone numbers and prices hard to read. So every digit, and the "+", set in the serif font is drawn from DM Sans instead, scaled to the height of Cormorant's capitals. This is done by the `"Illam Figures"` `@font-face` at the top of `css/style.css`, which comes first in `--font-serif`. It reuses the DM Sans file, so nothing extra is downloaded. To go back to Cormorant's own numerals, remove `"Illam Figures", ` from `--font-serif`.

## Hosting, caching and compression

The site is static. Upload the folder's contents to any web host: Netlify, Cloudflare Pages, GitHub Pages, or ordinary shared hosting. HTTPS is strongly recommended. Most hosts provide it free.

### Caching

The recommended policy:

| Files | Cache-Control | Why |
| --- | --- | --- |
| HTML pages (`/`, `index.html`, `rooms/…/`, `nearby-attractions/`) | `no-cache` | Visitors always get the latest page, which points to the latest CSS and JS. |
| `css/*`, `js/*` | `public, max-age=31536000, immutable` | Safe because every page references them as `style.css?v=21` and so on. **Raise the `?v=` number whenever you edit one of these files**, including `config.js`. Do it in all five pages: `index.html`, the three room pages and the Nearby Attractions page. |
| `assets/*`, `favicon.ico` | `public, max-age=31536000, immutable` | Images and fonts. If you replace an image, give it a new file name. |
| `robots.txt`, `sitemap.xml`, `site.webmanifest` | `public, max-age=86400` | |

If you would rather not manage `?v=` numbers, use `no-cache` for `css/*` and `js/*` as well. Browsers then check for changes on each visit, which is still fast because unchanged files aren't downloaded again.

### Compression

Enable **Brotli** or **gzip** for HTML, CSS, JS, JSON, XML, SVG and `.webmanifest`. Images and `woff2` fonts are already compressed. Netlify, Cloudflare and GitHub Pages compress automatically.

**Netlify / Cloudflare Pages:** create a file named `_headers` in the site root:

```
/
  Cache-Control: no-cache
/*.html
  Cache-Control: no-cache
/rooms/*
  Cache-Control: no-cache
/nearby-attractions/*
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

location ~* (\.html|/)$ { add_header Cache-Control "no-cache"; }
location ~* \.(css|js|webp|jpg|jpeg|png|ico|woff2)$ {
  add_header Cache-Control "public, max-age=31536000, immutable";
}
```

### robots.txt and sitemap.xml

- `robots.txt` allows all crawlers and points to the sitemap. Update the domain in it.
- `sitemap.xml` lists all five pages plus key photos, for Google Images. Update the domain in it, and `<lastmod>` when content changes. Add any new page you create.
- If the site is reachable both with and without `www`, have your host redirect one to the other. Make sure the canonical URLs in the pages match the version you keep.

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
- **Touch devices.** No custom cursor, no parallax, and gallery captions are always visible. Small text links (footer, breadcrumbs, the footer phone numbers) carry invisible padding, so each is at least 24px tall to tap.
- **Screen sizes.** Every page was checked from 320px phones to 2560px displays, including landscape phones, with nothing running off the screen. A few layouts adjust on purpose:
  - On phones narrower than 480px, the labels in the room pages' "At a glance" box sit above their values.
  - On small laptops (1024–1279px), the Location and Booking labels sit above their values, and the room cards use a smaller number. The "At a glance" box stacks there too.
  - The photo viewer trims its spacing on landscape phones so the photo can be larger.
  - The email address can wrap only before the "@".
  - No label is smaller than 11px.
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
