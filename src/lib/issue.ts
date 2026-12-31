// Single editable masthead constant — change this one string to rename the magazine everywhere.
export const MASTHEAD = "STACY";

export const ISSUE_META = {
  subtitle: "Fashion Magazine",
  issueNumber: "ISSUE 01",
  year: "2026",
  editionLine: "THE MOON HIGH-FASHION EDITION · ISSUE 01 · 2026",
  barcodeText: "2026-01-STACY",
  contactEmail: "editorial@stacymagazine.com",
} as const;

export const COVER_COPY = {
  image: "/images/cover.jpg",
  imageAlt: "Black-and-white close-up editorial beauty portrait for the cover",
  leftLines: ["THE NEW", "FACE OF", "ELEGANCE"],
  rightHeadline: ["PARIS", "COUTURE"],
  rightQuote: "STYLE IS ABOUT INSTINCT. REAL FASHION NEVER WHISPERS.",
  bottomLeftLabel: ["EXCLUSIVE", "PHOTOGRAPH", "EDITION 01"],
  bottomRightKicker: "MODEL OF THE MOMENT",
  bottomRightScript: "Fierce & Fearless",
} as const;

export const SEASON_COPY = {
  folio: "02",
  scriptPrefix: "The",
  headline: "SEASON",
  subhead: "TRENDS 2026",
  image: "/images/season.jpg",
  imageAlt: "Editorial monochrome portrait in tailored white",
  verticalCredit: "PHOTOGRAPH · EDITORIAL ARCHIVE",
  paragraphs: [
    "Fashion is not for the faint-hearted. It belongs to the ones who dare to redefine beauty on their own terms. In this issue, we step into the unapologetic world of sharp tailoring, monochrome discipline, and silhouettes that command the room before a word is spoken.",
    "She walks not to be seen, but to be felt. Draped in crisp ivory and stark shadow, her presence lingers like the echo of a whispered melody. Here, we celebrate elegance as a quiet rebellion—where restraint becomes strength and precision becomes the loudest voice of all.",
    "Shot exclusively for this edition, the Season portfolio explores the tension between grace and edge. In raw monochrome, every frame reveals a deeper layer of the modern muse—unfiltered, untamed, and unforgettable.",
  ],
} as const;

export const POWER_COPY = {
  folio: "03",
  verticalTitle: "The Power Issue",
  verticalScript: "Stacy Edition",
  image: "/images/power.jpg",
  imageAlt: "Black-and-white high-fashion portrait in a wide-brim hat",
  columns: [
    "In a world where trends shift with the wind, true style remains permanent. This season, we explore the artistry of quiet confidence—unfolding in silhouettes that whisper rather than shout. Inspired by the architecture of grace, every frame tells a story beyond fabric and form.",
    "Presence is never accidental. It lives in the turn of a shoulder, the shadow beneath a wide brim, and the poise that holds a lens completely still. From structured monochrome tailoring to timeless evening lines, this issue honors the discipline of unmistakable poise.",
  ],
} as const;

export interface IndexChapter {
  number: string;
  title: string;
  subtitle: string;
  page: string;
  target: string;
  image: string;
  alt: string;
}

export const INDEX_COPY = {
  folio: "04",
  scriptPrefix: "Inside the Issue",
  headline: "INDEX",
  lead: "Five chapters pressed in black, white, and heavy cotton stock. Hover any chapter to preview the frame.",
  chapters: [
    {
      number: "01",
      title: "The New Face of Elegance",
      subtitle: "Cover Portrait & Masthead Study",
      page: "P. 01",
      target: "#cover",
      image: "/images/cover.jpg",
      alt: "Cover beauty portrait preview",
    },
    {
      number: "02",
      title: "The Season: Trends 2026",
      subtitle: "Tailored White & Architectural Form",
      page: "P. 14",
      target: "#season",
      image: "/images/season.jpg",
      alt: "The Season tailored white portrait preview",
    },
    {
      number: "03",
      title: "The Power Issue",
      subtitle: "Wide-Brim Shadows & Quiet Poise",
      page: "P. 28",
      target: "#power",
      image: "/images/power.jpg",
      alt: "The Power Issue portrait preview",
    },
    {
      number: "04",
      title: "Nocturne in Silk",
      subtitle: "Studio Light & Sculpted Contrast",
      page: "P. 42",
      target: "#lookbook",
      image: "/images/index-01.jpg",
      alt: "Nocturne in Silk monochrome preview",
    },
    {
      number: "05",
      title: "Private Correspondence",
      subtitle: "Direct Line to the Editorial Desk",
      page: "P. 58",
      target: "#contact",
      image: "/images/index-02.jpg",
      alt: "Private Correspondence preview",
    },
  ] as IndexChapter[],
};

export interface LookbookFrame {
  id: string;
  number: string;
  title: string;
  caption: string;
  image: string;
  alt: string;
  aspect: string;
}

export const LOOKBOOK_COPY = {
  folio: "05",
  scriptPrefix: "Monochrome Studies",
  headline: "LOOKBOOK",
  lead: "Select any frame to inspect the full-bleed plate. All imagery is prepared for direct swap once the new portrait session lands.",
  frames: [
    {
      id: "plate-01",
      number: "PLATE 01",
      title: "Sculpted Shadow",
      caption: "High-contrast studio frame, silver-gelatin grade.",
      image: "/images/gallery-01.jpg",
      alt: "Monochrome studio fashion portrait plate 01",
      aspect: "aspect-[3/4]",
    },
    {
      id: "plate-02",
      number: "PLATE 02",
      title: "Ivory Structure",
      caption: "Architectural shoulder line in natural daylight.",
      image: "/images/gallery-02.jpg",
      alt: "Monochrome studio fashion portrait plate 02",
      aspect: "aspect-[4/5]",
    },
    {
      id: "plate-03",
      number: "PLATE 03",
      title: "Velvet Contrast",
      caption: "Quiet poise captured on medium-format monochrome.",
      image: "/images/gallery-03.jpg",
      alt: "Monochrome studio fashion portrait plate 03",
      aspect: "aspect-[4/5]",
    },
    {
      id: "plate-04",
      number: "PLATE 04",
      title: "After Midnight",
      caption: "Unfiltered grain and crisp editorial framing.",
      image: "/images/gallery-04.jpg",
      alt: "Monochrome studio fashion portrait plate 04",
      aspect: "aspect-[3/4]",
    },
  ] as LookbookFrame[],
};

export const CONTACT_COPY = {
  folio: "06",
  scriptPrefix: "Sealed With a Kiss",
  headline: "CONTACT",
  lead: "Bookings, press inquiries, and private commissions. Tap the sealed envelope to drop our correspondence card onto the desk.",
  envelopeScript: "Write to Us",
  envelopeNote: "LEAVE YOUR DETAILS AND OUR EDITORIAL DESK WILL RESPOND WITHIN 24 HOURS.",
} as const;
