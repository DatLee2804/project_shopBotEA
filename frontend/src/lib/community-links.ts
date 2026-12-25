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

export const DEFAULT_COMMUNITY_LINKS: CommunityLink[] = [];
