export type Role = 'BUYER' | 'SELLER' | 'ADMIN';
export type Platform = 'MT4' | 'MT5' | 'BOTH';
export type ProductType = 'BOT_EA' | 'INDICATOR' | 'SIGNAL';
export type IndicatorCategory =
  | 'SMC_ICT'
  | 'TREND_SIGNAL'
  | 'VOLUME_FLOW'
  | 'OSCILLATOR'
  | 'MULTI_TIMEFRAME';
export type SignalCategory =
  | 'GOLD_SCALPING'
  | 'SWING_FOREX'
  | 'PROPFIRM_SAFE'
  | 'CRYPTO_INDEX'
  | 'DAY_TRADING';
export type SignalRisk = 'LOW' | 'MEDIUM' | 'HIGH';
export type BotStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type IndicatorStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type SignalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type OrderStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
export type InquiryStatus = 'NEW' | 'CONTACTED' | 'CLOSED';

export interface ContactInquiry {
  id: string;
  fullName: string;
  phone: string;
  email?: string | null;
  telegram?: string | null;
  productType: ProductType;
  productId?: string | null;
  productTitle: string;
  rentalPlan: string;
  capitalRange?: string | null;
  note?: string | null;
  status: InquiryStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string | null;
  role: Role;
  balance: number | string;
  createdAt: string;
  updatedAt: string;
}

export interface Bot {
  id: string;
  title: string;
  slug: string;
  shortDesc: string;
  description: string;
  price: number | string;
  platform: Platform;
  version: string;
  fileKey: string;
  demoFileKey?: string | null;
  thumbnailUrl?: string | null;
  winRate: number;
  maxDrawdown: number;
  profitFactor: number;
  minDeposit?: number;
  verifyUrl?: string | null;
  status: BotStatus;
  sellerId: string;
  seller?: {
    id: string;
    fullName: string;
    email: string;
  };
  reviews?: Review[];
  createdAt: string;
  updatedAt: string;
}

export interface Indicator {
  id: string;
  title: string;
  slug: string;
  shortDesc: string;
  description: string;
  price: number | string;
  platform: Platform;
  version: string;
  fileKey: string;
  demoFileKey?: string | null;
  thumbnailUrl?: string | null;
  category: IndicatorCategory;
  accuracyRate: number;
  isNonRepaint: boolean;
  hasAlert: boolean;
  timeframes: string;
  verifyUrl?: string | null;
  status: IndicatorStatus;
  sellerId: string;
  seller?: {
    id: string;
    fullName: string;
    email: string;
  };
  reviews?: Review[];
  createdAt: string;
  updatedAt: string;
}

export interface Signal {
  id: string;
  title: string;
  slug: string;
  shortDesc: string;
  description: string;
  price: number | string;
  platform: Platform;
  version: string;
  fileKey: string;
  demoFileKey?: string | null;
  thumbnailUrl?: string | null;
  category: SignalCategory;
  growthPercent: number;
  monthlyAvg: number;
  maxDrawdown: number;
  winRate: number;
  profitFactor: number;
  subscribers: number;
  weeksActive: number;
  riskLevel: SignalRisk;
  brokerServer: string;
  minDeposit: number;
  verifyUrl?: string | null;
  status: SignalStatus;
  sellerId: string;
  seller?: {
    id: string;
    fullName: string;
    email: string;
  };
  reviews?: Review[];
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  userId: string;
  productType: ProductType;
  botId?: string | null;
  indicatorId?: string | null;
  signalId?: string | null;
  plan?: 'MONTHLY_1' | 'MONTHLY_3' | 'YEARLY_1' | 'LIFETIME' | null;
  durationMonths?: number | null;
  amount: number | string;
  status: OrderStatus;
  paymentMethod: string;
  transactionId?: string | null;
  createdAt: string;
  user?: { id: string; fullName: string; email: string };
  bot?: Bot;
  indicator?: Indicator;
  signal?: Signal;
  license?: {
    id: string;
    licenseKey: string;
    isActive: boolean;
    expiresAt?: string | null;
  } | null;
}

export interface License {
  id: string;
  licenseKey: string;
  userId: string;
  productType?: ProductType;
  botId?: string | null;
  indicatorId?: string | null;
  signalId?: string | null;
  mtAccountNo?: string | null;
  resetCount: number;
  isActive: boolean;
  expiresAt?: string | null;
  createdAt: string;
  updatedAt: string;
  bot?: Bot;
  indicator?: Indicator;
  signal?: Signal;
}

export interface Review {
  id: string;
  rating: number;
  comment: string;
  userId: string;
  productType?: ProductType;
  botId?: string | null;
  indicatorId?: string | null;
  signalId?: string | null;
  user?: {
    id: string;
    fullName: string;
  };
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
  };
  message?: string;
  errorCode?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export type ProductPostType = 'GUIDE' | 'WHATS_NEW';

export interface ProductPost {
  id: string;
  productType: ProductType;
  botId?: string | null;
  indicatorId?: string | null;
  signalId?: string | null;
  postType: ProductPostType;
  title: string;
  content: string;
  version?: string | null;
  authorId: string;
  createdAt: string;
  updatedAt: string;
}

export type CommunityPlatform =
  | 'TELEGRAM'
  | 'ZALO'
  | 'YOUTUBE'
  | 'TIKTOK'
  | 'FACEBOOK'
  | 'OTHER';

export interface CommunityLinkItem {
  id: string;
  platform: CommunityPlatform;
  title: string;
  subtitle: string;
  url: string;
  badge?: string | null;
  isActive: boolean;
  sortOrder: number;
}
