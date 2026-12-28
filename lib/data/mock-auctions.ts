export type LotCondition = "Mint" | "Very Good" | "Good";
export type LotStatus = "LIVE" | "UPCOMING";

export interface MockAuctionLot {
  id: string;
  lotNumber: string;
  title: string;
  discoverTitle: string;
  category: string;
  city: string;
  condition: LotCondition;
  status: LotStatus;
  startsAtIst?: string;
  currentBidPaise: number;
  initialSecondsLeft: number;
  image: string;
  imageAlt: string;
  featured?: boolean;
}

export const HERO_LOT: MockAuctionLot = {
  id: "lot-024",
  lotNumber: "LOT 024",
  title: "Nikon F3 HP (1982) - 50mm f/1.4",
  discoverTitle: "Nikon F3 HP 35mm SLR",
  category: "Photography",
  city: "New Delhi",
  condition: "Mint",
  status: "LIVE",
  currentBidPaise: 1850000, // ₹18,500
  initialSecondsLeft: 4 * 60 + 18,
  image: "/images/hero-nikon.jpg",
  imageAlt:
    "Nikon F3 HP (1982) 35mm film camera with 50mm f/1.4 lens on travertine stone",
  featured: true,
};

export const LANDING_LIVE_LOTS: MockAuctionLot[] = [
  {
    id: "lot-031",
    lotNumber: "LOT 031",
    title: "Marantz 2230 Receiver",
    discoverTitle: "Marantz 2230 Receiver",
    category: "Vintage Audio",
    city: "Mumbai",
    condition: "Very Good",
    status: "LIVE",
    currentBidPaise: 3400000, // ₹34,000
    initialSecondsLeft: 2 * 60 + 5,
    image: "/images/lot-marantz.jpg",
    imageAlt: "Vintage Marantz 2230 stereo receiver on a wooden shelf",
  },
  {
    id: "lot-019",
    lotNumber: "LOT 019",
    title: "Omega Seamaster 1966",
    discoverTitle: "Omega Seamaster 1966",
    category: "Timepieces",
    city: "New Delhi",
    condition: "Very Good",
    status: "LIVE",
    currentBidPaise: 2850000, // ₹28,500
    initialSecondsLeft: 3 * 60 + 42,
    image: "/images/lot-omega.jpg",
    imageAlt: "Vintage 1966 Omega Seamaster dress watch on dark wood",
  },
  {
    id: "lot-042",
    lotNumber: "LOT 042",
    title: "Chandigarh Teak Chair",
    discoverTitle: "Chandigarh Teak Chair",
    category: "Furniture",
    city: "Ahmedabad",
    condition: "Good",
    status: "LIVE",
    currentBidPaise: 2200000, // ₹22,000
    initialSecondsLeft: 4 * 60 + 37,
    image: "/images/lot-chair.jpg",
    imageAlt: "Mid-century Chandigarh teak and cane armchair in sunlit room",
  },
  {
    id: "lot-056",
    lotNumber: "LOT 056",
    title: "Royal Enfield Classic 350",
    discoverTitle: "Royal Enfield Classic 350",
    category: "Motorcycles",
    city: "Bengaluru",
    condition: "Mint",
    status: "LIVE",
    currentBidPaise: 12500000, // ₹1,25,000
    initialSecondsLeft: 5 * 60 + 32,
    image: "/images/lot-enfield.jpg",
    imageAlt:
      "Classic gunmetal Royal Enfield Classic 350 motorcycle in a sandstone courtyard",
  },
];

export const DISCOVER_LOTS: MockAuctionLot[] = [
  HERO_LOT,
  ...LANDING_LIVE_LOTS,
  {
    id: "lot-063",
    lotNumber: "LOT 063",
    title: "Banarasi Zari Brocade",
    discoverTitle: "Banarasi Zari Brocade",
    category: "Textiles",
    city: "Varanasi",
    condition: "Mint",
    status: "UPCOMING",
    startsAtIst: "19:30 IST",
    currentBidPaise: 1600000, // ₹16,000
    initialSecondsLeft: 0,
    image: "/images/lot-brocade.jpg",
    imageAlt: "Folded crimson and gold Banarasi Zari brocade silk on travertine",
  },
  {
    id: "lot-071",
    lotNumber: "LOT 071",
    title: "Spun Brass Desk Lamp",
    discoverTitle: "Spun Brass Desk Lamp",
    category: "Lighting",
    city: "Pune",
    condition: "Very Good",
    status: "UPCOMING",
    startsAtIst: "19:45 IST",
    currentBidPaise: 950000, // ₹9,500
    initialSecondsLeft: 0,
    image: "/images/lot-lamp.jpg",
    imageAlt: "Mid-century spun antique brass desk lamp on travertine desk",
  },
  {
    id: "lot-078",
    lotNumber: "LOT 078",
    title: "Leica M3 Double Stroke",
    discoverTitle: "Leica M3 Double Stroke",
    category: "Photography",
    city: "Kolkata",
    condition: "Very Good",
    status: "LIVE",
    currentBidPaise: 6800000, // ₹68,000
    initialSecondsLeft: 1 * 60 + 6,
    image: "/images/lot-leica.jpg",
    imageAlt: "Vintage silver chrome Leica M3 Double Stroke rangefinder camera",
  },
];

export const DISCOVER_CATEGORIES = [
  "All",
  "Photography",
  "Vintage Audio",
  "Timepieces",
  "Furniture",
  "Motorcycles",
  "Textiles",
  "Lighting",
] as const;

export const DISCOVER_CONDITIONS: readonly ("All" | LotCondition)[] = [
  "All",
  "Mint",
  "Very Good",
  "Good",
];

// Buyer Dashboard dummy data (placeholder until wired to Prisma queries)
export const BUYER_SPOTLIGHT = {
  lotNumber: "LOT 024",
  category: "PHOTOGRAPHY",
  title: "Nikon F3 HP (1982) · 50mm f/1.4",
  summary:
    "Another bidder has surpassed your ₹18,000 offer in the 19:00–19:07 IST evening sale.",
  yourBidPaise: 1800000,
  currentBidPaise: 1850000,
  initialSecondsLeft: 3 * 60 + 24,
  image: "/images/hero-nikon.jpg",
  imageAlt: "Nikon F3 HP (1982) 35mm film camera on travertine plinth",
  status: "OUTBID" as const,
};

export const BUYER_ACTIVE_BIDS = [
  {
    id: "lot-031",
    lotNumber: "LOT 031",
    title: "Marantz 2230 Stereo Receiver",
    bidPaise: 3400000,
    initialSecondsLeft: 14,
    status: "Leading" as const,
    image: "/images/lot-marantz.jpg",
    imageAlt: "Marantz 2230 Stereo Receiver",
  },
  {
    id: "lot-019",
    lotNumber: "LOT 019",
    title: "Omega Seamaster De Ville 1966",
    bidPaise: 2850000,
    initialSecondsLeft: 0,
    status: "Outbid" as const,
    image: "/images/lot-omega.jpg",
    imageAlt: "Omega Seamaster De Ville 1966",
  },
];

export const BUYER_WATCHLIST_ENDING = [
  {
    id: "lot-078",
    lotNumber: "LOT 078",
    title: "Leica M3 Double Stroke",
    currentBidPaise: 6800000,
    initialSecondsLeft: 1 * 60 + 6,
    image: "/images/lot-leica.jpg",
    imageAlt: "Leica M3 Double Stroke rangefinder camera",
  },
  {
    id: "lot-042",
    lotNumber: "LOT 042",
    title: "Chandigarh Teak Chair",
    currentBidPaise: 2200000,
    initialSecondsLeft: 2 * 60 + 46,
    image: "/images/lot-chair.jpg",
    imageAlt: "Chandigarh Teak Chair",
  },
  {
    id: "lot-082",
    lotNumber: "LOT 082",
    title: "Hasselblad 500C/M Planar",
    currentBidPaise: 9400000,
    initialSecondsLeft: 3 * 60 + 11,
    image: "/images/lot-hasselblad.jpg",
    imageAlt: "Hasselblad 500C/M Planar medium format camera",
  },
];

export const BUYER_RECENT_WIN = {
  lotNumber: "LOT 017",
  closedAtIst: "CLOSED 18:47 IST",
  title: "HMT Janata Mechanical Watch",
  winningAmountPaise: 475000, // ₹4,750
  image: "/images/lot-hmt.jpg",
  imageAlt: "HMT Janata Mechanical Watch",
};

export const BUYER_ALERTS = [
  {
    id: "alert-1",
    lot: "LOT 024 Nikon F3 HP",
    message: "Outbid on",
    detail: "(₹18,500)",
    timeIst: "19:03 IST",
  },
  {
    id: "alert-2",
    lot: "LOT 017 HMT Janata",
    message: "Result recorded for",
    detail: "",
    timeIst: "18:47 IST",
  },
  {
    id: "alert-3",
    lot: "LOT 031 Marantz 2230",
    message: "Leading bid confirmed on",
    detail: "(₹34,000)",
    timeIst: "18:41 IST",
  },
];

export const BUYER_RECENTLY_VIEWED = [
  {
    id: "lot-082",
    lotNumber: "LOT 082",
    title: "Hasselblad 500C/M Planar",
    meta: "₹94,000",
    image: "/images/lot-hasselblad.jpg",
    imageAlt: "Hasselblad 500C/M Planar",
  },
  {
    id: "lot-063",
    lotNumber: "LOT 063",
    title: "Banarasi Zari Brocade",
    meta: "Starts 19:30 IST",
    image: "/images/lot-brocade.jpg",
    imageAlt: "Banarasi Zari Brocade",
  },
  {
    id: "lot-042",
    lotNumber: "LOT 042",
    title: "Chandigarh Teak Chair",
    meta: "₹22,000",
    image: "/images/lot-chair.jpg",
    imageAlt: "Chandigarh Teak Chair",
  },
];

export function formatINR(paise: number): string {
  const rupees = Math.round(paise / 100);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(rupees);
}
