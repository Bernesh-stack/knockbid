// Typed dummy data for Seller screens not yet wired to live auctions/bidding.
// Prices are in integer paise (₹1 = 100 paise) matching Prisma schema convention.

export const SELLER_SPOTLIGHT = {
  id: "lot-038",
  lotNumber: "LOT 038",
  productCode: "P-091",
  title: "Thorens TD-160 Walnut Turntable",
  highestBidPaise: 2450000, // ₹24,500
  initialSecondsLeft: 3 * 60 + 32,
  bidCount: 8,
  bidderCount: 5,
  windowIst: "19:00–19:08 IST",
  durationLabel: "8 minutes",
  startsAtPaise: 2000000, // ₹20,000
  incrementPaise: 50000, // ₹500
  image: "/images/lot-thorens.jpg",
  imageAlt: "Vintage 1974 Thorens TD-160 walnut turntable with dust cover open",
};

export const SELLER_BID_TAPE = [
  { id: "bt-1", bidder: "V***m", city: "Mumbai", amountPaise: 2450000, timeIst: "19:03:48" },
  { id: "bt-2", bidder: "S***r", city: "Pune", amountPaise: 2400000, timeIst: "19:03:11" },
  { id: "bt-3", bidder: "V***m", city: "Mumbai", amountPaise: 2300000, timeIst: "19:02:29" },
  { id: "bt-4", bidder: "S***r", city: "Pune", amountPaise: 2250000, timeIst: "19:02:00" },
  { id: "bt-5", bidder: "A***k", city: "Delhi", amountPaise: 2200000, timeIst: "19:01:40" },
  { id: "bt-6", bidder: "V***m", city: "Mumbai", amountPaise: 2150000, timeIst: "19:01:16" },
  { id: "bt-7", bidder: "R***n", city: "Kochi", amountPaise: 2100000, timeIst: "19:00:52" },
  { id: "bt-8", bidder: "K***a", city: "Chennai", amountPaise: 2000000, timeIst: "19:00:14" },
];

export const SELLER_NEXT_SCHEDULED = {
  lotNumber: "LOT 048",
  productCode: "P-088",
  windowIst: "19:30–19:38 IST",
  title: "Marantz 2230 Stereo Receiver",
  startingPricePaise: 2800000,
  incrementPaise: 100000,
  image: "/images/lot-marantz.jpg",
  imageAlt: "Marantz 2230 Stereo Receiver",
};

export const SELLER_RECENT_EVENTS = [
  { id: "ev-1", text: "New bid ₹24,500 on LOT 038 Thorens TD-160", timeIst: "19:03 IST" },
  { id: "ev-2", text: "Sale opened for LOT 038 Thorens TD-160", timeIst: "19:00 IST" },
  { id: "ev-3", text: "Draft saved for P-079 Spun Brass Desk Lamp", timeIst: "17:40 IST" },
];

export type ManagedAuctionStatus =
  | "Active"
  | "Scheduled"
  | "Completed"
  | "Cancelled";

export interface ManagedAuctionRow {
  id: string;
  lotNumber: string;
  title: string;
  status: ManagedAuctionStatus;
  windowIst: string;
  duration: string;
  priceLabel: string;
  bids: number;
  image: string;
  imageAlt: string;
}

export const SELLER_MANAGED_AUCTIONS: ManagedAuctionRow[] = [
  {
    id: "lot-038",
    lotNumber: "LOT 038",
    title: "Thorens TD-160 Turntable",
    status: "Active",
    windowIst: "19:00–19:08 IST",
    duration: "8 min",
    priceLabel: "₹24,500",
    bids: 8,
    image: "/images/lot-thorens.jpg",
    imageAlt: "Thorens TD-160 Turntable",
  },
  {
    id: "lot-052",
    lotNumber: "LOT 052",
    title: "Walnut & Cane Lounge Chair",
    status: "Scheduled",
    windowIst: "19:15–19:22 IST",
    duration: "7 min",
    priceLabel: "Starts ₹12,000",
    bids: 0,
    image: "/images/lot-chair.jpg",
    imageAlt: "Walnut and cane lounge chair",
  },
  {
    id: "lot-048",
    lotNumber: "LOT 048",
    title: "Marantz 2230 Stereo Receiver",
    status: "Scheduled",
    windowIst: "19:30–19:38 IST",
    duration: "8 min",
    priceLabel: "Starts ₹28,000",
    bids: 0,
    image: "/images/lot-marantz.jpg",
    imageAlt: "Marantz 2230 Stereo Receiver",
  },
  {
    id: "lot-018",
    lotNumber: "LOT 018",
    title: "Omega Seamaster De Ville 1966",
    status: "Completed",
    windowIst: "18:10–18:17 IST",
    duration: "7 min",
    priceLabel: "₹28,500",
    bids: 11,
    image: "/images/lot-omega.jpg",
    imageAlt: "Omega Seamaster De Ville 1966",
  },
  {
    id: "lot-012",
    lotNumber: "LOT 012",
    title: "Brass Rangefinder 35mm",
    status: "Cancelled",
    windowIst: "17:30–17:35 IST",
    duration: "5 min",
    priceLabel: "—",
    bids: 0,
    image: "/images/hero-nikon.jpg",
    imageAlt: "Brass Rangefinder 35mm camera",
  },
];

export const SELLER_RESULTS = [
  {
    id: "res-018",
    lotNumber: "LOT 018",
    closedAt: "CLOSED 24 DEC, 18:17 IST",
    title: "Omega Seamaster De Ville 1966",
    subtext: "Winner: K***n (Pune) · 11 bids",
    amountPaise: 2850000,
    sold: true,
    image: "/images/lot-omega.jpg",
    imageAlt: "Omega Seamaster De Ville 1966",
  },
  {
    id: "res-014",
    lotNumber: "LOT 014",
    closedAt: "CLOSED 20 DEC, 19:45 IST",
    title: "Banarasi Zari Silk Brocade",
    subtext: "Winner: A***i (Bengaluru) · 6 bids",
    amountPaise: 1600000,
    sold: true,
    image: "/images/lot-brocade.jpg",
    imageAlt: "Banarasi Zari Silk Brocade",
  },
  {
    id: "res-003",
    lotNumber: "LOT 003",
    closedAt: "CLOSED 17 DEC, 19:08 IST",
    title: "Pentax K1000 SE · 50mm f/2",
    subtext: "Winner: M***o (Bengaluru) · 5 bids",
    amountPaise: 1150000,
    sold: true,
    image: "/images/lot-leica.jpg",
    imageAlt: "Pentax K1000 SE camera",
  },
  {
    id: "res-015",
    lotNumber: "LOT 015",
    closedAt: "CLOSED 22 DEC, 19:45 IST",
    title: "Spun Brass Desk Lamp",
    subtext: "No bids · Closed unsold",
    amountPaise: 0,
    sold: false,
    image: "/images/lot-lamp.jpg",
    imageAlt: "Spun Brass Desk Lamp",
  },
];
