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
    whatsapp: "919847082894",

    // Telephone number as you want it displayed, e.g. "+91 XXXXX XXXXX".
    // For more than one number, use a list: ["+91 XXXXX XXXXX", "+91 XXXXX XXXXX"]. The first is the main number.
    phone: ["+91 98470 82894", "+91 95390 00641"],

    // Email address for enquiries.
    email: "illamhomestay2026@gmail.com",
  },

  location: {
    // Postal address. Leave a field empty if it does not apply.
    address: {
      // One line, or a list of lines: ["House name / number", "Road or area"].
      street: ["TC 25/3233(1), House No. D5", "Vanchiyoor Residents Association, Vanchiyoor P.O."],
      landmark: "Near Uppidamoodu Bridge, opposite Zephyr Institute", // optional, helps with directions
      locality: "Trivandrum",   // village / town / city
      district: "",
      region: "Kerala",
      postalCode: "695035",
      country: "India",
    },

    // What Google Maps should search for, e.g. "Illam Homestay, <town>, Kerala".
    // Used for the map, the "Get Directions" button and the "Open in Google Maps" link.
    // This points to Uppidamoodu Bridge, the landmark next to the house (Google Maps does not
    // know the residents' association). For an exact pin, add the coordinates or the Google Maps share link below.
    mapsQuery: "Uppidamoodu Bridge, Vanchiyoor, Thiruvananthapuram, Kerala 695035",

    // Optional: exact coordinates (more precise than mapsQuery), e.g. 9.9312 and 76.2673.
    latitude: null,
    longitude: null,

    // Optional: your Google Maps share link (https://maps.app.goo.gl/...).
    mapsLink: "",

    // Optional: the "src" URL from Google Maps → Share → Embed a map
    // (must start with https://www.google.com/maps/embed). Overrides mapsQuery for the map only.
    mapEmbedUrl: "",

    // Verified nearby places only, e.g. { name: "Place name", distance: "4 km" }. The distance is optional.
    nearby: [
      { name: "Sree Padmanabhaswamy Temple, East Fort" },
      { name: "Attukal Temple" },
      { name: "Thampanoor Railway Station" },
      { name: "Trivandrum International Airport (TRV)" },
    ],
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
   * All of these are confirmed by the hosts (`confirmed: true`).
   * If you add a facility you are not yet sure of, set `confirmed: false`:
   * unconfirmed items show a "To be confirmed" tag while showPlaceholders is true,
   * and are hidden when it is false.
   *
   * Available icons: ac, linen, shower, hotwater, wardrobe, lounge, dining, parking,
   * wifi, fan, kitchen, tv, breakfast, garden, power, key, leaf, bed, kettle
   */
  facilities: [
    {
      icon: "ac",
      title: "Air-Conditioned Rooms",
      description: "Air-conditioning in our double bedrooms, Illam Malar and Illam Tara. Illam Nila is a well-ventilated non-AC room.",
      confirmed: true,
    },
    {
      icon: "shower",
      title: "Private Attached Bathrooms",
      description: "Every room has its own attached bathroom. The AC rooms add a water heater for a warm shower.",
      confirmed: true,
    },
    {
      icon: "wifi",
      title: "Wi-Fi",
      description: "Reliable Wi-Fi in every room, for keeping in touch with family or working remotely.",
      confirmed: true,
    },
    {
      icon: "tv",
      title: "Television",
      description: "A TV in every room for relaxing in the evening.",
      confirmed: true,
    },
    {
      icon: "wardrobe",
      title: "Almirah Storage",
      description: "A spacious almirah (wardrobe) in every room, so you can unpack and settle in, even for a long stay.",
      confirmed: true,
    },
    {
      icon: "bed",
      title: "Extra-Soft Mattresses",
      description: "Comfortable beds made up with extra-soft mattresses for a restful night.",
      confirmed: true,
    },
    {
      icon: "kettle",
      title: "Electric Kettle",
      description: "An in-room kettle in the AC rooms for tea, coffee or warm water at any hour.",
      confirmed: true,
    },
    {
      icon: "lounge",
      title: "Common Hall",
      description: "A spacious shared hall where every guest is welcome to relax and unwind.",
      confirmed: true,
    },
    {
      icon: "kitchen",
      title: "Kitchen Access",
      description: "Use of the kitchen is included when you book the whole property.",
      confirmed: true,
    },
    {
      icon: "linen",
      title: "Fresh Linen & Towels",
      description: "Crisp white bed linen and fresh towels, ready for your arrival.",
      confirmed: true,
    },
    {
      icon: "dining",
      title: "Dining Area",
      description: "A dedicated dining space for shared meals and easy conversation.",
      confirmed: true,
    },
    {
      icon: "parking",
      title: "Covered Car Porch",
      description: "A covered porch at the front of the house for parking.",
      confirmed: true,
    },

    // Example you can enable once confirmed (remove the // at the start of the line):
    // { icon: "breakfast", title: "Home-Cooked Breakfast", description: "Traditional Kerala breakfast served each morning.", confirmed: true },
  ],
};
