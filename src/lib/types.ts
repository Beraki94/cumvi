export type VerticalType =
  | "logistics"
  | "market_merchant"
  | "restaurant"
  | "solo_driver";

export interface BrandTheme {
  primary: string;
  accent: string;
  surface: string;
  text: string;
  contrastRatio: number;
}

export interface ZoneRate {
  id: string;
  from: string;
  to: string;
  baseFeeNgn: number;
  etaMinutes: number;
  rushMultiplier: number;
}

export interface CatalogItem {
  id: string;
  title: string;
  category: "New Arrivals" | "Video/Photo" | "Batch Order";
  wholesalePriceNgn: number;
  unitLabel: string;
  moq: number;
  imageUrl: string;
  hasVideo?: boolean;
  stockLabel: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  priceNgn: number;
  badge?: string;
  imageUrl: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  items: MenuItem[];
}

export interface SoloDriverVerification {
  ninVerified: boolean;
  licenseVerified: boolean;
  guarantorsVerifiedCount: number;
  completedDeliveries: number;
  capNgn: number;
  capThresholdDeliveries: number;
}

export interface Tenant {
  id: string;
  slug: string;
  aliases?: string[];
  name: string;
  vertical_type: VerticalType;
  custom_domain?: string;
  tagline: string;
  logoUrl: string;
  iconBg: string;
  theme: BrandTheme;
  marketLocation: string;
  areaTags: string[];
  distanceMeters?: number;
  distanceLabel?: string;
  onlineRiders?: number;
  accept_overflow_orders?: boolean;
  can_dispatch_goods?: boolean;
  has_public_storefront?: boolean;
  loyaltyCoins?: number;
  isVerified: boolean;
  statusBadge?: string;
  zoneRates?: ZoneRate[];
  catalogItems?: CatalogItem[];
  menuCategories?: MenuCategory[];
  soloVerification?: SoloDriverVerification;
}

export type WaybillStatus =
  | "pending_pickup"
  | "with_porter"
  | "in_transit"
  | "arrived"
  | "delivered";

export interface CustodyEvent {
  id: string;
  stage: string;
  actorName: string;
  actorRole:
    | "merchant"
    | "market_porter"
    | "rider"
    | "partner_rider"
    | "buyer"
    | "system";
  timestamp: string;
  gpsLabel: string;
  note: string;
  completed: boolean;
}

export interface MarketPorter {
  id: string;
  badgeCode: string;
  name: string;
  marketHub: string;
  phone: string;
  activeJobs: number;
}

export interface LogisticsRider {
  id: string;
  name: string;
  phone: string;
  bikePlate: string;
  zone: string;
  online: boolean;
}

export interface OverflowPoolJob {
  id: string;
  waybillCode: string;
  originMarket: string;
  dropoffZone: string;
  partnerCompanyMasked: string;
  deliveryFeeNgn: number;
  riderShareNgn: number;
  partnerShareNgn: number;
  expiresAtLabel: string;
}

export interface Waybill {
  code: string;
  bagQrCode: string;
  tenantSlug: string;
  sellerName: string;
  sellerPhone: string;
  sellerAccountLabel: string;
  buyerName: string;
  buyerPhone: string;
  pickupLocation: string;
  dropoffLocation: string;
  itemSummary: string;
  itemValueNgn: number;
  deliveryFeeNgn: number;
  porterFeeNgn: number;
  platformFeeNgn: number;
  isOverflowJob: boolean;
  fulfillingCompanyMaskedName?: string;
  handoffPin: string;
  gateReleasePin: string;
  expiryTimeLabel: string;
  expiryMinutesLeft: number;
  packingPhotoUrl: string;
  status: WaybillStatus;
  distanceToDropoffMeters: number;
  assignedPorter?: {
    badgeCode: string;
    name: string;
    parkOrGate?: string;
    busDriverPhone?: string;
    busPlate?: string;
    porterPaid?: boolean;
  };
  assignedRider?: {
    name: string;
    phone: string;
    maskedProxyPhone: string;
    isOverflowPartner: boolean;
  };
  custodyTimeline: CustodyEvent[];
  paidRemotely: boolean;
  paymentSettled: boolean;
  createdAt: string;
}

export interface UserDrawerState {
  recentSlugs: string[];
  savedSlugs: string[];
}
