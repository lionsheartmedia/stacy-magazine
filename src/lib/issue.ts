// Single editable masthead constant — change this one string to rename the magazine everywhere.
export const MASTHEAD = "STACY";

export const ISSUE_META = {
  subtitle: "Fashion Magazine",
  issueNumber: "ISSUE 01",
  year: "2026",
  editionLine: "STACY · ISSUE 01 · 2026",
  barcodeText: "2026-01-STACY",
  contactEmail: "editorial@stacymagazine.com",
} as const;

// Page order: 01 Cover, 02 Index, 03 Season, 04 Power, 05 Lookbook, 06 Contact.
export const COVER_COPY = {
  folio: "01",
  image: "/images/cover.jpg",
  imageAlt: "Black-and-white cover portrait in a white tailored suit, black silk scarf, leather gloves and sunglasses",
  leftLines: ["THE NEW", "FACE OF", "ELEGANCE"],
  rightHeadline: ["THE POWER", "ISSUE"],
  rightQuote: "STYLE IS ABOUT INSTINCT. REAL FASHION NEVER WHISPERS.",
  bottomLeftLabel: ["EXCLUSIVE", "PHOTOGRAPH", "EDITION 01"],
  bottomRightKicker: "MODEL OF THE MOMENT",
  bottomRightScript: "Fierce & Fearless",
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
  folio: "02",
  scriptPrefix: "Inside the Issue",
  headline: "INDEX",
  lead: "Six chapters in black, white and silver gelatin, bound as one.",
  chapters: [
    {
      number: "01",
      title: "The New Face of Elegance",
      subtitle: "Cover Portrait & Masthead Study",
      page: "P. 01",
      target: "#cover",
      image: "/images/cover.jpg",
      alt: "Cover portrait in a white tailored suit and sunglasses",
    },
    {
      number: "02",
      title: "Index",
      subtitle: "The Contents of Issue 01",
      page: "P. 02",
      target: "#index",
      image: "/images/index-02.jpg",
      alt: "Index contents page preview",
    },
    {
      number: "03",
      title: "The Season: Trends 2026",
      subtitle: "Tailored Ivory & Architectural Form",
      page: "P. 03",
      target: "#season",
      image: "/images/season.jpg",
      alt: "The Season tailored ivory portrait preview",
    },
    {
      number: "04",
      title: "The Power Issue",
      subtitle: "Wide-Brim Shadows & Quiet Poise",
      page: "P. 04",
      target: "#power",
      image: "/images/power.jpg",
      alt: "The Power Issue portrait preview",
    },
    {
      number: "05",
      title: "Nocturne in Silk",
      subtitle: "Black Silk Bias-Cut Evening Gown",
      page: "P. 05",
      target: "#lookbook",
      image: "/images/index-01.jpg",
      alt: "Nocturne in Silk evening gown preview",
    },
    {
      number: "06",
      title: "Private Correspondence",
      subtitle: "Sealed Letters to the Editorial Desk",
      page: "P. 06",
      target: "#contact",
      image: "/images/index-02.jpg",
      alt: "Private Correspondence preview",
    },
  ] as IndexChapter[],
};

export const SEASON_COPY = {
  folio: "03",
  scriptPrefix: "The",
  headline: "SEASON",
  subhead: "TRENDS 2026",
  image: "/images/season.jpg",
  imageAlt: "White tailored suit, black silk scarf and gloves, tilting sunglasses down",
  verticalCredit: "PHOTOGRAPHED FOR STACY",
  pullQuote: "She walks not to be seen, but to be felt.",
  paragraphs: [
    "Fashion is not for the faint-hearted. It belongs to the ones who dare to redefine beauty on their own terms. In this issue, we step into the unapologetic world of sharp tailoring, monochrome discipline, and silhouettes that command the room before a word is spoken.",
    "She walks not to be seen, but to be felt. Draped in crisp ivory and stark shadow, her presence lingers like the echo of a whispered melody. Here, we celebrate elegance as a quiet rebellion—where restraint becomes strength and precision becomes the loudest voice of all.",
    "Shot exclusively for this edition, the Season portfolio explores the tension between grace and edge. In raw monochrome, every frame reveals a deeper layer of the modern muse—unfiltered, untamed, and unforgettable.",
  ],
} as const;

export const POWER_COPY = {
  folio: "04",
  verticalTitle: "The Power Issue",
  verticalScript: "Stacy Edition",
  image: "/images/power.jpg",
  imageAlt: "Black-and-white high-fashion portrait in a wide-brim hat",
  columns: [
    "In a world where trends shift with the wind, true style remains permanent. This season, we explore the artistry of quiet confidence—unfolding in silhouettes that whisper rather than shout. Inspired by the architecture of grace, every frame tells a story beyond fabric and form.",
    "Presence is never accidental. It lives in the turn of a shoulder, the shadow beneath a wide brim, and the poise that holds a lens completely still. From structured monochrome tailoring to timeless evening lines, this issue honors the discipline of unmistakable poise.",
  ],
} as const;

export interface LookbookFrame {
  id: string;
  number: string;
  title: string;
  caption: string;
  image: string;
  alt: string;
  aspect: string;
  fit?: "cover" | "contain";
}

export const LOOKBOOK_COPY = {
  folio: "05",
  scriptPrefix: "Monochrome Studies",
  headline: "LOOKBOOK",
  lead: "Ten plates in satin, ivory, tailoring, straw and a white suit, shot in hard studio light, and one afternoon under an oak.",
  frames: [
    {
      id: "plate-01",
      number: "PLATE 01",
      title: "Sculpted Shadow",
      caption: "Black satin column dress with an unbranded black felt hat.",
      image: "/images/gallery-01.jpg",
      alt: "Black satin column dress and black felt hat, plate 01",
      aspect: "aspect-[3/4]",
    },
    {
      id: "plate-02",
      number: "PLATE 02",
      title: "Ivory Structure",
      caption: "Ivory sculptural dress with architectural shoulders and folded panels.",
      image: "/images/gallery-02.jpg",
      alt: "Ivory sculptural dress with architectural shoulders, plate 02",
      aspect: "aspect-[3/4]",
    },
    {
      id: "plate-03",
      number: "PLATE 03",
      title: "Velvet Contrast",
      caption: "Tailored jacket, leaning forward in a leopard-print armchair.",
      image: "/images/gallery-03.jpg",
      alt: "Tailored jacket on a leopard armchair, plate 03",
      aspect: "aspect-[3/4]",
      fit: "contain",
    },
    {
      id: "plate-04",
      number: "PLATE 04",
      title: "After Midnight",
      caption: "Black straw wide-brim hat over a strappy top.",
      image: "/images/gallery-04.jpg",
      alt: "Black straw wide-brim hat and strappy top, plate 04",
      aspect: "aspect-[3/4]",
    },
    {
      id: "plate-05",
      number: "PLATE 05",
      title: "Black Tuxedo Blazer",
      caption: "Black tuxedo, seated and leaning forward",
      image: "/images/extra-01.jpg",
      alt: "Black tuxedo blazer, plate 05",
      aspect: "aspect-[3/4]",
    },
    {
      id: "plate-06",
      number: "PLATE 06",
      title: "Birdcage Veil",
      caption: "Birdcage veil over a strapless velvet dress",
      image: "/images/extra-02.jpg",
      alt: "Birdcage veil over a strapless velvet dress, plate 06",
      aspect: "aspect-[3/4]",
    },
    {
      id: "plate-07",
      number: "PLATE 07",
      title: "Sculptural White Coat",
      caption: "Sculptural white coat",
      image: "/images/extra-03.jpg",
      alt: "Sculptural white coat, plate 07",
      aspect: "aspect-[3/4]",
    },
    {
      id: "plate-08",
      number: "PLATE 08",
      title: "Black Satin Gown",
      caption: "Black satin halter gown, seated on a leather bench",
      image: "/images/extra-04.jpg",
      alt: "Black satin gown, plate 08",
      aspect: "aspect-[3/4]",
    },
    {
      id: "plate-09",
      number: "PLATE 09",
      title: "Over the Lenses",
      caption: "White tailored suit and black silk scarf, looking over lowered sunglasses.",
      image: "/images/white-suit-02.jpg",
      alt: "White tailored suit, looking over lowered sunglasses, plate 09",
      aspect: "aspect-[3/4]",
    },
    {
      id: "plate-10",
      number: "PLATE 10",
      title: "Ivory Tailoring",
      caption: "White tailored suit, biting the temple of her sunglasses.",
      image: "/images/white-suit-03.jpg",
      alt: "White tailored suit, sunglasses held to the lips, plate 10",
      aspect: "aspect-[3/4]",
    },
  ] as LookbookFrame[],
};

export const LOOKBOOK_BAND = {
  number: "PLATE 11",
  title: "Under the Oak",
  caption: "Long coat, white tee and flared jeans, seated at the base of an oak above rolling hills.",
  image: "/images/index-03.jpg",
  alt: "Seated at the base of a large oak on rolling hills in a long coat, white tee and flared jeans",
} as const;

export const CONTACT_COPY = {
  folio: "06",
  scriptPrefix: "Sealed With a Kiss",
  headline: "CONTACT",
  lead: "Bookings, press inquiries and private commissions, answered by the editorial desk.",
  envelopeScript: "Write to Us",
  envelopeNote: "LEAVE YOUR DETAILS AND OUR EDITORIAL DESK WILL RESPOND WITHIN 24 HOURS.",
} as const;

export const PHOTO_CREDIT = "Photographed for STACY";
