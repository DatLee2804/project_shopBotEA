'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Bot, Indicator, Signal, ProductType, Review } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  fallbackBots,
  fallbackIndicators,
  fallbackSignals,
  INDICATOR_CATEGORY_LABELS,
  SIGNAL_CATEGORY_LABELS,
  SIGNAL_RISK_LABELS,
} from '@/lib/fallback-data';
import { useAuthStore } from '@/store/useAuthStore';
import {
  Star,
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  Activity,
  Layers,
  CheckCircle2,
  BellRing,
  FileCode,
  Download,
  CornerDownRight,
  Send,
  Sparkles,
  ExternalLink,
  Image as ImageIcon,
  FolderOpen,
  Info,
  Radio,
  Users,
  Server,
  BookOpen,
  Paperclip,
  Upload,
  X,
  Lock,
  Trash2,
} from 'lucide-react';

export type DetailTabKey = 'OVERVIEW' | 'REVIEWS' | 'GUIDES' | 'WHATS_NEW';

interface ProductDetailTabsProps {
  productType: ProductType;
  bot?: Bot;
  indicator?: Indicator;
  signal?: Signal;
  onToast: (msg: { type: 'success' | 'error'; message: string }) => void;
}

interface RichReviewItem {
  id: string;
  author: string;
  date: string;
  rating: number;
  comment: string;
  developerReply?: {
    date: string;
    content: string;
  };
}

interface GuideAttachmentItem {
  name: string;
  size: string;
  presetContent?: string;
  dataUrl?: string;
  mimeType?: string;
}

interface GuidePostItem {
  id: string;
  number: number;
  author: string;
  isDeveloper?: boolean;
  isCustom?: boolean;
  date: string;
  title: string;
  content: string;
  attachments?: GuideAttachmentItem[];
  images?: Array<{ name: string; url: string }>;
  chartPreviewUrl?: string;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface ChangelogItem {
  version: string;
  date: string;
  highlights: string[];
  codeNote?: string;
}

function renderFormattedDescription(raw: string, productType: ProductType) {
  const blocks = raw
    .split('\n\n')
    .map((b) => b.trim())
    .filter(Boolean);

  const iconColor =
    productType === 'SIGNAL'
      ? 'text-emerald-600'
      : productType === 'INDICATOR'
        ? 'text-indigo-600'
        : 'text-ocean-600';

  return (
    <div className="space-y-5">
      {blocks.map((block, idx) => {
        const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
        const firstLine = lines[0] || '';
        const isHeading = firstLine.startsWith('##');
        const headingText = isHeading ? firstLine.replace(/^#+\s*/, '') : null;
        const bodyLines = isHeading ? lines.slice(1) : lines;

        const bulletLines = bodyLines.filter((l) => l.startsWith('- ') || l.startsWith('• '));
        const paragraphLines = bodyLines.filter((l) => !l.startsWith('- ') && !l.startsWith('• '));

        return (
          <div key={idx} className="space-y-2.5">
            {headingText && (
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 pb-1.5 border-b border-slate-100">
                {headingText}
              </h3>
            )}
            {paragraphLines.map((p, pIdx) => (
              <p key={pIdx} className="text-sm text-slate-700 leading-relaxed">
                {p}
              </p>
            ))}
            {bulletLines.length > 0 && (
              <ul className="space-y-2 pt-1">
                {bulletLines.map((b, bIdx) => (
                  <li key={bIdx} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className={`w-4 h-4 mt-0.5 flex-shrink-0 ${iconColor}`} />
                    <span>{b.replace(/^[-•]\s*/, '')}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function ProductDetailTabs({
  productType,
  bot,
  indicator,
  signal,
  onToast,
}: ProductDetailTabsProps) {
  const { user, isAuthenticated } = useAuthStore();
  const isIndicator = productType === 'INDICATOR';
  const isSignal = productType === 'SIGNAL';
  const activeEntity = isSignal ? signal : isIndicator ? indicator : bot;

  const title = activeEntity?.title || '';
  const slug = activeEntity?.slug || '';
  const shortDesc = activeEntity?.shortDesc || '';
  const description = activeEntity?.description || '';
  const platform = activeEntity?.platform || 'MT5';
  const version = activeEntity?.version || '1.0.0';
  const thumbnailUrl = activeEntity?.thumbnailUrl;
  const updatedAt = activeEntity?.updatedAt || new Date().toISOString();
  const baseReviews: Review[] = activeEntity?.reviews || [];

  const [activeTab, setActiveTab] = useState<DetailTabKey>('OVERVIEW');
  const [reviewSort, setReviewSort] = useState<'newest' | 'highest'>('newest');
  const [previewImageModal, setPreviewImageModal] = useState<{ title: string; url: string } | null>(
    null,
  );

  // Initial rich reviews (merging product reviews + realistic MQL5-style verified reviews with developer replies)
  const initialReviews: RichReviewItem[] = [
    ...baseReviews.map((r) => ({
      id: r.id,
      author: r.user?.fullName || 'Khách hàng xác thực',
      date: formatDate(r.createdAt),
      rating: r.rating,
      comment: r.comment,
      developerReply: {
        date: formatDate(updatedAt),
        content: `Cảm ơn bạn đã tin tưởng sử dụng ${title}! Đội ngũ kỹ thuật ShopBotAZ luôn theo dõi sát sao hiệu suất thực tế và cập nhật bộ tham số tối ưu miễn phí cho khách hàng.`,
      },
    })),
    {
      id: 'rev-extra-1',
      author: 'Hoàng Minh Quân',
      date: '10/11/2026',
      rating: 5,
      comment: isIndicator
        ? 'Chỉ báo hoạt động cực kỳ mượt trên tài khoản Exness Raw Spread, tín hiệu đóng nến rõ ràng không hề bị vẽ lại (Non-Repaint). Cảnh báo bắn về điện thoại gần như tức thì!'
        : 'Đã chạy live hơn 3 tuần trên VPS Singapore, lệnh vào rất kỷ luật có SL/TP rõ ràng, không nhồi lệnh nguy hiểm. Rất đáng tiền so với các bot trôi nổi ngoài thị trường.',
      developerReply: {
        date: '10/11/2026',
        content:
          'Cảm ơn phản hồi tuyệt vời của anh Quân! Anh nhớ tải thêm bộ file cấu hình Low-Risk ở mục Hướng dẫn bên cạnh để tối ưu cho các ngày có tin CPI/FOMC nhé.',
      },
    },
    {
      id: 'rev-extra-2',
      author: 'David Nguyen (Prop Trader)',
      date: '03/11/2026',
      rating: 5,
      comment: isIndicator
        ? 'Giao diện trực quan, dễ kết hợp quản lý vốn. Đội ngũ support hỗ trợ kích hoạt License Key rất nhanh.'
        : 'Kiểm soát sụt giảm tài khoản (Drawdown) rất chuẩn để thi quỹ FTMO. Mình thích nhất là cơ chế tự ngắt khi spread giãn cao đầu phiên Á.',
      developerReply: {
        date: '04/11/2026',
        content:
          'Chúc mừng anh vượt vòng quỹ thuận lợi! Nếu cần tài liệu tối ưu cho tài khoản kích thước lớn hơn, anh xem thêm ở tab Hướng dẫn hoặc liên hệ trực tiếp đội ngũ hỗ trợ nhé.',
      },
    },
  ];

  const [reviewsList, setReviewsList] = useState<RichReviewItem[]>(initialReviews);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showLoginPromptInReview, setShowLoginPromptInReview] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newReviewText, setNewReviewText] = useState('');

  // Initial Official Guides & .set Presets (Admin-managed)
  const safePrefix = slug.split('-').slice(0, 2).join('_') || 'shopbotaz';
  const initialGuides: GuidePostItem[] = [
    {
      id: 'guide-1',
      number: 1,
      author: 'ShopBotAZ Official Team',
      isDeveloper: true,
      date: '15/09/2026 09:00',
      title: `HƯỚNG DẪN CÀI ĐẶT & KÍCH HOẠT BẢN QUYỀN ${title.toUpperCase()}`,
      content: isSignal
        ? `1. Tải bộ EA Signal Copier của ShopBotAZ và chép vào thư mục MQL4/Experts hoặc MQL5/Experts.\n2. Mở Tools -> Options -> Expert Advisors -> bật Algo Trading và thêm URL xác thực của ShopBotAZ.\n3. Kéo Copier vào 1 biểu đồ bất kỳ, nhập mã SIG-XXXX-XXXX-XXXX vào ô SignalLicenseKey để tự động đồng bộ lệnh từ tài khoản Master (${signal?.brokerServer || 'Live Server'}).`
        : isIndicator
          ? `1. Tải file thực thi và chép vào thư mục MQL4/Indicators hoặc MQL5/Indicators.\n2. Mở Tools -> Options -> Expert Advisors -> tích chọn "Allow WebRequest for listed URL" và thêm địa chỉ API xác thực của ShopBotAZ.\n3. Kéo chỉ báo vào biểu đồ, nhập mã IND-XXXX-XXXX-XXXX vào ô LicenseKey.`
          : `1. Tải file thực thi và chép vào thư mục MQL4/Experts hoặc MQL5/Experts.\n2. Mở Tools -> Options -> Expert Advisors -> bật Algo Trading và thêm URL xác thực License vào danh sách WebRequest.\n3. Khuyến nghị chạy trên VPS có độ trễ < 15ms tới máy chủ sàn ECN/Raw Spread.`,
    },
    {
      id: 'guide-2',
      number: 2,
      author: 'ShopBotAZ Official Team',
      isDeveloper: true,
      date: '22/10/2026 14:30',
      title: 'Bộ file cấu hình chuẩn (.set) tối ưu sẵn theo từng mức khẩu vị rủi ro',
      content:
        'Đội ngũ kỹ sư Quant gửi kèm các file Preset (.set) đã kiểm thử kỹ lưỡng. Khách hàng chỉ cần bấm nút Load trong cửa sổ Inputs của MetaTrader để nạp cấu hình:',
      attachments: [
        {
          name: `${safePrefix}_conservative_lowrisk.set`,
          size: '2.2 KB',
          presetContent: `; ShopBotAZ Official Preset - Low Risk\nLicenseKey=YOUR_LICENSE_KEY\nRiskPercent=0.5\nMaxSpreadPips=2.0\nEnableNewsFilter=true\n`,
        },
        {
          name: `${safePrefix}_standard_recommended.set`,
          size: '2.4 KB',
          presetContent: `; ShopBotAZ Official Preset - Standard Recommended\nLicenseKey=YOUR_LICENSE_KEY\nRiskPercent=1.0\nMaxSpreadPips=2.5\nEnableNewsFilter=true\n`,
        },
        {
          name: `${safePrefix}_propfirm_ftmo_passer.set`,
          size: '2.6 KB',
          presetContent: `; ShopBotAZ Official Preset - PropFirm FTMO Mode\nLicenseKey=YOUR_LICENSE_KEY\nRiskPercent=0.35\nMaxDailyDrawdownPercent=2.0\nCloseBeforeWeekend=true\n`,
        },
      ],
    },
    {
      id: 'guide-3',
      number: 3,
      author: 'ShopBotAZ Official Team',
      isDeveloper: true,
      date: '05/11/2026 10:15',
      title: 'Hướng dẫn đọc biểu đồ & quản lý vốn khi vận hành thực chiến',
      content:
        'Hệ thống vận hành ổn định qua các phiên giao dịch lớn khi tuân thủ mức Risk 0.5% - 1.0%/lệnh và bật bộ lọc tin tức tự động trên tài khoản ECN.',
      chartPreviewUrl:
        thumbnailUrl ||
        'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=900&q=80',
    },
  ];

  const [guidesList, setGuidesList] = useState<GuidePostItem[]>(initialGuides);
  const [newGuideTitle, setNewGuideTitle] = useState('');
  const [newGuideContent, setNewGuideContent] = useState('');
  const [newGuideImages, setNewGuideImages] = useState<Array<{ name: string; url: string }>>([]);
  const [newGuideFiles, setNewGuideFiles] = useState<GuideAttachmentItem[]>([]);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Admin-published custom posts for Tab 4: What's new
  const [whatsNewPosts, setWhatsNewPosts] = useState<GuidePostItem[]>([]);
  const [newUpdateTitle, setNewUpdateTitle] = useState('');
  const [newUpdateContent, setNewUpdateContent] = useState('');
  const [newUpdateImages, setNewUpdateImages] = useState<Array<{ name: string; url: string }>>([]);
  const [newUpdateFiles, setNewUpdateFiles] = useState<GuideAttachmentItem[]>([]);
  const updateImageInputRef = useRef<HTMLInputElement | null>(null);
  const updateFileInputRef = useRef<HTMLInputElement | null>(null);

  const isAdmin = isAuthenticated && user?.role === 'ADMIN';

  // Load persisted custom guides, reviews & what's new updates from localStorage per product
  useEffect(() => {
    if (typeof window === 'undefined' || !slug) return;
    try {
      const savedGuidesRaw = localStorage.getItem(`shopbotaz_guides_${slug}`);
      if (savedGuidesRaw) {
        const savedGuides = JSON.parse(savedGuidesRaw) as GuidePostItem[];
        if (Array.isArray(savedGuides) && savedGuides.length > 0) {
          setGuidesList([
            ...initialGuides,
            ...savedGuides.map((g, idx) => ({ ...g, number: initialGuides.length + idx + 1 })),
          ]);
        }
      }
      const savedReviewsRaw = localStorage.getItem(`shopbotaz_reviews_${slug}`);
      if (savedReviewsRaw) {
        const savedReviews = JSON.parse(savedReviewsRaw) as RichReviewItem[];
        if (Array.isArray(savedReviews) && savedReviews.length > 0) {
          setReviewsList([...savedReviews, ...initialReviews]);
        }
      }
      const savedWhatsNewRaw = localStorage.getItem(`shopbotaz_whatsnew_${slug}`);
      if (savedWhatsNewRaw) {
        const savedUpdates = JSON.parse(savedWhatsNewRaw) as GuidePostItem[];
        if (Array.isArray(savedUpdates) && savedUpdates.length > 0) {
          setWhatsNewPosts(savedUpdates);
        }
      }
    } catch {
      // Ignore storage parse error
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  // Changelog items for Tab 4: What's new (MQL5 style)
  const changelogItems: ChangelogItem[] = [
    {
      version,
      date: '2026.11.01',
      highlights: isIndicator
        ? [
            'Tối ưu hóa tốc độ quét đa khung thời gian (giảm 40% mức tiêu thụ CPU khi mở hơn 10 biểu đồ cùng lúc).',
            'Bổ sung bộ lọc nhiễu biến động phiên Á giúp tín hiệu đầu phiên Âu - Mỹ có độ chính xác cao hơn.',
            'Thêm tùy chọn gửi ảnh chụp màn hình biểu đồ kèm cảnh báo qua Bot Telegram cá nhân.',
            'Cập nhật bảng Dashboard mini thu gọn được trên màn hình Laptop độ phân giải nhỏ.',
          ]
        : [
            'Khắc phục triệt để sai số làm tròn khối lượng Lot trên các sàn có Balance Step đặc biệt (Cent / Micro / Raw ECN).',
            'Bổ sung chế độ "Prop Firm Strict Protection": tự động đóng toàn bộ lệnh và ngưng giao dịch trong ngày khi chạm ngưỡng bảo vệ Drawdown ngày.',
            'Nâng cấp bộ lọc giãn Spread động theo phiên giao dịch giúp tránh vào lệnh lúc giao phiên.',
            'Hiển thị trực tiếp khối lượng dự kiến của lệnh kế tiếp ngay trên bảng điều khiển góc biểu đồ.',
          ],
      codeNote: isIndicator
        ? `EnableTelegramPush = true\nSignalConfirmationBars = 1\nShowDashboardPanel = true`
        : `StrictPropFirmMode = true\nMaxDailyLossPercent = 2.0\nMaxSpreadFilterPips = 2.2`,
    },
    {
      version: '1.8.0',
      date: '2026.10.12',
      highlights: [
        'Tự động đồng bộ hóa múi giờ máy chủ Broker (Auto GMT Offset) không cần chỉnh tay.',
        'Cải thiện cơ chế kết nối xác thực WebRequest dự phòng giúp hoạt động mượt khi mạng VPS chập chờn.',
        'Tinh chỉnh giao diện hiển thị thông số trực quan chuẩn DPI màn hình 2K/4K.',
      ],
    },
    {
      version: '1.4.0',
      date: '2026.08.25',
      highlights: [
        'Bổ sung tính năng tạm dừng hoạt động trước giờ đóng cửa ngày Thứ Sáu để tránh rủi ro Gap đầu tuần.',
        'Tối ưu bộ nhớ đệm lịch sử nến và sửa các lỗi hiển thị nhỏ từ phiên bản đầu tiên.',
      ],
    },
  ];

  // Screenshot gallery items for Overview (like Image 4)
  const galleryItems = [
    {
      title: isIndicator ? 'Giao diện Tín hiệu Thực tế trên Chart' : 'Đường cong Tăng trưởng Vốn (Equity Curve)',
      subtitle: isIndicator ? 'Tín hiệu Non-Repaint rõ nét' : 'Kiểm thử dữ liệu Tick Data 99.9%',
      url:
        thumbnailUrl ||
        'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=800&q=80',
    },
    {
      title: isIndicator ? 'Cấu trúc Vùng Thanh khoản & Đa khung' : 'Báo cáo Thống kê Lợi nhuận & Drawdown',
      subtitle: 'Hiệu suất ổn định qua nhiều chu kỳ',
      url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
    },
    {
      title: 'Bảng Điều khiển Trực quan trên MT4/MT5',
      subtitle: 'Hiển thị trạng thái License & Thông số',
      url: 'https://images.unsplash.com/photo-1642790106117-e829e14a795f?auto=format&fit=crop&w=800&q=80',
    },
    {
      title: 'Thiết lập Tham số Đầu vào (Inputs)',
      subtitle: 'Kèm sẵn file Preset .set chuẩn',
      url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
    },
  ];

  const avgRating = (
    reviewsList.reduce((acc, item) => acc + item.rating, 0) / Math.max(1, reviewsList.length)
  ).toFixed(2);

  const sortedReviews = [...reviewsList].sort((a, b) =>
    reviewSort === 'highest' ? b.rating - a.rating : 0,
  );

  const handleDownloadAttachment = (file: GuideAttachmentItem) => {
    if (file.dataUrl) {
      const a = document.createElement('a');
      a.href = file.dataUrl;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      onToast({ type: 'success', message: `Đã tải xuống tệp ${file.name}` });
      return;
    }

    const blob = new Blob([file.presetContent || ''], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onToast({ type: 'success', message: `Đã tải xuống file cấu hình ${file.name}` });
  };

  const handleImageFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.forEach((file) => {
      if (!file.type.startsWith('image/')) {
        onToast({ type: 'error', message: `Tệp ${file.name} không phải là hình ảnh hợp lệ.` });
        return;
      }
      if (file.size > 4 * 1024 * 1024) {
        onToast({ type: 'error', message: `Ảnh ${file.name} vượt quá 4MB, vui lòng chọn ảnh nhẹ hơn.` });
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setNewGuideImages((prev) => [...prev, { name: file.name, url: reader.result as string }]);
        }
      };
      reader.readAsDataURL(file);
    });

    if (imageInputRef.current) imageInputRef.current.value = '';
  };

  const handleAttachmentFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.forEach((file) => {
      if (file.size > 5 * 1024 * 1024) {
        onToast({ type: 'error', message: `File ${file.name} vượt quá 5MB.` });
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setNewGuideFiles((prev) => [
            ...prev,
            {
              name: file.name,
              size: formatFileSize(file.size),
              dataUrl: reader.result as string,
              mimeType: file.type,
            },
          ]);
        }
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setShowLoginPromptInReview(true);
      onToast({ type: 'error', message: 'Vui lòng đăng nhập tài khoản để gửi đánh giá!' });
      return;
    }
    if (!newReviewText.trim()) return;
    const item: RichReviewItem = {
      id: 'rev-' + Date.now(),
      author: user?.fullName || 'Khách hàng ShopBotAZ',
      date: formatDate(new Date().toISOString()),
      rating: newRating,
      comment: newReviewText.trim(),
    };
    const updated = [item, ...reviewsList];
    setReviewsList(updated);
    try {
      const customOnly = updated.filter((r) => r.id.startsWith('rev-') && !r.id.startsWith('rev-extra-'));
      localStorage.setItem(`shopbotaz_reviews_${slug}`, JSON.stringify(customOnly));
    } catch {}
    setNewReviewText('');
    setShowReviewForm(false);
    onToast({ type: 'success', message: 'Cảm ơn bạn đã gửi đánh giá sản phẩm!' });
  };

  const handleAddGuide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      onToast({ type: 'error', message: 'Chỉ Quản trị viên (Admin) mới có quyền đăng bài hướng dẫn!' });
      return;
    }
    if (!newGuideTitle.trim()) {
      onToast({ type: 'error', message: 'Vui lòng nhập tiêu đề bài hướng dẫn!' });
      return;
    }
    if (!newGuideContent.trim()) {
      onToast({ type: 'error', message: 'Vui lòng nhập nội dung bài hướng dẫn!' });
      return;
    }

    const nextNum = guidesList.length + 1;
    const item: GuidePostItem = {
      id: 'guide-custom-' + Date.now(),
      number: nextNum,
      author: user?.fullName || 'ShopBotAZ Official Admin',
      isDeveloper: true,
      isCustom: true,
      date: formatDate(new Date().toISOString()),
      title: newGuideTitle.trim(),
      content: newGuideContent.trim(),
      images: newGuideImages.length > 0 ? newGuideImages : undefined,
      attachments: newGuideFiles.length > 0 ? newGuideFiles : undefined,
    };

    const updated = [...guidesList, item];
    setGuidesList(updated);
    try {
      const customOnly = updated.filter((g) => g.isCustom);
      localStorage.setItem(`shopbotaz_guides_${slug}`, JSON.stringify(customOnly));
    } catch {}

    setNewGuideTitle('');
    setNewGuideContent('');
    setNewGuideImages([]);
    setNewGuideFiles([]);
    onToast({ type: 'success', message: 'Đã đăng bài hướng dẫn mới thành công!' });
  };

  const handleDeleteGuide = (guideId: string) => {
    if (!isAdmin) return;
    if (!window.confirm('Xóa bài hướng dẫn này?')) return;
    const updated = guidesList
      .filter((g) => g.id !== guideId)
      .map((g, idx) => ({ ...g, number: idx + 1 }));
    setGuidesList(updated);
    try {
      const customOnly = updated.filter((g) => g.isCustom);
      localStorage.setItem(`shopbotaz_guides_${slug}`, JSON.stringify(customOnly));
    } catch {}
    onToast({ type: 'success', message: 'Đã xóa bài hướng dẫn!' });
  };

  const handleUpdateImageFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.forEach((file) => {
      if (!file.type.startsWith('image/')) {
        onToast({ type: 'error', message: `Tệp ${file.name} không phải là hình ảnh hợp lệ.` });
        return;
      }
      if (file.size > 4 * 1024 * 1024) {
        onToast({ type: 'error', message: `Ảnh ${file.name} vượt quá 4MB, vui lòng chọn ảnh nhẹ hơn.` });
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setNewUpdateImages((prev) => [...prev, { name: file.name, url: reader.result as string }]);
        }
      };
      reader.readAsDataURL(file);
    });

    if (updateImageInputRef.current) updateImageInputRef.current.value = '';
  };

  const handleUpdateAttachmentFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.forEach((file) => {
      if (file.size > 5 * 1024 * 1024) {
        onToast({ type: 'error', message: `File ${file.name} vượt quá 5MB.` });
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setNewUpdateFiles((prev) => [
            ...prev,
            {
              name: file.name,
              size: formatFileSize(file.size),
              dataUrl: reader.result as string,
              mimeType: file.type,
            },
          ]);
        }
      };
      reader.readAsDataURL(file);
    });

    if (updateFileInputRef.current) updateFileInputRef.current.value = '';
  };

  const handleAddWhatsNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      onToast({ type: 'error', message: "Chỉ Quản trị viên (Admin) mới có quyền đăng bài What's new!" });
      return;
    }
    if (!newUpdateTitle.trim()) {
      onToast({ type: 'error', message: 'Vui lòng nhập tiêu đề bản cập nhật!' });
      return;
    }
    if (!newUpdateContent.trim()) {
      onToast({ type: 'error', message: 'Vui lòng nhập nội dung cập nhật!' });
      return;
    }

    const item: GuidePostItem = {
      id: 'whatsnew-custom-' + Date.now(),
      number: whatsNewPosts.length + 1,
      author: user?.fullName || 'ShopBotAZ Official Admin',
      isDeveloper: true,
      isCustom: true,
      date: formatDate(new Date().toISOString()),
      title: newUpdateTitle.trim(),
      content: newUpdateContent.trim(),
      images: newUpdateImages.length > 0 ? newUpdateImages : undefined,
      attachments: newUpdateFiles.length > 0 ? newUpdateFiles : undefined,
    };

    const updated = [item, ...whatsNewPosts];
    setWhatsNewPosts(updated);
    try {
      localStorage.setItem(`shopbotaz_whatsnew_${slug}`, JSON.stringify(updated));
    } catch {}

    setNewUpdateTitle('');
    setNewUpdateContent('');
    setNewUpdateImages([]);
    setNewUpdateFiles([]);
    onToast({ type: 'success', message: "Đã đăng bản cập nhật mới lên mục What's new!" });
  };

  const handleDeleteWhatsNew = (updateId: string) => {
    if (!isAdmin) return;
    if (!window.confirm('Xóa bài cập nhật này?')) return;
    const updated = whatsNewPosts.filter((u) => u.id !== updateId);
    setWhatsNewPosts(updated);
    try {
      localStorage.setItem(`shopbotaz_whatsnew_${slug}`, JSON.stringify(updated));
    } catch {}
    onToast({ type: 'success', message: 'Đã xóa bài cập nhật!' });
  };

  const relatedBots = fallbackBots.filter((b) => b.slug !== slug).slice(0, 3);
  const relatedIndicators = fallbackIndicators.filter((i) => i.slug !== slug).slice(0, 3);
  const relatedSignals = fallbackSignals.filter((s) => s.slug !== slug).slice(0, 3);

  const tabs: Array<{ key: DetailTabKey; label: string; count?: number }> = [
    { key: 'OVERVIEW', label: 'Overview' },
    { key: 'REVIEWS', label: 'Reviews', count: reviewsList.length },
    { key: 'GUIDES', label: 'Hướng dẫn', count: guidesList.length },
    { key: 'WHATS_NEW', label: "What's new", count: changelogItems.length + whatsNewPosts.length },
  ];

  const accentBorder = isSignal
    ? 'border-t-emerald-600 text-emerald-700'
    : isIndicator
      ? 'border-t-indigo-600 text-indigo-700'
      : 'border-t-ocean-600 text-ocean-700';

  return (
    <div className="space-y-0">
      {/* =================================================================== */}
      {/* MQL5-INSPIRED PRODUCT COMPACT HEADER + 4-TAB BAR                    */}
      {/* =================================================================== */}
      <div className="bg-white rounded-t-2xl border border-b-0 border-slate-200 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row gap-5 items-start">
          {/* Product Square Cover Icon/Thumbnail (Balanced MQL5 style) */}
          <div className="relative w-full sm:w-36 h-40 sm:h-36 rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 shadow-sm flex-shrink-0">
            {thumbnailUrl ? (
              <img src={thumbnailUrl} alt={title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400">
                <TrendingUp className="w-10 h-10" />
              </div>
            )}
            <div className="absolute top-2 left-2">
              <Badge platform={platform} />
            </div>
            <div
              className={`absolute bottom-0 inset-x-0 py-1 text-center text-[10px] font-extrabold uppercase tracking-wider text-white ${
                isSignal
                  ? 'bg-emerald-600/95'
                  : isIndicator
                    ? 'bg-indigo-600/95'
                    : 'bg-ocean-600/95'
              }`}
            >
              {isSignal ? 'Live Copy Signal' : isIndicator ? 'Custom Indicator' : 'Expert Advisor'}
            </div>
          </div>

          {/* Product Metadata Header */}
          <div className="flex-1 min-w-0 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {title}
              </h1>
              <div className="inline-flex items-center gap-1 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                <div className="flex items-center">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <span className="text-xs font-black text-slate-800 ml-0.5">{avgRating}</span>
              </div>
            </div>

            {/* MQL5 Metadata Strip: Category • Author • Version • Updated • Activations */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
              <span
                className={`font-bold flex items-center gap-1 ${
                  isSignal
                    ? 'text-emerald-700'
                    : isIndicator
                      ? 'text-indigo-700'
                      : 'text-ocean-700'
                }`}
              >
                {isSignal ? (
                  <>
                    <Radio className="w-3.5 h-3.5" />
                    {signal ? SIGNAL_CATEGORY_LABELS[signal.category] : 'Trading Signals'}
                  </>
                ) : isIndicator ? (
                  <>
                    <Activity className="w-3.5 h-3.5" />
                    {indicator ? INDICATOR_CATEGORY_LABELS[indicator.category] : 'Indicators'}
                  </>
                ) : (
                  <>
                    <TrendingUp className="w-3.5 h-3.5" />
                    Experts (Bot EA)
                  </>
                )}
              </span>

              <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                ShopBotAZ Official Team
              </span>

              <span>
                Version: <strong className="font-mono text-slate-800">{version}</strong>
              </span>

              <span>
                Updated: <strong className="text-slate-800">{formatDate(updatedAt)}</strong>
              </span>

              <span>
                {isSignal ? (
                  <>
                    Subscribers: <strong className="text-emerald-700">{signal?.subscribers ?? 120}</strong>
                  </>
                ) : (
                  <>
                    Activations: <strong className="text-slate-800">10 VPS</strong>
                  </>
                )}
              </span>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed pt-0.5">{shortDesc}</p>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 4 FOLDER TABS BAR: Overview | Reviews | Comments | What's new       */}
      {/* =================================================================== */}
      <div className="bg-slate-100/90 border-x border-t border-slate-200 px-3 sm:px-5 pt-2.5 flex items-end gap-1.5 overflow-x-auto">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-bold rounded-t-xl transition-all whitespace-nowrap border-x border-t-2 ${
                isActive
                  ? `bg-white ${accentBorder} border-x-slate-200 -mb-px pb-[11px] shadow-sm`
                  : 'bg-slate-200/50 text-slate-600 border-transparent hover:bg-slate-200/90 hover:text-slate-900'
              }`}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span
                  className={`ml-1.5 text-[11px] px-1.5 py-0.5 rounded-md ${
                    isActive
                      ? isIndicator
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'bg-ocean-50 text-ocean-700'
                      : 'bg-slate-300/60 text-slate-600'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* =================================================================== */}
      {/* MAIN TAB CONTENT CONTAINER                                          */}
      {/* =================================================================== */}
      <div className="bg-white rounded-b-2xl border border-slate-200 p-5 sm:p-7 shadow-sm">
        {/* ----------------------------------------------------------------- */}
        {/* TAB 1: OVERVIEW                                                   */}
        {/* ----------------------------------------------------------------- */}
        {activeTab === 'OVERVIEW' && (
          <div className="space-y-8">
            {/* Key Performance / Technical Metrics */}
            {isSignal && signal ? (
              <div>
                <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">
                  Hiệu Suất Tài Khoản Live Đã Xác Thực (Verified Live Signal Metrics)
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                  <div className="bg-emerald-50/90 rounded-xl p-3.5 text-center border border-emerald-200">
                    <p className="text-[10px] font-bold text-emerald-700 uppercase">Tăng trưởng</p>
                    <p className="text-2xl font-black text-profit mt-0.5">
                      +{signal.growthPercent}%
                    </p>
                  </div>
                  <div className="bg-teal-50/80 rounded-xl p-3.5 text-center border border-teal-200">
                    <p className="text-[10px] font-bold text-teal-800 uppercase">TB Hàng tháng</p>
                    <p className="text-2xl font-black text-teal-900 mt-0.5">
                      +{signal.monthlyAvg}%
                    </p>
                  </div>
                  <div className="bg-drawdown-bg rounded-xl p-3.5 text-center border border-amber-200">
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Max Drawdown</p>
                    <p className="text-2xl font-black text-drawdown mt-0.5">
                      {signal.maxDrawdown}%
                    </p>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-3.5 text-center border border-slate-200">
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Rủi ro</p>
                    <p className="text-sm font-black text-slate-800 mt-2">
                      {SIGNAL_RISK_LABELS[signal.riskLevel]}
                    </p>
                  </div>
                </div>

                {/* Extra Live Signal Info Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3 text-xs">
                  <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/70 flex items-center justify-between">
                    <span className="text-slate-500">Win Rate:</span>
                    <strong className="text-profit">{signal.winRate}%</strong>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/70 flex items-center justify-between">
                    <span className="text-slate-500">Profit Factor:</span>
                    <strong className="text-slate-900">{signal.profitFactor}</strong>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/70 flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-emerald-600" />
                      Copy:
                    </span>
                    <strong className="text-slate-900">{signal.subscribers} người</strong>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/70 flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-1">
                      <Server className="w-3.5 h-3.5 text-slate-400" />
                      Vốn tối thiểu:
                    </span>
                    <strong className="text-emerald-700">${signal.minDeposit}</strong>
                  </div>
                </div>
              </div>
            ) : !isIndicator && bot ? (
              <div>
                <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">
                  Chỉ số Kiểm thử Xác thực (Verified Backtest & Live Metrics)
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  <div className="bg-profit-bg rounded-xl p-3.5 text-center border border-emerald-200">
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Win Rate</p>
                    <p className="text-2xl font-black text-profit mt-0.5">{bot.winRate}%</p>
                  </div>
                  <div className="bg-drawdown-bg rounded-xl p-3.5 text-center border border-amber-200">
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Max Drawdown</p>
                    <p className="text-2xl font-black text-drawdown mt-0.5">{bot.maxDrawdown}%</p>
                  </div>
                  <div className="bg-ocean-50 rounded-xl p-3.5 text-center border border-ocean-200">
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Profit Factor</p>
                    <p className="text-2xl font-black text-ocean-900 mt-0.5">{bot.profitFactor}</p>
                  </div>
                  <div className="bg-violet-50/80 rounded-xl p-3.5 text-center border border-violet-200">
                    <p className="text-[10px] font-bold text-violet-700 uppercase">Vốn tối thiểu</p>
                    <p className="text-2xl font-black text-violet-900 mt-0.5">
                      ${(bot.minDeposit ?? 500).toLocaleString('en-US')}
                    </p>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-3.5 text-center border border-slate-200 col-span-2 sm:col-span-1">
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Nền tảng</p>
                    <p className="text-2xl font-black text-slate-800 mt-0.5">{bot.platform}</p>
                  </div>
                </div>
              </div>
            ) : (
              indicator && (
                <div>
                  <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">
                    Thông số Kỹ thuật Chỉ báo (Indicator Specifications)
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                    <div className="bg-emerald-50/80 rounded-xl p-3.5 text-center border border-emerald-200">
                      <p className="text-[10px] font-bold text-emerald-700 uppercase">Độ chuẩn xác</p>
                      <p className="text-2xl font-black text-profit mt-0.5">
                        {indicator.accuracyRate}%
                      </p>
                    </div>
                    <div className="bg-indigo-50/80 rounded-xl p-3.5 text-center border border-indigo-200">
                      <p className="text-[10px] font-bold text-indigo-700 uppercase">Cơ chế Tín hiệu</p>
                      <p className="text-base font-black text-indigo-900 mt-1.5">
                        {indicator.isNonRepaint ? '100% Non-Repaint' : 'Tiêu chuẩn'}
                      </p>
                    </div>
                    <div className="bg-amber-50/80 rounded-xl p-3.5 text-center border border-amber-200">
                      <p className="text-[10px] font-bold text-amber-800 uppercase">Cảnh báo Alert</p>
                      <p className="text-base font-black text-amber-900 mt-1.5 flex items-center justify-center gap-1">
                        <BellRing className="w-4 h-4 text-amber-600" />
                        {indicator.hasAlert ? 'App & Telegram' : 'Cơ bản'}
                      </p>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3.5 text-center border border-slate-200">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Khung giờ</p>
                      <p className="text-sm font-black text-slate-800 mt-2 truncate px-1">
                        {indicator.timeframes}
                      </p>
                    </div>
                  </div>
                </div>
              )
            )}

            {/* Highlight Callout Box (MQL5 style) */}
            <div
              className={`rounded-2xl p-4 sm:p-5 border ${
                isSignal
                  ? 'bg-emerald-50/60 border-emerald-200/80'
                  : isIndicator
                    ? 'bg-indigo-50/50 border-indigo-200/80'
                    : 'bg-ocean-50/60 border-ocean-200/80'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-900 mb-1.5">
                <Sparkles
                  className={`w-4 h-4 ${
                    isSignal
                      ? 'text-emerald-600'
                      : isIndicator
                        ? 'text-indigo-600'
                        : 'text-ocean-600'
                  }`}
                />
                Cam kết Chất lượng từ Đội ngũ Kỹ sư OceanEA
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {isSignal
                  ? `Tài khoản gốc chạy tiền thật 100% trên máy chủ ${signal?.brokerServer || 'ECN Live'}, sao chép qua hệ thống OceanEA Copier độc quyền với độ trễ < 80ms, tự động cân chỉnh khối lượng Lot tương ứng với số dư tài khoản của bạn.`
                  : isIndicator
                    ? 'Chỉ báo được lập trình gốc trên C++/MQL tối ưu hiệu năng, tuyệt đối không vẽ lại tín hiệu quá khứ (Zero Repaint), đi kèm sẵn bộ hướng dẫn kết hợp Quản lý vốn và file cấu hình chuẩn ở tab Comments.'
                    : 'Hệ thống tuyệt đối KHÔNG sử dụng nhồi lệnh vô kỷ luật. Mọi lệnh giao dịch đều có Stop Loss & Take Profit vật lý bảo vệ tài khoản trước biến động mạnh, đã kiểm định trên dữ liệu Tick Data thực tế nhiều năm.'}
              </p>
            </div>

            {/* Formatted Strategy / Algorithm Description */}
            <div>{renderFormattedDescription(description, productType)}</div>

            {/* Recommendations Block (MQL5 style) */}
            <div className="space-y-2.5">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 pb-1.5 border-b border-slate-100">
                Khuyến nghị Vận hành & Cài đặt (Recommendations)
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-700 pt-1">
                <li className="flex items-center gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <Layers className="w-4 h-4 text-slate-500 flex-shrink-0" />
                  <span>
                    <strong>Nền tảng hỗ trợ:</strong>{' '}
                    {platform === 'BOTH' ? 'MetaTrader 4 & MetaTrader 5' : `MetaTrader (${platform})`}
                  </span>
                </li>
                <li className="flex items-center gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <FolderOpen className="w-4 h-4 text-slate-500 flex-shrink-0" />
                  <span>
                    <strong>Thư mục cài đặt:</strong>{' '}
                    <code className="font-mono font-bold">
                      {isIndicator ? 'MQL4/5 → Indicators' : 'MQL4/5 → Experts'}
                    </code>
                  </span>
                </li>
                <li className="flex items-center gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <ShieldCheck className="w-4 h-4 text-slate-500 flex-shrink-0" />
                  <span>
                    <strong>Loại tài khoản tốt nhất:</strong> Raw Spread / ECN (Exness, ICMarkets, FTMO)
                  </span>
                </li>
                <li className="flex items-center gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <FileCode className="w-4 h-4 text-slate-500 flex-shrink-0" />
                  <span>
                    <strong>File cấu hình mẫu (.set):</strong> Tải miễn phí tại tab{' '}
                    <button
                      type="button"
                      onClick={() => setActiveTab('GUIDES')}
                      className="font-bold underline text-ocean-700"
                    >
                      Hướng dẫn
                    </button>
                  </span>
                </li>
              </ul>
            </div>

            {/* Screenshot & Chart Gallery (MQL5 Image 4 style) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-slate-500" />
                  Hình ảnh Thực tế & Báo cáo Kiểm thử (Screenshots)
                </h3>
                <span className="text-[11px] text-slate-400">Click vào ảnh để phóng to</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {galleryItems.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPreviewImageModal({ title: img.title, url: img.url })}
                    className="group text-left rounded-xl border border-slate-200 overflow-hidden bg-slate-50 hover:border-ocean-400 hover:shadow-md transition-all"
                  >
                    <div className="h-24 w-full overflow-hidden bg-slate-900">
                      <img
                        src={img.url}
                        alt={img.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-2">
                      <p className="text-[11px] font-bold text-slate-800 line-clamp-1">{img.title}</p>
                      <p className="text-[10px] text-slate-500 line-clamp-1">{img.subtitle}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Recent Reviews Snippet in Overview (MQL5 Image 4 style) */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-900">
                  Đánh giá Nổi bật ({reviewsList.length})
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('REVIEWS')}
                  className={`text-xs font-bold hover:underline inline-flex items-center gap-1 ${
                    isIndicator ? 'text-indigo-600' : 'text-ocean-600'
                  }`}
                >
                  Xem tất cả {reviewsList.length} đánh giá →
                </button>
              </div>

              <div className="space-y-3">
                {reviewsList.slice(0, 2).map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/70 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">{rev.author}</span>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3 h-3 text-amber-400 fill-amber-400" />
                        ))}
                        <span className="text-[11px] text-slate-400 ml-1">{rev.date}</span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended Products Strip at bottom of Overview (MQL5 Image 4 style) */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900">
                {isSignal
                  ? 'Các Kênh Tín Hiệu Signal Nổi Bật Khác'
                  : isIndicator
                    ? 'Các Chỉ báo Indicator Khác Cùng Hệ Sinh Thái'
                    : 'Các Hệ thống Bot EA Đề xuất Khác'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(isSignal ? relatedSignals : isIndicator ? relatedIndicators : relatedBots).map((item) => (
                  <Link
                    key={item.id}
                    href={
                      isSignal
                        ? `/signals/${item.slug}`
                        : isIndicator
                          ? `/indicators/${item.slug}`
                          : `/bots/${item.slug}`
                    }
                    className="group flex items-center gap-3 p-2.5 rounded-xl border border-slate-200 hover:border-ocean-300 hover:bg-slate-50/60 transition-all"
                  >
                    <img
                      src={item.thumbnailUrl || ''}
                      alt={item.title}
                      className="w-12 h-12 rounded-lg object-cover flex-shrink-0 bg-slate-200"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-900 group-hover:text-ocean-600 truncate">
                        {item.title}
                      </p>
                      <p className="text-[11px] font-black text-ocean-800 mt-0.5">
                        {formatCurrency(item.price)}
                        {isSignal && Number(item.price) > 0 ? '/tháng' : ''}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Risk Disclaimer */}
            <div className="text-[11px] text-slate-400 italic pt-2 border-t border-slate-100 flex items-start gap-2">
              <Info className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
              <span>
                Cảnh báo rủi ro: Giao dịch ngoại hối và vàng (XAUUSD) sử dụng đòn bẩy có mức độ rủi ro cao. Hiệu suất kiểm thử trong quá khứ không đảm bảo tuyệt đối lợi nhuận tương lai; vui lòng tuân thủ khuyến nghị quản lý vốn của ShopBotAZ.
              </span>
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------------- */}
        {/* TAB 2: REVIEWS (MQL5 Image 5 style with Developer Replies)         */}
        {/* ----------------------------------------------------------------- */}
        {activeTab === 'REVIEWS' && (
          <div className="space-y-6">
            {/* Filter & Action Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-slate-500">Filter:</span>
                <select
                  value={reviewSort}
                  onChange={(e) => setReviewSort(e.target.value as 'newest' | 'highest')}
                  className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-slate-800 focus:outline-none"
                >
                  <option value="newest">Mới nhất (New)</option>
                  <option value="highest">Đánh giá cao nhất (Positive)</option>
                </select>
                <span className="text-xs text-slate-400">
                  Điểm trung bình: <strong className="text-slate-800">{avgRating} / 5.0</strong>
                </span>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (!isAuthenticated) {
                    setShowLoginPromptInReview(true);
                    setShowReviewForm(false);
                    onToast({
                      type: 'error',
                      message: 'Bạn cần đăng nhập tài khoản trước khi viết đánh giá!',
                    });
                    return;
                  }
                  setShowLoginPromptInReview(false);
                  setShowReviewForm(!showReviewForm);
                }}
              >
                <Star className="w-3.5 h-3.5 text-amber-500" />
                Viết đánh giá của bạn
              </Button>
            </div>

            {/* Login Required Notice when Guest clicks Write Review or views Review section */}
            {!isAuthenticated && (
              <div
                className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                  showLoginPromptInReview
                    ? 'bg-amber-50 border-amber-300 shadow-sm'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-start sm:items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center flex-shrink-0">
                    <Lock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-slate-900">
                      Đăng nhập để gửi đánh giá &amp; bình luận sản phẩm
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Để đảm bảo đánh giá minh bạch từ khách hàng thực, vui lòng đăng nhập tài khoản ShopBotAZ của bạn.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link href="/login">
                    <Button variant="primary" size="sm">
                      Đăng nhập ngay
                    </Button>
                  </Link>
                  <Link href="/register">
                    <Button variant="outline" size="sm">
                      Đăng ký
                    </Button>
                  </Link>
                </div>
              </div>
            )}

            {/* Submit Review Form (Only when Authenticated) */}
            {isAuthenticated && showReviewForm && (
              <form
                onSubmit={handleAddReview}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-700">Chọn số sao:</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewRating(star)}
                      className="p-0.5"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= newRating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={3}
                  required
                  value={newReviewText}
                  onChange={(e) => setNewReviewText(e.target.value)}
                  placeholder="Chia sẻ trải nghiệm thực tế của bạn về hiệu quả tín hiệu / vận hành trên tài khoản..."
                  className="w-full p-3 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-ocean-600"
                />
                <div className="flex gap-2">
                  <Button type="submit" variant="primary" size="sm">
                    Gửi đánh giá
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowReviewForm(false)}
                  >
                    Đóng
                  </Button>
                </div>
              </form>
            )}

            {/* Reviews List with Indented Developer Replies */}
            <div className="divide-y divide-slate-100">
              {sortedReviews.map((rev) => (
                <div key={rev.id} className="py-5 first:pt-1 space-y-3.5">
                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-ocean-100 text-ocean-800 font-black text-xs flex items-center justify-center flex-shrink-0">
                      {rev.author[0]?.toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-xs font-extrabold text-slate-900">{rev.author}</span>
                        <span className="text-[11px] text-slate-400">{rev.date}</span>
                        <div className="flex items-center gap-0.5 ml-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3.5 h-3.5 ${
                                i < rev.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed">{rev.comment}</p>
                    </div>
                  </div>

                  {/* Developer Reply (MQL5 Image 5 style) */}
                  {rev.developerReply && (
                    <div className="ml-8 sm:ml-12 pl-4 border-l-2 border-ocean-200 bg-slate-50/70 rounded-r-xl p-3.5 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <CornerDownRight className="w-3.5 h-3.5 text-ocean-600" />
                        <span className="text-slate-500">Phản hồi từ nhà phát triển</span>
                        <span className="font-bold text-ocean-800 inline-flex items-center gap-1">
                          ShopBotAZ Official Team
                          <ShieldCheck className="w-3.5 h-3.5 text-ocean-600" />
                        </span>
                        <span className="text-[11px] text-slate-400">{rev.developerReply.date}</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {rev.developerReply.content}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------------- */}
        {/* TAB 3: HƯỚNG DẪN (ADMIN-ONLY POSTING WITH TITLE, IMAGES & FILES)  */}
        {/* ----------------------------------------------------------------- */}
        {activeTab === 'GUIDES' && (
          <div className="space-y-6">
            {/* Top Guide Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 text-xs">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-ocean-600 text-white font-bold">
                  <BookOpen className="w-3.5 h-3.5" />
                  {guidesList.length} bài hướng dẫn
                </span>
                <span className="text-slate-500">
                  Tài liệu cài đặt, ảnh minh họa &amp; file Preset cấu hình chuẩn
                </span>
              </div>
              <span className="text-[11px] text-slate-400 italic">
                Biên soạn chính thức bởi Quản trị viên ShopBotAZ
              </span>
            </div>

            {/* Guide Posts List */}
            <div className="divide-y divide-slate-100">
              {guidesList.map((post) => (
                <div key={post.id} className="py-5 first:pt-1 flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl font-black text-xs flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-ocean-600 to-ocean-900 text-white shadow-sm">
                    AZ
                  </div>

                  <div className="flex-1 min-w-0 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-extrabold text-ocean-800">
                          {post.author}
                        </span>
                        <span className="text-[10px] font-bold bg-ocean-50 text-ocean-700 border border-ocean-200 px-2 py-0.5 rounded-full">
                          Admin / Official
                        </span>
                        <span className="text-[11px] text-slate-400">{post.date}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-slate-400">
                          #{post.number}
                        </span>
                        {isAdmin && post.isCustom && (
                          <button
                            type="button"
                            onClick={() => handleDeleteGuide(post.id)}
                            title="Xóa bài hướng dẫn"
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <h4 className="text-sm sm:text-base font-black text-slate-900">{post.title}</h4>

                    <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                      {post.content}
                    </p>

                    {/* Attached Images Gallery */}
                    {post.images && post.images.length > 0 && (
                      <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl">
                        {post.images.map((img, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() =>
                              setPreviewImageModal({
                                title: `${post.title} — ${img.name}`,
                                url: img.url,
                              })
                            }
                            className="block rounded-xl overflow-hidden border border-slate-200 hover:border-ocean-400 transition-all text-left bg-slate-50"
                          >
                            <img
                              src={img.url}
                              alt={img.name}
                              className="w-full h-48 object-cover"
                            />
                            <p className="px-2.5 py-1.5 text-[11px] text-slate-500 truncate">
                              {img.name}
                            </p>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Legacy Single Chart Preview */}
                    {post.chartPreviewUrl && (
                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewImageModal({
                              title: post.title || 'Hình ảnh hướng dẫn',
                              url: post.chartPreviewUrl!,
                            })
                          }
                          className="block max-w-md rounded-xl overflow-hidden border border-slate-200 hover:border-ocean-400 transition-all"
                        >
                          <img
                            src={post.chartPreviewUrl}
                            alt={post.title}
                            className="w-full h-48 object-cover"
                          />
                        </button>
                      </div>
                    )}

                    {/* Downloadable File Attachments (.set, .pdf, .zip, .ex4/.ex5, etc.) */}
                    {post.attachments && post.attachments.length > 0 && (
                      <div className="pt-2 space-y-1.5">
                        <p className="text-[11px] font-bold text-slate-500 uppercase">
                          Files đính kèm ({post.attachments.length}):
                        </p>
                        <div className="flex flex-col sm:flex-row flex-wrap gap-2">
                          {post.attachments.map((att, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleDownloadAttachment(att)}
                              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 hover:bg-ocean-50 border border-slate-200 hover:border-ocean-300 text-xs font-semibold text-ocean-700 transition-all"
                            >
                              <FileCode className="w-4 h-4 text-ocean-600 flex-shrink-0" />
                              <span className="underline">{att.name}</span>
                              <span className="text-[10px] text-slate-400 font-mono">{att.size}</span>
                              <Download className="w-3.5 h-3.5 text-slate-400" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Admin-Only Guide Composer */}
            <div className="pt-5 border-t border-slate-200">
              {isAdmin ? (
                <form
                  onSubmit={handleAddGuide}
                  className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-ocean-200/80 space-y-4"
                >
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-amber-600" />
                      <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
                        Đăng bài hướng dẫn mới (Chỉ dành cho Admin)
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                      Quyền Quản trị viên
                    </span>
                  </div>

                  {/* Required Guide Title */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                      Tiêu đề bài hướng dẫn <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={newGuideTitle}
                      onChange={(e) => setNewGuideTitle(e.target.value)}
                      placeholder="VD: Hướng dẫn cài đặt file .set Low-Risk trên VPS Exness..."
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-ocean-600"
                    />
                  </div>

                  {/* Guide Content */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                      Nội dung hướng dẫn <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={newGuideContent}
                      onChange={(e) => setNewGuideContent(e.target.value)}
                      placeholder="Nhập chi tiết từng bước cài đặt, lưu ý khung giờ giao dịch, thông số khuyên dùng..."
                      className="w-full p-3.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-ocean-600"
                    />
                  </div>

                  {/* Image & File Upload Controls */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      ref={imageInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageFilesChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => imageInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-ocean-50 border border-slate-200 hover:border-ocean-300 text-xs font-bold text-slate-700 hover:text-ocean-700 transition-colors"
                    >
                      <ImageIcon className="w-4 h-4 text-ocean-600" />
                      Đính kèm ảnh minh họa
                    </button>

                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      onChange={handleAttachmentFilesChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-xs font-bold text-slate-700 hover:text-indigo-700 transition-colors"
                    >
                      <Paperclip className="w-4 h-4 text-indigo-600" />
                      Đính kèm file (.set, .pdf, .zip...)
                    </button>
                  </div>

                  {/* Preview Selected Images */}
                  {newGuideImages.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-bold text-slate-500 uppercase">
                        Ảnh sẽ đăng ({newGuideImages.length}):
                      </p>
                      <div className="flex flex-wrap gap-2.5">
                        {newGuideImages.map((img, idx) => (
                          <div
                            key={idx}
                            className="relative w-24 h-20 rounded-xl overflow-hidden border border-slate-200 bg-white group"
                          >
                            <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() =>
                                setNewGuideImages((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-slate-900/80 text-white flex items-center justify-center hover:bg-rose-600"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Preview Selected Files */}
                  {newGuideFiles.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-bold text-slate-500 uppercase">
                        Tệp đính kèm ({newGuideFiles.length}):
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {newGuideFiles.map((file, idx) => (
                          <div
                            key={idx}
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700"
                          >
                            <Upload className="w-3.5 h-3.5 text-indigo-600" />
                            <span className="max-w-[180px] truncate">{file.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono">{file.size}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setNewGuideFiles((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="text-slate-400 hover:text-rose-600"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-1">
                    <Button type="submit" variant="primary" size="sm">
                      <Send className="w-3.5 h-3.5" />
                      Đăng bài hướng dẫn
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2.5 text-xs text-slate-500">
                  <ShieldCheck className="w-4 h-4 text-ocean-600 flex-shrink-0" />
                  <span>
                    Mục <strong>Hướng dẫn</strong> chỉ dành cho Quản trị viên ShopBotAZ đăng tải tài liệu chính thức, hình ảnh minh họa và file cấu hình (.set).
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------------- */}
        {/* TAB 4: WHAT'S NEW (CHANGELOG + ADMIN-ONLY POSTING WITH IMG/FILES) */}
        {/* ----------------------------------------------------------------- */}
        {activeTab === 'WHATS_NEW' && (
          <div className="space-y-7">
            {/* Custom Admin-Published What's New Posts (Newest First) */}
            {whatsNewPosts.map((post, pIdx) => (
              <div
                key={post.id}
                className={`${pIdx !== 0 ? 'pt-6 border-t border-slate-100' : ''} space-y-3`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center flex-wrap gap-2.5">
                    <h3
                      className={`text-base font-black ${
                        isIndicator ? 'text-indigo-700' : 'text-emerald-700'
                      }`}
                    >
                      {post.title}
                    </h3>
                    <span className="text-xs font-mono text-slate-400">{post.date}</span>
                    {pIdx === 0 && (
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Bản mới nhất
                      </span>
                    )}
                    <span className="text-[10px] font-bold bg-ocean-50 text-ocean-700 border border-ocean-200 px-2 py-0.5 rounded-full">
                      Admin / Official
                    </span>
                  </div>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleDeleteWhatsNew(post.id)}
                      title="Xóa bài cập nhật"
                      className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                  {post.content}
                </p>

                {post.images && post.images.length > 0 && (
                  <div className="pt-1 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl">
                    {post.images.map((img, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setPreviewImageModal({
                            title: `${post.title} — ${img.name}`,
                            url: img.url,
                          })
                        }
                        className="block rounded-xl overflow-hidden border border-slate-200 hover:border-ocean-400 transition-all text-left bg-slate-50"
                      >
                        <img src={img.url} alt={img.name} className="w-full h-48 object-cover" />
                        <p className="px-2.5 py-1.5 text-[11px] text-slate-500 truncate">{img.name}</p>
                      </button>
                    ))}
                  </div>
                )}

                {post.attachments && post.attachments.length > 0 && (
                  <div className="pt-1 space-y-1.5">
                    <p className="text-[11px] font-bold text-slate-500 uppercase">
                      Files đính kèm ({post.attachments.length}):
                    </p>
                    <div className="flex flex-col sm:flex-row flex-wrap gap-2">
                      {post.attachments.map((att, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleDownloadAttachment(att)}
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 hover:bg-ocean-50 border border-slate-200 hover:border-ocean-300 text-xs font-semibold text-ocean-700 transition-all"
                        >
                          <FileCode className="w-4 h-4 text-ocean-600 flex-shrink-0" />
                          <span className="underline">{att.name}</span>
                          <span className="text-[10px] text-slate-400 font-mono">{att.size}</span>
                          <Download className="w-3.5 h-3.5 text-slate-400" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Default Version Changelog History */}
            {changelogItems.map((log, idx) => (
              <div
                key={log.version}
                className={`${idx !== 0 || whatsNewPosts.length > 0 ? 'pt-6 border-t border-slate-100' : ''} space-y-3`}
              >
                <div className="flex items-baseline gap-3">
                  <h3
                    className={`text-base font-black ${
                      isIndicator ? 'text-indigo-700' : 'text-emerald-700'
                    }`}
                  >
                    Version {log.version}
                  </h3>
                  <span className="text-xs font-mono text-slate-400">{log.date}</span>
                  {idx === 0 && whatsNewPosts.length === 0 && (
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Bản mới nhất
                    </span>
                  )}
                </div>

                <ol className="space-y-2 text-xs sm:text-sm text-slate-700 list-decimal list-inside leading-relaxed">
                  {log.highlights.map((h, hIdx) => (
                    <li key={hIdx}>{h}</li>
                  ))}
                </ol>

                {log.codeNote && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 font-mono text-xs text-slate-700 whitespace-pre-line">
                    <p className="text-[10px] font-sans font-bold uppercase text-slate-400 mb-1">
                      Tham số mới bổ sung trong Inputs:
                    </p>
                    {log.codeNote}
                  </div>
                )}

                {idx === 0 && (
                  <p className="text-xs text-slate-500 italic">
                    * Khuyến nghị khách hàng đang sở hữu License tải lại file .{platform === 'MT4' ? 'ex4' : 'ex5'} mới nhất trong mục Kho License (miễn phí cập nhật 100%).
                  </p>
                )}
              </div>
            ))}

            {/* Admin-Only What's New Composer (Identical to Guides) */}
            <div className="pt-5 border-t border-slate-200">
              {isAdmin ? (
                <form
                  onSubmit={handleAddWhatsNew}
                  className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-emerald-200/80 space-y-4"
                >
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-amber-600" />
                      <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
                        Đăng bản cập nhật What&apos;s new mới (Chỉ dành cho Admin)
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                      Quyền Quản trị viên
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                      Tiêu đề / Phiên bản cập nhật <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={newUpdateTitle}
                      onChange={(e) => setNewUpdateTitle(e.target.value)}
                      placeholder="VD: Version 3.0 — Nâng cấp bộ lọc tin tức AI & tối ưu Drawdown..."
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-ocean-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                      Nội dung cập nhật <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={newUpdateContent}
                      onChange={(e) => setNewUpdateContent(e.target.value)}
                      placeholder="Mô tả các tính năng mới, bản vá lỗi, thay đổi tham số Inputs..."
                      className="w-full p-3.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-ocean-600"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      ref={updateImageInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleUpdateImageFilesChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => updateImageInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-ocean-50 border border-slate-200 hover:border-ocean-300 text-xs font-bold text-slate-700 hover:text-ocean-700 transition-colors"
                    >
                      <ImageIcon className="w-4 h-4 text-ocean-600" />
                      Đính kèm ảnh minh họa
                    </button>

                    <input
                      ref={updateFileInputRef}
                      type="file"
                      multiple
                      onChange={handleUpdateAttachmentFilesChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => updateFileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-xs font-bold text-slate-700 hover:text-indigo-700 transition-colors"
                    >
                      <Paperclip className="w-4 h-4 text-indigo-600" />
                      Đính kèm file (.ex4, .ex5, .set, .zip...)
                    </button>
                  </div>

                  {newUpdateImages.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-bold text-slate-500 uppercase">
                        Ảnh sẽ đăng ({newUpdateImages.length}):
                      </p>
                      <div className="flex flex-wrap gap-2.5">
                        {newUpdateImages.map((img, idx) => (
                          <div
                            key={idx}
                            className="relative w-24 h-20 rounded-xl overflow-hidden border border-slate-200 bg-white"
                          >
                            <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() =>
                                setNewUpdateImages((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-slate-900/80 text-white flex items-center justify-center hover:bg-rose-600"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {newUpdateFiles.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-bold text-slate-500 uppercase">
                        Tệp đính kèm ({newUpdateFiles.length}):
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {newUpdateFiles.map((file, idx) => (
                          <div
                            key={idx}
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700"
                          >
                            <Upload className="w-3.5 h-3.5 text-indigo-600" />
                            <span className="max-w-[180px] truncate">{file.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono">{file.size}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setNewUpdateFiles((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="text-slate-400 hover:text-rose-600"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-1">
                    <Button type="submit" variant="primary" size="sm">
                      <Send className="w-3.5 h-3.5" />
                      Đăng bản cập nhật
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2.5 text-xs text-slate-500">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>
                    Mục <strong>What&apos;s new</strong> chỉ dành cho Quản trị viên ShopBotAZ đăng tải lịch sử cập nhật phiên bản, ảnh minh họa và file phát hành mới.
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Lightbox Modal for Screenshot Preview */}
      <Modal
        isOpen={Boolean(previewImageModal)}
        onClose={() => setPreviewImageModal(null)}
        title={previewImageModal?.title || 'Xem chi tiết biểu đồ'}
      >
        {previewImageModal && (
          <div className="space-y-3">
            <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
              <img
                src={previewImageModal.url}
                alt={previewImageModal.title}
                className="w-full max-h-[65vh] object-contain"
              />
            </div>
            <div className="flex justify-end">
              <a
                href={previewImageModal.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-ocean-600 hover:underline"
              >
                Mở ảnh kích thước gốc <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

