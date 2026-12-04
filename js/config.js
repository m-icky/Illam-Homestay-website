/**
 * ILLAM HOMESTAY: SITE CONFIGURATION
 * ------------------------------------------------------------------
 * This is the only file you need to edit to put real contact details,
 * location and facilities on the website. Nothing here is invented:
 * every empty value shows a clearly labelled placeholder until you
 * fill it in.
 *
 * Before going live:
 *   1. Fill in the contact, location and social details below.
 *   2. Mark each facility you can confirm with `confirmed: true`.
 *   3. Set `showPlaceholders` to false. Anything still empty or
 *      unconfirmed is then hidden instead of shown as a placeholder.
 */
window.ILLAM_CONFIG = {
  // true  = show labelled placeholders for missing details (useful while preparing the site)
  // false = hide anything that is missing or unconfirmed (use this for the live site)
  showPlaceholders: true,

  site: {
    // The final public address of the website, with a trailing slash.
    // Also update <link rel="canonical">, the og:url meta tag, robots.txt and sitemap.xml.
    url: "https://www.example.com/",
  },

  contact: {
    // WhatsApp number in international format, digits only, without "+" or spaces.
    // Example format: "91XXXXXXXXXX" (91 = India country code). Booking enquiries are sent here.
    whatsapp: "",

    // Telephone number as you want it displayed, e.g. "+91 XXXXX XXXXX".
    phone: "",

    // Email address for enquiries.
    email: "",
  },

  location: {
    // Postal address. Leave a field empty if it does not apply.
    address: {
      street: "",
      locality: "",   // village / town / city
      district: "",
      region: "Kerala",
      postalCode: "",
      country: "India",
    },

    // What Google Maps should search for, e.g. "Illam Homestay, <town>, Kerala".
    // Used for the map, the "Get Directions" button and the "Open in Google Maps" link.
    mapsQuery: "",

    // Optional: exact coordinates (more precise than mapsQuery), e.g. 9.9312 and 76.2673.
    latitude: null,
    longitude: null,

    // Optional: your Google Maps share link (https://maps.app.goo.gl/...).
    mapsLink: "",

    // Optional: the "src" URL from Google Maps → Share → Embed a map
    // (must start with https://www.google.com/maps/embed). Overrides mapsQuery for the map only.
    mapEmbedUrl: "",

    // Verified nearby places only, e.g. { name: "Place name", distance: "4 km" }.
    nearby: [],
  },

  // Full profile URLs. Leave empty to hide.
  social: {
    instagram: "",
    facebook: "",
    youtube: "",
    tripadvisor: "",
  },

  /**
   * FACILITIES
   * The items below are only what can be seen in the supplied property
   * photographs. They are marked `confirmed: false` until the owner checks them.
   * Unconfirmed items show a "To be confirmed" tag while showPlaceholders is true,
   * and are hidden when it is false.
   *
   * Available icons: ac, linen, shower, hotwater, wardrobe, lounge, dining, parking,
   * wifi, fan, kitchen, tv, breakfast, garden, power, key, leaf
   */
  facilities: [
    {
      icon: "ac",
      title: "Air-Conditioned Bedrooms",
      description: "Bedrooms fitted with split air-conditioning for cool, restful nights.",
      confirmed: false,
    },
    {
      icon: "linen",
      title: "Fresh Linen & Towels",
      description: "Crisp white bed linen and fresh towels, ready for your arrival.",
      confirmed: false,
    },
    {
      icon: "shower",
      title: "Modern Bathrooms",
      description: "Tiled bathrooms with showers, kept clean and well maintained.",
      confirmed: false,
    },
    {
      icon: "hotwater",
      title: "Hot Water",
      description: "Water heaters in the bathrooms for a warm shower at any time of day.",
      confirmed: false,
    },
    {
      icon: "wardrobe",
      title: "Wardrobe Storage",
      description: "Spacious wardrobes with mirrors, so you can unpack and settle in.",
      confirmed: false,
    },
    {
      icon: "lounge",
      title: "Living & Lounge Spaces",
      description: "Comfortable sitting rooms to relax, read or spend time together.",
      confirmed: false,
    },
    {
      icon: "dining",
      title: "Dining Area",
      description: "A dedicated dining space for shared meals and easy conversation.",
      confirmed: false,
    },
    {
      icon: "parking",
      title: "Covered Car Porch",
      description: "A covered porch at the front of the house for parking.",
      confirmed: false,
    },

    // Examples you can enable once confirmed (remove the // at the start of the line):
    // { icon: "wifi", title: "Wi-Fi", description: "Complimentary Wi-Fi throughout the house.", confirmed: true },
    // { icon: "breakfast", title: "Home-Cooked Breakfast", description: "Traditional Kerala breakfast served each morning.", confirmed: true },
    // { icon: "kitchen", title: "Kitchen Access", description: "A kitchen guests can use to prepare simple meals.", confirmed: true },
  ],
};
