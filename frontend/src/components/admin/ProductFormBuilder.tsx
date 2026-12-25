'use client';

import React, { useState, useRef } from 'react';
import {
  Bot,
  Indicator,
  IndicatorCategory,
  Signal,
  SignalCategory,
  SignalRisk,
  Platform,
  ProductType,
} from '@/types';
import { BotCard } from '@/components/BotCard';
import { IndicatorCard } from '@/components/IndicatorCard';
import { SignalCard } from '@/components/SignalCard';
import { Button } from '@/components/ui/Button';
import {
  Upload,
  Sparkles,
  Eye,
  Image as ImageIcon,
  Save,
  X,
  FileText,
  Sliders,
} from 'lucide-react';

export interface ProductFormSubmitPayload {
  productType: ProductType;
  editingId: string | null;
  data: Record<string, any>;
  mainFile?: File | null;
  demoFile?: File | null;
}

interface ProductFormBuilderProps {
  productType: ProductType;
  editingBot?: Bot | null;
  editingIndicator?: Indicator | null;
  editingSignal?: Signal | null;
  onSubmit: (payload: ProductFormSubmitPayload) => Promise<void>;
  onCancel: () => void;
}

const DEFAULT_THUMBS: Record<ProductType, string> = {
  BOT_EA:
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=800&q=80',
  INDICATOR:
    'https://images.unsplash.com/photo-1642790106117-e829e14a795f?auto=format&fit=crop&w=800&q=80',
  SIGNAL:
    'https://images.unsplash.com/photo-1640340434855-6084b1f4901c?auto=format&fit=crop&w=800&q=80',
};

const TEMPLATE_DESCRIPTIONS: Record<ProductType, string> = {
  BOT_EA:
    '## Giới thiệu Sản phẩm Công ty\nHệ thống giao dịch tự động được phát triển bởi đội ngũ Quant AllBotHub, tối ưu cho tài khoản ECN Raw Spread.\n\n## Tính năng nổi bật\n- Tự động vào/thoát lệnh kỷ luật có Stop Loss và Take Profit vật lý\n- Bộ lọc tin tức kinh tế & giãn Spread thông minh\n- Quản trị vốn tự động theo % Equity\n\n## Yêu cầu tài khoản\n- Vốn tối thiểu khuyến nghị: $500\n- Đòn bẩy tối thiểu 1:100, VPS Ping < 15ms',
  INDICATOR:
    '## Giới thiệu Chỉ báo Kỹ thuật\nChỉ báo phân tích dòng tiền chuyên sâu giúp nhận diện chính xác điểm đảo chiều và vùng thanh khoản.\n\n## Điểm mạnh cốt lõi\n- Tối ưu hiển thị tín hiệu rõ ràng sau khi đóng nến\n- Tích hợp cảnh báo Popup, Mobile Push MT4/MT5 và Telegram\n- Tối ưu hiệu năng nhẹ mượt trên nhiều biểu đồ cùng lúc',
  SIGNAL:
    '## Giới thiệu Kênh Tín Hiệu\nTài khoản giao dịch của đội ngũ AllBotHub với quy tắc quản lý rủi ro chặt chẽ.\n\n## Quy tắc Copy & Quản trị rủi ro\n- Tự động quy đổi khối lượng Lot theo tỷ lệ vốn tài khoản người copy\n- Đặt Stop Loss cứng cho mọi lệnh, không gồng lỗ qua tuần',
};

export function ProductFormBuilder({
  productType,
  editingBot,
  editingIndicator,
  editingSignal,
  onSubmit,
  onCancel,
}: ProductFormBuilderProps) {
  const isBot = productType === 'BOT_EA';
  const isIndicator = productType === 'INDICATOR';
  const isSignal = productType === 'SIGNAL';

  const editingItem = isBot ? editingBot : isIndicator ? editingIndicator : editingSignal;
  const editingId = editingItem?.id || null;

  // Common Fields
  const [title, setTitle] = useState(editingItem?.title || '');
  const [shortDesc, setShortDesc] = useState(editingItem?.shortDesc || '');
  const [description, setDescription] = useState(editingItem?.description || '');
  const [price, setPrice] = useState(
    editingItem !== undefined && editingItem !== null ? String(editingItem.price) : '',
  );
  const [platform, setPlatform] = useState<Platform>(editingItem?.platform || 'MT5');
  const [version, setVersion] = useState(
    editingItem?.version || (isSignal ? 'Live-v1.0' : '1.0.0'),
  );
  const [thumbnailUrl, setThumbnailUrl] = useState(
    editingItem?.thumbnailUrl || DEFAULT_THUMBS[productType],
  );
  const [thumbnailUploadInfo, setThumbnailUploadInfo] = useState<string | null>(null);
  const [thumbnailError, setThumbnailError] = useState<string | null>(null);
  const thumbnailFileRef = useRef<HTMLInputElement>(null);
  const [verifyUrl, setVerifyUrl] = useState(editingItem?.verifyUrl || '');

  const handleLocalThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setThumbnailError(null);

    if (!file.type.startsWith('image/')) {
      setThumbnailError('Vui lòng chọn file ảnh hợp lệ (PNG, JPG, WebP...).');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setThumbnailError('Ảnh gốc quá lớn (tối đa 10MB).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const maxWidth = 960;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setThumbnailError('Không thể xử lý ảnh trên trình duyệt này.');
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.82);
        const approxKb = Math.round((compressedDataUrl.length * 3) / 4 / 1024);
        setThumbnailUrl(compressedDataUrl);
        setThumbnailUploadInfo(`${file.name} (~${approxKb} KB)`);
      };
      img.onerror = () => {
        setThumbnailError('Không thể đọc file ảnh này. Vui lòng thử ảnh khác.');
      };
      img.src = String(reader.result || '');
    };
    reader.onerror = () => {
      setThumbnailError('Đọc file ảnh thất bại.');
    };
    reader.readAsDataURL(file);
  };
  const [mainFileName, setMainFileName] = useState('');
  const [demoFileName, setDemoFileName] = useState('');
  const [mainFile, setMainFile] = useState<File | null>(null);
  const [demoFile, setDemoFile] = useState<File | null>(null);
  const mainFileRef = useRef<HTMLInputElement>(null);
  const demoFileRef = useRef<HTMLInputElement>(null);

  // Bot EA Fields
  const [winRate, setWinRate] = useState(
    isBot
      ? String(editingBot?.winRate ?? 78.5)
      : isSignal
        ? String(editingSignal?.winRate ?? 79.0)
        : '78.5',
  );
  const [maxDrawdown, setMaxDrawdown] = useState(
    isBot
      ? String(editingBot?.maxDrawdown ?? 10.5)
      : isSignal
        ? String(editingSignal?.maxDrawdown ?? 8.4)
        : '10.5',
  );
  const [profitFactor, setProfitFactor] = useState(
    isBot
      ? String(editingBot?.profitFactor ?? 2.2)
      : isSignal
        ? String(editingSignal?.profitFactor ?? 2.4)
        : '2.2',
  );
  const [minDeposit, setMinDeposit] = useState(
    isBot
      ? String(editingBot?.minDeposit ?? 500)
      : isSignal
        ? String(editingSignal?.minDeposit ?? 300)
        : '500',
  );

  // Indicator Fields
  const [category, setCategory] = useState<IndicatorCategory>(
    editingIndicator?.category || 'SMC_ICT',
  );
  const [accuracyRate, setAccuracyRate] = useState(
    String(editingIndicator?.accuracyRate ?? 86.5),
  );
  const [isNonRepaint, setIsNonRepaint] = useState(editingIndicator?.isNonRepaint ?? true);
  const [hasAlert, setHasAlert] = useState(editingIndicator?.hasAlert ?? true);
  const [timeframes, setTimeframes] = useState(
    editingIndicator?.timeframes || 'M5, M15, H1, H4',
  );

  // Signal Fields
  const [signalCategory, setSignalCategory] = useState<SignalCategory>(
    editingSignal?.category || 'GOLD_SCALPING',
  );
  const [riskLevel, setRiskLevel] = useState<SignalRisk>(editingSignal?.riskLevel || 'LOW');
  const [growthPercent, setGrowthPercent] = useState(
    String(editingSignal?.growthPercent ?? 245.5),
  );
  const [monthlyAvg, setMonthlyAvg] = useState(String(editingSignal?.monthlyAvg ?? 12.8));
  const [subscribers, setSubscribers] = useState(String(editingSignal?.subscribers ?? 120));
  const [weeksActive, setWeeksActive] = useState(String(editingSignal?.weeksActive ?? 36));
  const [brokerServer, setBrokerServer] = useState(
    editingSignal?.brokerServer || 'Exness-MT5Real',
  );

  const [submitting, setSubmitting] = useState(false);

  const accentBadge = isSignal
    ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
    : isIndicator
      ? 'bg-indigo-100 text-indigo-800 border-indigo-200'
      : 'bg-ocean-100 text-ocean-800 border-ocean-200';

  const submitBtnClass = isSignal
    ? '!bg-emerald-600 hover:!bg-emerald-700'
    : isIndicator
      ? '!bg-indigo-600 hover:!bg-indigo-700'
      : '';

  const slugPreview =
    title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-') || 'san-pham-moi';

  const numericPrice = price !== '' ? parseFloat(price) || 0 : 0;

  // Build Live Preview objects matching Homepage Cards
  const previewBot: Bot = {
    id: editingId || 'preview-bot',
    title: title || 'Tên Bot EA của bạn (VD: OceanGold Scalper Pro)',
    slug: slugPreview,
    shortDesc: shortDesc || 'Mô tả ngắn về chiến lược và điểm mạnh nổi bật của Bot EA...',
    description: description || shortDesc,
    price: numericPrice,
    platform,
    version: version || '1.0.0',
    fileKey: `bots/${slugPreview}/${mainFileName || 'main.ex5'}`,
    demoFileKey: demoFileName ? `bots/${slugPreview}/${demoFileName}` : null,
    thumbnailUrl: thumbnailUrl || DEFAULT_THUMBS.BOT_EA,
    winRate: parseFloat(winRate) || 0,
    maxDrawdown: parseFloat(maxDrawdown) || 0,
    profitFactor: parseFloat(profitFactor) || 0,
    minDeposit: parseFloat(minDeposit) || 500,
    status: 'APPROVED',
    sellerId: 'company',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const previewIndicator: Indicator = {
    id: editingId || 'preview-ind',
    title: title || 'Tên Chỉ báo Indicator của bạn (VD: OceanSMC Pro)',
    slug: slugPreview,
    shortDesc: shortDesc || 'Mô tả ngắn về tín hiệu, cơ chế Non-Repaint và cảnh báo...',
    description: description || shortDesc,
    price: numericPrice,
    platform,
    version: version || '1.0.0',
    fileKey: `indicators/${slugPreview}/${mainFileName || 'main.ex5'}`,
    demoFileKey: demoFileName ? `indicators/${slugPreview}/${demoFileName}` : null,
    thumbnailUrl: thumbnailUrl || DEFAULT_THUMBS.INDICATOR,
    category,
    accuracyRate: parseFloat(accuracyRate) || 0,
    isNonRepaint,
    hasAlert,
    timeframes: timeframes || 'M5, M15, H1, H4',
    status: 'APPROVED',
    sellerId: 'company',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const previewSignal: Signal = {
    id: editingId || 'preview-sig',
    title: title || 'Tên Kênh Signal Live (VD: OceanAlpha Gold Live)',
    slug: slugPreview,
    shortDesc: shortDesc || 'Mô tả ngắn về lịch sử tăng trưởng thực chiến và độ an toàn...',
    description: description || shortDesc,
    price: numericPrice,
    platform,
    version: version || 'Live-v1.0',
    fileKey: `signals/${slugPreview}/${mainFileName || 'oceanea_copier.ex5'}`,
    demoFileKey: demoFileName ? `signals/${slugPreview}/${demoFileName}` : null,
    thumbnailUrl: thumbnailUrl || DEFAULT_THUMBS.SIGNAL,
    category: signalCategory,
    growthPercent: parseFloat(growthPercent) || 0,
    monthlyAvg: parseFloat(monthlyAvg) || 0,
    maxDrawdown: parseFloat(maxDrawdown) || 0,
    winRate: parseFloat(winRate) || 0,
    profitFactor: parseFloat(profitFactor) || 0,
    subscribers: parseInt(subscribers, 10) || 0,
    weeksActive: parseInt(weeksActive, 10) || 1,
    riskLevel,
    brokerServer: brokerServer || 'Exness-MT5Real',
    minDeposit: parseFloat(minDeposit) || 300,
    status: 'APPROVED',
    sellerId: 'company',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !shortDesc.trim()) return;
    setSubmitting(true);

    try {
      const common = {
        title: title.trim(),
        shortDesc: shortDesc.trim(),
        description: description.trim() || shortDesc.trim(),
        price: numericPrice,
        platform,
        version: version.trim() || (isSignal ? 'Live-v1.0' : '1.0.0'),
        thumbnailUrl: thumbnailUrl.trim() || DEFAULT_THUMBS[productType],
        verifyUrl: verifyUrl.trim(),
      };

      if (isBot) {
        await onSubmit({
          productType: 'BOT_EA',
          editingId,
          mainFile,
          demoFile,
          data: {
            ...common,
            ...(editingId ? {} : { fileKey: '' }),
            winRate: parseFloat(winRate) || 75,
            maxDrawdown: parseFloat(maxDrawdown) || 10,
            profitFactor: parseFloat(profitFactor) || 2.0,
            minDeposit: parseFloat(minDeposit) || 500,
          },
        });
      } else if (isIndicator) {
        await onSubmit({
          productType: 'INDICATOR',
          editingId,
          mainFile,
          demoFile,
          data: {
            ...common,
            ...(editingId ? {} : { fileKey: '' }),
            category,
            accuracyRate: parseFloat(accuracyRate) || 85,
            isNonRepaint,
            hasAlert,
            timeframes: timeframes.trim() || 'M5, M15, H1, H4',
          },
        });
      } else {
        await onSubmit({
          productType: 'SIGNAL',
          editingId,
          mainFile,
          demoFile,
          data: {
            ...common,
            ...(editingId ? {} : { fileKey: '' }),
            category: signalCategory,
            riskLevel,
            growthPercent: parseFloat(growthPercent) || 120,
            monthlyAvg: parseFloat(monthlyAvg) || 10,
            maxDrawdown: parseFloat(maxDrawdown) || 8.5,
            winRate: parseFloat(winRate) || 78,
            profitFactor: parseFloat(profitFactor) || 2.2,
            subscribers: parseInt(subscribers, 10) || 20,
            weeksActive: parseInt(weeksActive, 10) || 12,
            brokerServer: brokerServer.trim() || 'Exness-MT5Real',
            minDeposit: parseFloat(minDeposit) || 300,
          },
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Top Form Banner */}
      <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <span className={`text-[11px] font-extrabold uppercase px-2.5 py-1 rounded-full border ${accentBadge}`}>
            {isSignal ? 'Signal Copy Trade' : isIndicator ? 'Custom Indicator' : 'Bot EA Trading'}
          </span>
          <h2 className="text-base sm:text-lg font-black text-slate-900">
            {editingId
              ? `Chỉnh sửa nội dung: ${editingItem?.title}`
              : isSignal
                ? 'Đăng Kênh Tín hiệu (Signal) mới'
                : isIndicator
                  ? 'Đăng Chỉ báo (Indicator) mới'
                  : 'Đăng sản phẩm Bot Trading mới'}
          </h2>
        </div>

        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          <X className="w-4 h-4" />
          Đóng Form
        </Button>
      </div>

      {/* 2-Column Visual Builder: Left = Storefront Form | Right = Live Card Preview */}
      <form onSubmit={handleFormSubmit} className="p-6 grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* LEFT COLUMN: STRUCTURED FORM FIELDS */}
        <div className="xl:col-span-8 space-y-6">
          {/* SECTION 1: THÔNG TIN CƠ BẢN HIỂN THỊ NGOÀI TRANG CHỦ */}
          <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-200/70">
              <FileText className="w-4 h-4 text-ocean-600" />
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
                1. Thông tin hiển thị trên Thẻ Trang chủ & Tiêu đề Trang chi tiết
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Tên sản phẩm *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    isSignal
                      ? 'VD: OceanAlpha Gold Institutional Live'
                      : isIndicator
                        ? 'VD: OceanSMC OrderBlock & FVG Matrix'
                        : 'VD: OceanGold Scalper Pro XAUUSD'
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-ocean-600"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Mô tả ngắn (2 dòng hiển thị ngoài Trang chủ) *
                </label>
                <input
                  type="text"
                  required
                  maxLength={255}
                  value={shortDesc}
                  onChange={(e) => setShortDesc(e.target.value)}
                  placeholder="Tóm tắt ngắn gọn chiến lược, cặp tiền hoặc điểm mạnh nhất của sản phẩm..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-ocean-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  {isSignal ? 'Phí tham khảo (USD/tháng) *' : 'Giá tham khảo (USD) *'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="VD: 149 (Nhập 0 nếu miễn phí)"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-ocean-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Nền tảng
                  </label>
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value as Platform)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-ocean-600"
                  >
                    <option value="MT5">MT5</option>
                    <option value="MT4">MT4</option>
                    <option value="BOTH">MT4 & MT5</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Phiên bản
                  </label>
                  <input
                    type="text"
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    placeholder="1.0.0"
                    className="w-full px-3 py-2.5 text-sm font-mono bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-ocean-600"
                  />
                </div>
              </div>

              <div className="sm:col-span-2 space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label className="text-xs font-bold text-slate-700 uppercase flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-slate-400" />
                    Ảnh bìa sản phẩm (Dán link hoặc Tải từ máy)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      ref={thumbnailFileRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="hidden"
                      onChange={handleLocalThumbnailChange}
                    />
                    <button
                      type="button"
                      onClick={() => thumbnailFileRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ocean-50 hover:bg-ocean-100 text-ocean-700 border border-ocean-200 text-xs font-bold transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      Tải ảnh từ máy
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  value={thumbnailUrl.startsWith('data:') ? '' : thumbnailUrl}
                  onChange={(e) => {
                    setThumbnailUploadInfo(null);
                    setThumbnailError(null);
                    setThumbnailUrl(e.target.value);
                  }}
                  placeholder={
                    thumbnailUrl.startsWith('data:')
                      ? 'Đã tải ảnh từ máy tính (hoặc dán link ảnh https://... để thay thế)'
                      : 'https://images.unsplash.com/...'
                  }
                  className="w-full px-3.5 py-2 text-xs font-mono bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-ocean-600"
                />
                {thumbnailUploadInfo && (
                  <p className="text-xs text-emerald-700 font-semibold">
                    ✓ Đã chọn ảnh từ máy: {thumbnailUploadInfo}
                  </p>
                )}
                {thumbnailError && (
                  <p className="text-xs text-rose-600 font-semibold">{thumbnailError}</p>
                )}
              </div>
            </div>
          </div>

          {/* SECTION 2: CÁC Ô CHỈ SỐ ĐẶC THÙ TRÊN TRANG CHI TIẾT */}
          <div
            className={`p-5 rounded-2xl border space-y-4 ${
              isSignal
                ? 'bg-emerald-50/40 border-emerald-200'
                : isIndicator
                  ? 'bg-indigo-50/40 border-indigo-200'
                  : 'bg-ocean-50/40 border-ocean-200'
            }`}
          >
            <div className="flex items-center gap-2 pb-2 border-b border-slate-200/70">
              <Sliders className="w-4 h-4 text-slate-700" />
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
                2. Chỉ số hiển thị nổi bật (Khớp đúng các ô trên Trang Chi Tiết)
              </h3>
            </div>

            {isBot && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-emerald-800 uppercase mb-1">
                    Win Rate (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={winRate}
                    onChange={(e) => setWinRate(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-bold bg-white border border-emerald-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-amber-800 uppercase mb-1">
                    Max Drawdown (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={maxDrawdown}
                    onChange={(e) => setMaxDrawdown(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-bold bg-white border border-amber-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-ocean-900 uppercase mb-1">
                    Profit (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={profitFactor}
                    onChange={(e) => setProfitFactor(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-bold bg-white border border-ocean-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-violet-800 uppercase mb-1">
                    Vốn tối thiểu ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={minDeposit}
                    onChange={(e) => setMinDeposit(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-bold bg-white border border-violet-200 rounded-xl"
                  />
                </div>
              </div>
            )}

            {isIndicator && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold text-indigo-900 uppercase mb-1">
                      Nhóm Chỉ báo
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as IndicatorCategory)}
                      className="w-full px-3 py-2 text-sm bg-white border border-indigo-200 rounded-xl"
                    >
                      <option value="SMC_ICT">SMC / ICT Smart Money</option>
                      <option value="TREND_SIGNAL">Tín hiệu Xu hướng</option>
                      <option value="VOLUME_FLOW">Volume & Orderflow</option>
                      <option value="OSCILLATOR">Động lượng & Phân kỳ</option>
                      <option value="MULTI_TIMEFRAME">Đa khung thời gian</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-emerald-800 uppercase mb-1">
                      Độ chuẩn xác (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={accuracyRate}
                      onChange={(e) => setAccuracyRate(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-bold bg-white border border-emerald-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Khung thời gian
                    </label>
                    <input
                      type="text"
                      value={timeframes}
                      onChange={(e) => setTimeframes(e.target.value)}
                      placeholder="M5, M15, H1, H4"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-6">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isNonRepaint}
                      onChange={(e) => setIsNonRepaint(e.target.checked)}
                      className="w-4 h-4 rounded text-indigo-600"
                    />
                    Cam kết 100% Non-Repaint (Không vẽ lại)
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasAlert}
                      onChange={(e) => setHasAlert(e.target.checked)}
                      className="w-4 h-4 rounded text-indigo-600"
                    />
                    Có cảnh báo Alert (Popup / Mobile / Telegram)
                  </label>
                </div>
              </div>
            )}

            {isSignal && (
              <div className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold text-emerald-900 uppercase mb-1">
                      Nhóm tín hiệu
                    </label>
                    <select
                      value={signalCategory}
                      onChange={(e) => setSignalCategory(e.target.value as SignalCategory)}
                      className="w-full px-3 py-2 text-sm bg-white border border-emerald-200 rounded-xl"
                    >
                      <option value="GOLD_SCALPING">Chuyên Vàng (XAUUSD)</option>
                      <option value="PROPFIRM_SAFE">An toàn Quỹ PropFirm</option>
                      <option value="SWING_FOREX">Swing Forex G7</option>
                      <option value="CRYPTO_INDEX">Chỉ số Mỹ & Crypto</option>
                      <option value="DAY_TRADING">Đánh Phiên Intraday</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-emerald-900 uppercase mb-1">
                      Mức độ rủi ro
                    </label>
                    <select
                      value={riskLevel}
                      onChange={(e) => setRiskLevel(e.target.value as SignalRisk)}
                      className="w-full px-3 py-2 text-sm bg-white border border-emerald-200 rounded-xl"
                    >
                      <option value="LOW">Rủi ro Thấp (Low)</option>
                      <option value="MEDIUM">Rủi ro Vừa (Medium)</option>
                      <option value="HIGH">Tăng trưởng Mạnh (High)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Sàn gốc (Broker Server)
                    </label>
                    <input
                      type="text"
                      value={brokerServer}
                      onChange={(e) => setBrokerServer(e.target.value)}
                      placeholder="Exness-MT5Real"
                      className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-emerald-800 uppercase mb-1">
                      Tăng trưởng (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={growthPercent}
                      onChange={(e) => setGrowthPercent(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-bold bg-white border border-emerald-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-teal-800 uppercase mb-1">
                      TB Tháng (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={monthlyAvg}
                      onChange={(e) => setMonthlyAvg(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-bold bg-white border border-teal-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-amber-800 uppercase mb-1">
                      Max DD (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={maxDrawdown}
                      onChange={(e) => setMaxDrawdown(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-bold bg-white border border-amber-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-violet-800 uppercase mb-1">
                      Vốn tối thiểu ($)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={minDeposit}
                      onChange={(e) => setMinDeposit(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-bold bg-white border border-violet-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                      Win Rate (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={winRate}
                      onChange={(e) => setWinRate(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                      Profit Factor
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={profitFactor}
                      onChange={(e) => setProfitFactor(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                      Số người Copy
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={subscribers}
                      onChange={(e) => setSubscribers(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                      Số tuần Live
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={weeksActive}
                      onChange={(e) => setWeeksActive(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* SECTION 3: BÀI VIẾT CHI TIẾT (TAB OVERVIEW) */}
          <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
                3. Nội dung Bài viết Chi tiết (Tab Overview)
              </h3>
              <button
                type="button"
                onClick={() => setDescription(TEMPLATE_DESCRIPTIONS[productType])}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-ocean-700 bg-ocean-50 hover:bg-ocean-100 border border-ocean-200 px-2.5 py-1 rounded-lg transition-colors"
              >
                <Sparkles className="w-3 h-3" />
                Điền bố cục mẫu chuẩn
              </button>
            </div>

            <textarea
              rows={7}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Nhập giới thiệu chi tiết, tính năng nổi bật (dùng ## cho tiêu đề mục và dấu - cho gạch đầu dòng)..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-ocean-600 leading-relaxed"
            />

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Link kiểm chứng Myfxbook / MQL5 (tùy chọn, https)
              </label>
              <input
                type="url"
                value={verifyUrl}
                onChange={(e) => setVerifyUrl(e.target.value)}
                placeholder="https://www.myfxbook.com/... hoặc https://www.mql5.com/..."
                className="w-full px-3.5 py-2 text-xs font-mono bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-ocean-600"
              />
            </div>
          </div>

          {/* SECTION 4: FILE CÀI ĐẶT */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <input
                ref={mainFileRef}
                type="file"
                accept=".ex4,.ex5"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setMainFile(f);
                    setMainFileName(f.name);
                  }
                }}
              />
              <button
                type="button"
                onClick={() => mainFileRef.current?.click()}
                className="w-full p-3.5 border-2 border-dashed border-slate-300 rounded-xl text-center hover:border-ocean-400 hover:bg-ocean-50/40 transition-all text-xs text-slate-500"
              >
                <Upload className="w-4 h-4 mx-auto mb-1 text-slate-400" />
                {mainFileName ? (
                  <span className="font-bold text-ocean-700">Sẽ upload R2: {mainFileName}</span>
                ) : editingItem?.fileKey ? (
                  <span className="font-mono text-[11px] text-emerald-700">
                    Đã có file: {editingItem.fileKey.split('/').pop()} (bấm để thay)
                  </span>
                ) : (
                  <span>Upload file bản chính lên R2 (.ex4 / .ex5, tối đa 25MB)</span>
                )}
              </button>
            </div>

            <div>
              <input
                ref={demoFileRef}
                type="file"
                accept=".ex4,.ex5"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setDemoFile(f);
                    setDemoFileName(f.name);
                  }
                }}
              />
              <button
                type="button"
                onClick={() => demoFileRef.current?.click()}
                className="w-full p-3.5 border-2 border-dashed border-slate-300 rounded-xl text-center hover:border-ocean-400 hover:bg-ocean-50/40 transition-all text-xs text-slate-500"
              >
                <Upload className="w-4 h-4 mx-auto mb-1 text-slate-400" />
                {demoFileName ? (
                  <span className="font-bold text-emerald-700">Sẽ upload Demo R2: {demoFileName}</span>
                ) : editingItem?.demoFileKey ? (
                  <span className="font-mono text-[11px] text-emerald-700">
                    Đã có Demo: {editingItem.demoFileKey.split('/').pop()} (bấm để thay)
                  </span>
                ) : (
                  <span>Upload file bản Demo lên R2 (không bắt buộc)</span>
                )}
              </button>
            </div>
          </div>

          {/* SUBMIT BAR */}
          <div className="flex items-center gap-3 pt-2 border-t border-slate-200">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={submitting}
              className={`flex-1 text-sm font-bold ${submitBtnClass}`}
            >
              <Save className="w-4 h-4" />
              {editingId ? 'Lưu cập nhật sản phẩm' : 'Xuất bản sản phẩm lên cửa hàng'}
            </Button>
            <Button type="button" variant="outline" size="lg" onClick={onCancel}>
              Hủy
            </Button>
          </div>
        </div>

        {/* RIGHT COLUMN: LIVE STOREFRONT CARD PREVIEW */}
        <div className="xl:col-span-4">
          <div className="sticky top-24 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-slate-600">
                <Eye className="w-4 h-4 text-ocean-600" />
                Xem trước trực tiếp trên Web
              </span>
              <span className="text-[11px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Live Preview
              </span>
            </div>

            <div className="pointer-events-none select-none">
              {isBot && <BotCard bot={previewBot} />}
              {isIndicator && <IndicatorCard indicator={previewIndicator} />}
              {isSignal && <SignalCard signal={previewSignal} />}
            </div>

            <p className="text-[11px] text-slate-400 text-center">
              Thẻ sản phẩm bên trên tự động cập nhật theo thời gian thực khi bạn gõ nội dung ở cột bên trái.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
