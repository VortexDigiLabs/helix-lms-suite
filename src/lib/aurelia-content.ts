export const images = {
  hero: "/aurelia/images/hero.jpg",
  suiteAurelia: "/aurelia/images/suite-aurelia.jpg",
  suiteLoft: "/aurelia/images/suite-loft.jpg",
  suiteTerrace: "/aurelia/images/suite-terrace.jpg",
  diningMorning: "/aurelia/images/dining-morning.jpg",
  diningEvening: "/aurelia/images/dining-evening.jpg",
};

export const HELIX_URL = "/portal";
export const PUBLIC_CREDIT = "Powered by Helix LMS Suite | Interactive Training by LD Content Solutions";

export const hotel = {
  name: "The Aurelia Boutique Hotel",
  phoneDisplay: "+27 (0)11 555 0142",
  phoneHref: "tel:+27115550142",
  reservationsEmail: "reservations@theaurelia.co.za",
  conciergeEmail: "hello@theaurelia.co.za",
  address: {
    street: "18 Cedar Avenue",
    suburb: "Fourways",
    city: "Johannesburg",
    postal: "2191",
    country: "South Africa",
  },
};

export const fullAddress = `${hotel.address.street}, ${hotel.address.suburb}, ${hotel.address.city} ${hotel.address.postal}, ${hotel.address.country}`;

export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;

export const navLinks = [
  { label: "Suites", href: "#suites" },
  { label: "Dining", href: "#dining" },
  { label: "Experiences", href: "#experiences" },
];

export type Experience = {
  id: string;
  number: string;
  title: string;
  body: string;
  detail: string;
  link: { label: string; href: string };
  icon: "bed" | "table" | "concierge";
  surface: "sand" | "sage" | "sand-soft";
};

export const experiences: Experience[] = [
  {
    id: "suites",
    number: "01",
    title: "Bespoke Suites",
    body: "Fourteen rooms and suites, no two layouts alike. Hand-finished oak, stone-washed linen, a bath worth staying in for, and a bed you will remember by name.",
    detail: "Fourteen rooms & suites · One-of-a-kind layouts",
    link: { label: "Find your room", href: "#suites" },
    icon: "bed",
    surface: "sand",
  },
  {
    id: "dining",
    number: "02",
    title: "Courtyard Dining",
    body: "Breakfast under the olive tree, a long lunch from the plank, dinner by candlelight. Our kitchen is small on purpose: most things are made here, by hand, and the menu moves with seasonal Gauteng produce.",
    detail: "Guests & neighbours welcome · Tuesday to Sunday",
    link: { label: "See the table", href: "#dining" },
    icon: "table",
    surface: "sage",
  },
  {
    id: "concierge",
    number: "03",
    title: "Curated Local Concierge",
    body: "A Saturday morning market before the crowds, a private gallery visit, or a sought-after dinner table in Fourways and Sandton. Tell us how you like to wander and we will shape the day around it, with a driver if you would like one.",
    detail: "Markets · Galleries · Tables · Gardens · Day trips",
    link: { label: "Ask the concierge", href: `mailto:${hotel.conciergeEmail}?subject=Concierge%20request` },
    icon: "concierge",
    surface: "sand-soft",
  },
];

export type SuiteTagTone = "plum" | "sage" | "cream";

export type Suite = {
  id: string;
  name: string;
  tag: { label: string; tone: SuiteTagTone };
  rate: number;
  size: string;
  bed: string;
  sleeps: string;
  maxGuests: number;
  outlook: string;
  blurb: string;
  description: string;
  image: string;
  imageAlt: string;
  amenities: string[];
};

export const suites: Suite[] = [
  {
    id: "aurelia-suite",
    name: "The Aurelia Suite",
    tag: { label: "Exclusive suite", tone: "plum" },
    rate: 3200,
    size: "62 m²",
    bed: "King bed",
    sleeps: "Sleeps 2",
    maxGuests: 2,
    outlook: "Courtyard & sunset skyline",
    blurb: "Our signature suite: a deep balcony, a freestanding tub by the window, and room to be properly unhurried.",
    description:
      "The Aurelia takes the corner of the house, so the Highveld light arrives early and stays late. There is a king bed dressed in stone-washed linen, a sitting room for two, and a deep balcony wide enough for breakfast. The bathroom is the quiet showpiece: a freestanding tub by the window, a rain shower, and warm floors for crisp Johannesburg winter mornings.",
    image: images.suiteAurelia,
    imageAlt:
      "The Aurelia Suite: a king bed dressed in white linen against a warm clay-plaster wall, with woven pendant lights and a round mirror.",
    amenities: [
      "King-size bed with stone-washed linen",
      "Freestanding tub & rain shower",
      "Private balcony with a table for two",
      "Nespresso machine & SMEG kettle",
      "Curated minibar (first round on us)",
      "Blackout curtains & ceiling fan",
      "Fibre Wi-Fi and a proper writing desk",
      "Evening turndown with a small nightcap",
    ],
  },
  {
    id: "garden-courtyard-loft",
    name: "Garden Courtyard Loft",
    tag: { label: "Garden level", tone: "sage" },
    rate: 2450,
    size: "38 m²",
    bed: "Queen bed",
    sleeps: "Sleeps 2",
    maxGuests: 2,
    outlook: "Courtyard garden",
    blurb: "Shuttered doors open onto the courtyard lawn. A hideaway for slow mornings, long baths and early nights.",
    description:
      "Tucked at the back of the house, the Loft is all soft plaster, timber shutters and green light. The queen bed faces the garden, the armchair is made for reading, and a small table for two sits just outside your doors. The bathroom has a deep soaking tub and a window that catches the afternoon.",
    image: images.suiteLoft,
    imageAlt:
      "Garden Courtyard Loft: a quiet sitting corner with two armchairs, a round table with fresh flowers and shuttered doors opening to the garden.",
    amenities: [
      "Queen-size bed with cotton percale",
      "Shuttered doors opening onto the garden",
      "Deep soaking tub & separate shower",
      "Private courtyard table and two chairs",
      "Filtered still and sparkling water",
      "Bluetooth radio & charging point",
      "Fibre Wi-Fi",
      "In-room safe",
    ],
  },
  {
    id: "executive-terrace",
    name: "Executive Terrace",
    tag: { label: "Top floor", tone: "cream" },
    rate: 2950,
    size: "46 m² + terrace",
    bed: "King bed or twins",
    sleeps: "Sleeps 2 + 1",
    maxGuests: 3,
    outlook: "Tree-lined Fourways canopy",
    blurb: "The top floor, with a wraparound terrace. Quiet leafy treetops on one side, warm evening sky on the other.",
    description:
      "Our most private room sits on the top floor, above the noise and level with the birds. A king bed (made up as twins on request), a sofa beside the terrace doors, and a wraparound outdoor space with a table for four. Mornings begin with bird song; evenings end with golden Highveld sunsets.",
    image: images.suiteTerrace,
    imageAlt:
      "Executive Terrace: a bright suite with a vaulted arch over the bed, woven bedside screens and soft white linen.",
    amenities: [
      "King bed or twin beds on request",
      "Wraparound terrace with dining for four",
      "Marble walk-in rain shower",
      "Sofa daybed for a third guest",
      "Nespresso machine & stocked minibar",
      "Desk with fibre Wi-Fi",
      "Sundowner trolley on arrival",
      "Air conditioning & ceiling fan",
    ],
  },
];

export type Testimonial = {
  quote: string;
  name: string;
  origin: string;
  stay: string;
};

export const testimonials: Testimonial[] = [
  {
    quote:
      "We came for three nights and stayed five. It is the small things: coffee at exactly the right moment, a warm welcome in the courtyard, and our bookmarks left right where we had put them.",
    name: "Lindiwe & Kabelo M.",
    origin: "Pretoria",
    stay: "Stayed in The Aurelia Suite",
  },
  {
    quote:
      "I have lost count of the hotels I have stayed in for work in Johannesburg. This is the first one I have been reluctant to leave. Quiet, elegant, and the terrace alone is worth the trip.",
    name: "Anna-Lena Weiss",
    origin: "Berlin",
    stay: "Stayed in the Executive Terrace",
  },
  {
    quote:
      "The team planned our Saturday in Fourways as if it were their own day off: the morning market before the crowds, a gallery visit, and the best table in the house that evening. We have never been so well looked after.",
    name: "Rahul & Meera N.",
    origin: "Durban",
    stay: "Stayed in the Garden Courtyard Loft",
  },
  {
    quote:
      "Elegant without ever being stiff. We arrived as guests and left as regulars, already planning our return for the winter season when the fire in the lounge is at its best.",
    name: "Thandi & Sipho M.",
    origin: "Fourways, Johannesburg",
    stay: "Stayed in The Aurelia Suite",
  },
];
