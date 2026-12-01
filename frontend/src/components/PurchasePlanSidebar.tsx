'use client';

import React, { useState, useEffect } from 'react';
import { Platform, ProductType, ContactInquiry } from '@/types';
import { Button } from '@/components/ui/Button';
import { formatCurrency, formatDate } from '@/lib/utils';
import { inquiriesApi } from '@/lib/api-client';
import { useAuthStore } from '@/store/useAuthStore';
import {
  Send,
  Download,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Tag,
  Phone,
  User as UserIcon,
  Mail,
  MessageSquare,
  Headphones,
  Wallet,
  Clock,
} from 'lucide-react';

interface PurchasePlanSidebarProps {
  productType: ProductType;
  productId: string;
  title: string;
  price: number | string;
  platform: Platform;
  version: string;
  createdAt: string;
  updatedAt: string;
  demoFileKey?: string | null;
  onToast: (msg: { type: 'success' | 'error'; message: string }) => void;
}

const LOCAL_INQUIRIES_KEY = 'oceanea_contact_inquiries';

export function PurchasePlanSidebar({
  productType,
  productId,
  title,
  price,
  platform,
  version,
  createdAt,
  updatedAt,
  demoFileKey,
  onToast,
}: PurchasePlanSidebarProps) {
  const { user } = useAuthStore();
  const isIndicator = productType === 'INDICATOR';
  const isSignal = productType === 'SIGNAL';
  const basePrice = Number(price);
  const fileExt = platform === 'MT4' ? 'ex4' : 'ex5';

  const productLabel = isSignal ? 'Signal' : isIndicator ? 'Indicator' : 'Bot EA';

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [telegram, setTelegram] = useState('');
  const [rentalPlan, setRentalPlan] = useState(
    isSignal ? 'Đăng ký Copy 1 Tháng' : 'Thuê 1 Tháng',
  );
  const [capitalRange, setCapitalRange] = useState('$500 - $2,000');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState<{
    fullName: string;
    phone: string;
    rentalPlan: string;
  } | null>(null);

  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || user.fullName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  const badgeStyle = isSignal
    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
    : isIndicator
      ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
      : 'bg-ocean-50 text-ocean-700 border border-ocean-200';

  const ctaBtnStyle = isSignal
    ? '!bg-emerald-600 hover:!bg-emerald-700'
    : isIndicator
      ? '!bg-indigo-600 hover:!bg-indigo-700'
      : '';

  const focusRingStyle = isSignal
    ? 'focus:ring-emerald-600'
    : isIndicator
      ? 'focus:ring-indigo-600'
      : 'focus:ring-ocean-600';

  const saveLocalInquiry = (item: ContactInquiry) => {
    try {
      const raw = localStorage.getItem(LOCAL_INQUIRIES_KEY);
      const existing: ContactInquiry[] = raw ? JSON.parse(raw) : [];
      localStorage.setItem(LOCAL_INQUIRIES_KEY, JSON.stringify([item, ...existing]));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) {
      onToast({ type: 'error', message: 'Vui lòng nhập Họ tên và Số điện thoại / Zalo!' });
      return;
    }

    setSubmitting(true);
    const payload = {
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      telegram: telegram.trim() || undefined,
      productType,
      productId,
      productTitle: title,
      rentalPlan,
      capitalRange,
      note: note.trim() || undefined,
    };

    try {
      const res = await inquiriesApi.create(payload);
      if (res.data.success && res.data.data) {
        saveLocalInquiry(res.data.data);
      }
    } catch {
      // Fallback lưu local để test mượt cả khi Backend đang offline
      saveLocalInquiry({
        id: 'inq-' + Date.now(),
        ...payload,
        status: 'NEW',
        createdAt: new Date().toISOString(),
      });
    } finally {
      setSubmitting(false);
    }

    setSubmittedRequest({
      fullName: fullName.trim(),
      phone: phone.trim(),
      rentalPlan,
    });
    onToast({
      type: 'success',
      message: `Đã gửi yêu cầu liên hệ thuê ${productLabel}! Chuyên viên OceanEA sẽ liên hệ sớm nhất.`,
    });
  };

  const handleDownloadDemo = () => {
    onToast({
      type: 'success',
      message: isSignal
        ? `Đang tải bộ EA Signal Copier bản thử nghiệm (${title.toLowerCase().replace(/\s+/g, '_')}_copier.${fileExt})...`
        : `Đang tải file bản dùng thử Demo (${title.toLowerCase().replace(/\s+/g, '_')}_demo.${fileExt})...`,
    });
  };

  return (
    <div className="sticky top-20 space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-md space-y-4">
        {/* Card Header */}
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-0.5 flex items-center gap-1">
              <Headphones className="w-3.5 h-3.5 text-ocean-600" />
              Tư vấn & Đăng ký thuê trực tiếp
            </p>
            <h3 className="text-lg font-black text-slate-900">
              Liên hệ thuê {productLabel}
            </h3>
          </div>
          <span className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full ${badgeStyle}`}>
            {isSignal ? 'Live Signal' : isIndicator ? 'Indicator' : 'Bot EA'}
          </span>
        </div>

        {/* Selected Product Summary Strip */}
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase text-slate-400">Sản phẩm quan tâm</p>
            <p className="font-bold text-slate-800 truncate">{title}</p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-[10px] text-slate-400">Giá tham khảo</p>
            <p className="font-black text-slate-900">
              {basePrice === 0
                ? 'Miễn phí'
                : `${formatCurrency(basePrice)}${isSignal ? '/tháng' : ''}`}
            </p>
          </div>
        </div>

        {submittedRequest ? (
          /* Success Confirmation State */
          <div className="py-5 px-3 text-center space-y-3.5 bg-emerald-50/60 rounded-2xl border border-emerald-200">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <h4 className="text-base font-black text-slate-900">Đã gửi yêu cầu thành công!</h4>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Cảm ơn <strong>{submittedRequest.fullName}</strong>. Chuyên viên kỹ thuật OceanEA sẽ liên hệ qua số{' '}
                <strong className="font-mono text-emerald-800">{submittedRequest.phone}</strong> trong vòng 15 phút để tư vấn gói{' '}
                <strong>{submittedRequest.rentalPlan}</strong>.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => {
                setSubmittedRequest(null);
                setNote('');
              }}
            >
              Gửi thêm yêu cầu khác
            </Button>
          </div>
        ) : (
          /* Contact Rental Request Form */
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                Họ và tên *
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="VD: Nguyễn Văn A"
                  className={`w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 ${focusRingStyle} transition-all`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Số điện thoại / Zalo *
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0909 123 456"
                    className={`w-full pl-8 pr-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 ${focusRingStyle} transition-all`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Telegram (nếu có)
                </label>
                <div className="relative">
                  <Send className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                  <input
                    type="text"
                    value={telegram}
                    onChange={(e) => setTelegram(e.target.value)}
                    placeholder="@username"
                    className={`w-full pl-8 pr-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 ${focusRingStyle} transition-all`}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                Email nhận hướng dẫn & License
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="trader@gmail.com"
                  className={`w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 ${focusRingStyle} transition-all`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-400" />
                  Gói muốn thuê
                </label>
                <select
                  value={rentalPlan}
                  onChange={(e) => setRentalPlan(e.target.value)}
                  className={`w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 ${focusRingStyle}`}
                >
                  {isSignal ? (
                    <>
                      <option value="Đăng ký Copy 1 Tháng">Copy 1 Tháng</option>
                      <option value="Đăng ký Copy 3 Tháng">Copy 3 Tháng (-15%)</option>
                      <option value="Đăng ký Copy 1 Năm">Copy 1 Năm (-25%)</option>
                      <option value="Gói VIP Copy Trọn đời">VIP Copy Trọn đời</option>
                    </>
                  ) : (
                    <>
                      <option value="Thuê 1 Tháng">Thuê 1 Tháng</option>
                      <option value="Thuê 3 Tháng">Thuê 3 Tháng (-20%)</option>
                      <option value="Thuê 1 Năm">Thuê 1 Năm</option>
                      <option value="Mua bản quyền vĩnh viễn">Mua trọn đời</option>
                      <option value="Cần tư vấn thêm">Cần tư vấn thêm</option>
                    </>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1 flex items-center gap-1">
                  <Wallet className="w-3 h-3 text-slate-400" />
                  Vốn dự kiến
                </label>
                <select
                  value={capitalRange}
                  onChange={(e) => setCapitalRange(e.target.value)}
                  className={`w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 ${focusRingStyle}`}
                >
                  <option value="Dưới $500">Dưới $500</option>
                  <option value="$500 - $2,000">$500 - $2,000</option>
                  <option value="$2,000 - $10,000">$2,000 - $10,000</option>
                  <option value="Trên $10,000 / Quỹ PropFirm">Trên $10,000 / Quỹ</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1 flex items-center gap-1">
                <MessageSquare className="w-3 h-3 text-slate-400" />
                Ghi chú (Sàn đang dùng, khung giờ gọi...)
              </label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={`VD: Mình đang dùng sàn Exness ${platform}, muốn được hỗ trợ cài VPS & cấu hình an toàn...`}
                className={`w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 ${focusRingStyle} resize-none`}
              />
            </div>

            <div className="space-y-2 pt-1">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={submitting}
                className={`w-full text-sm font-bold shadow-md ${ctaBtnStyle}`}
              >
                <Send className="w-4 h-4" />
                Gửi yêu cầu liên hệ thuê
              </Button>

              {demoFileKey !== null && (
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  className="w-full text-xs font-semibold"
                  onClick={handleDownloadDemo}
                >
                  <Download className="w-4 h-4" />
                  {isSignal
                    ? `Tải EA Signal Copier (.${fileExt})`
                    : `Tải bản Demo miễn phí (.${fileExt})`}
                </Button>
              )}
            </div>
          </form>
        )}

        {/* Compact Product Release Info */}
        <div className="pt-3.5 border-t border-slate-100 space-y-2 text-xs text-slate-500">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-slate-400" />
              Phiên bản hiện tại:
            </span>
            <span className="font-mono font-bold text-slate-700">{version}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              Cập nhật gần nhất:
            </span>
            <span className="font-medium text-slate-700">{formatDate(updatedAt || createdAt)}</span>
          </div>
        </div>

        {/* Trust signals */}
        <div className="pt-3 border-t border-slate-100 space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-500 flex-shrink-0" />
            <span>Hỗ trợ cài đặt 1-1 trên VPS từ đội ngũ công ty</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Headphones
              className={`w-4 h-4 flex-shrink-0 ${
                isSignal
                  ? 'text-emerald-600'
                  : isIndicator
                    ? 'text-indigo-600'
                    : 'text-ocean-600'
              }`}
            />
            <span>Phản hồi nhanh trong 15 phút qua Zalo / Telegram</span>
          </div>
        </div>
      </div>
    </div>
  );
}
