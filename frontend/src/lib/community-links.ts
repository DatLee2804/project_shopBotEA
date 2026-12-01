export type CommunityPlatform = 'TELEGRAM' | 'ZALO' | 'YOUTUBE' | 'TIKTOK' | 'FACEBOOK' | 'OTHER';

export interface CommunityLink {
  id: string;
  platform: CommunityPlatform;
  title: string;
  subtitle: string;
  url: string;
  badge?: string;
  isActive: boolean;
}

export const COMMUNITY_STORAGE_KEY = 'oceanea_community_links';

export const DEFAULT_COMMUNITY_LINKS: CommunityLink[] = [
  {
    id: 'comm-tele-group',
    platform: 'TELEGRAM',
    title: 'Group Telegram Cộng đồng OceanEA',
    subtitle: 'Giao lưu Trader, chia sẻ preset .set và cập nhật kết quả Bot EA hằng ngày',
    url: 'https://t.me/oceanea_community',
    badge: '8,400+ Thành viên',
    isActive: true,
  },
  {
    id: 'comm-tele-support',
    platform: 'TELEGRAM',
    title: 'Telegram Hỗ trợ Kỹ thuật & Thuê Bot 1-1',
    subtitle: 'Nhắn trực tiếp đội ngũ kỹ sư hỗ trợ cài VPS, kích hoạt License & tư vấn vốn',
    url: 'https://t.me/oceanea_support',
    badge: 'Phản hồi < 15p',
    isActive: true,
  },
  {
    id: 'comm-zalo',
    platform: 'ZALO',
    title: 'Nhóm Zalo Hỗ trợ Khách hàng Việt Nam',
    subtitle: 'Hỗ trợ nhanh bằng tiếng Việt, thông báo tin tức mạnh (Non-Farm, CPI, FOMC)',
    url: 'https://zalo.me/g/oceanea_official',
    badge: 'Zalo Official',
    isActive: true,
  },
  {
    id: 'comm-youtube',
    platform: 'YOUTUBE',
    title: 'Kênh YouTube OceanEA Official',
    subtitle: 'Video hướng dẫn cài đặt MT4/MT5 chi tiết, livestream Backtest 99.9% & thực chiến',
    url: 'https://youtube.com/@oceanea_official',
    badge: 'Video Hướng dẫn',
    isActive: true,
  },
  {
    id: 'comm-tiktok',
    platform: 'TIKTOK',
    title: 'Kênh TikTok Thực chiến Vàng & Bot EA',
    subtitle: 'Clip ngắn chia sẻ kiến thức quản trị rủi ro, SMC/ICT và nhật ký lợi nhuận hằng ngày',
    url: 'https://tiktok.com/@oceanea_official',
    badge: 'Trending',
    isActive: true,
  },
];

export function loadCommunityLinks(): CommunityLink[] {
  if (typeof window === 'undefined') return DEFAULT_COMMUNITY_LINKS;
  try {
    const raw = localStorage.getItem(COMMUNITY_STORAGE_KEY);
    if (!raw) return DEFAULT_COMMUNITY_LINKS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return DEFAULT_COMMUNITY_LINKS;
  } catch {
    return DEFAULT_COMMUNITY_LINKS;
  }
}

export function saveCommunityLinks(links: CommunityLink[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(COMMUNITY_STORAGE_KEY, JSON.stringify(links));
  } catch {
    // Ignore storage quota errors
  }
}
