'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Platform, ProductType } from '@/types';
import { Button } from '@/components/ui/Button';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  botsApi,
  indicatorsApi,
  inquiriesApi,
  signalsApi,
} from '@/lib/api-client';
import { useAuthStore } from '@/store/useAuthStore';
import { useLanguage } from '@/components/LanguageProvider';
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
  AlertTriangle,
  ExternalLink,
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
  const { t } = useLanguage();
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
  const [downloadingDemo, setDownloadingDemo] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const submittingRef = useRef(false);
  const [submittedRequest, setSubmittedRequest] = useState<{
    fullName: string;
    phone: string;
    rentalPlan: string;
  } | null>(null);

  const supportTelegramUrl = process.env.NEXT_PUBLIC_SUPPORT_TELEGRAM_URL?.trim() || '';
  const supportZaloUrl = process.env.NEXT_PUBLIC_SUPPORT_ZALO_URL?.trim() || '';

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    if (!fullName.trim() || !phone.trim()) {
      onToast({ type: 'error', message: 'Vui lòng nhập Họ tên và Số điện thoại / Zalo!' });
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError(null);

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
      if (!res.data?.success) {
        throw new Error(res.data?.message || 'Không thể gửi yêu cầu lúc này.');
      }

      setSubmittedRequest({
        fullName: fullName.trim(),
        phone: phone.trim(),
        rentalPlan,
      });
      onToast({
        type: 'success',
        message: `Đã gửi yêu cầu liên hệ thuê ${productLabel}! Chuyên viên AllBotHub sẽ liên hệ sớm nhất.`,
      });
    } catch (err: any) {
      const serverMsg = err?.response?.data?.message;
      const errText =
        (Array.isArray(serverMsg) ? serverMsg.join(', ') : serverMsg) ||
        'Không thể gửi yêu cầu tới máy chủ. Nội dung bạn nhập vẫn được giữ nguyên, vui lòng thử lại hoặc liên hệ trực tiếp qua Telegram/Zalo.';
      setSubmitError(errText);
      onToast({ type: 'error', message: errText });
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleDownloadDemo = async () => {
    if (!demoFileKey?.trim() || downloadingDemo) return;
    setDownloadingDemo(true);
    try {
      const res = isSignal
        ? await signalsApi.getDemoDownloadUrl(productId)
        : isIndicator
          ? await indicatorsApi.getDemoDownloadUrl(productId)
          : await botsApi.getDemoDownloadUrl(productId);

      if (res.data.success && res.data.data?.downloadUrl) {
        window.open(res.data.data.downloadUrl, '_blank', 'noopener,noreferrer');
        onToast({
          type: 'success',
          message: 'Đã mở đường dẫn tải bản dùng thử Demo (hết hạn sau 60 giây).',
        });
      } else {
        throw new Error('Không thể tạo link tải Demo.');
      }
    } catch (err: any) {
      onToast({
        type: 'error',
        message:
          err?.response?.data?.message ||
          'Không thể tải bản dùng thử lúc này. Vui lòng thử lại sau.',
      });
    } finally {
      setDownloadingDemo(false);
    }
  };

  return (
    <div className="sticky top-20 space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-md space-y-4">
        {/* Card Header */}
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-0.5 flex items-center gap-1">
              <Headphones className="w-3.5 h-3.5 text-ocean-600" />
              {t.sidebar.eyebrow}
            </p>
            <h3 className="text-lg font-black text-slate-900">
              {t.sidebar.headingPrefix} {productLabel}
            </h3>
          </div>
          <span className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full ${badgeStyle}`}>
            {isSignal ? 'Live Signal' : isIndicator ? 'Indicator' : 'Bot EA'}
          </span>
        </div>

        {/* Selected Product Summary Strip */}
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase text-slate-400">{t.sidebar.productInterest}</p>
            <p className="font-bold text-slate-800 truncate">{title}</p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-[10px] text-slate-400">{t.sidebar.refPrice}</p>
            <p className="font-black text-slate-900">
              {basePrice === 0
                ? t.sidebar.free
                : `${formatCurrency(basePrice)}${isSignal ? t.sidebar.perMonth : ''}`}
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
              <h4 className="text-base font-black text-slate-900">{t.sidebar.successTitle}</h4>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                <strong>{submittedRequest.fullName}</strong> •{' '}
                <strong className="font-mono text-emerald-800">{submittedRequest.phone}</strong> •{' '}
                <strong>{submittedRequest.rentalPlan}</strong>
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
              {t.sidebar.sendAnother}
            </Button>
          </div>
        ) : (
          /* Contact Rental Request Form */
          <form onSubmit={handleSubmit} className="space-y-3">
            {submitError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800 space-y-2">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {supportTelegramUrl && (
                    <a
                      href={supportTelegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-600 text-white font-semibold hover:bg-sky-700"
                    >
                      Telegram <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {supportZaloUrl && (
                    <a
                      href={supportZaloUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700"
                    >
                      Zalo <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {!supportTelegramUrl && !supportZaloUrl && (
                    <Link
                      href="/community"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 text-white font-semibold hover:bg-slate-900"
                    >
                      Kênh hỗ trợ Telegram / Zalo <ExternalLink className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              </div>
            )}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                {t.sidebar.fullName}
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t.sidebar.fullNamePh}
                  className={`w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 ${focusRingStyle} transition-all`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  {t.sidebar.phoneZalo}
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
                  {t.sidebar.telegramOpt}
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
                {t.sidebar.emailLabel}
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
                  {t.sidebar.planLabel}
                </label>
                <select
                  value={rentalPlan}
                  onChange={(e) => setRentalPlan(e.target.value)}
                  className={`w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 ${focusRingStyle}`}
                >
                  {isSignal ? (
                    <>
                      <option value="Đăng ký Copy 1 Tháng">{t.sidebar.planCopy1m}</option>
                      <option value="Đăng ký Copy 3 Tháng">{t.sidebar.planCopy3m}</option>
                      <option value="Đăng ký Copy 1 Năm">{t.sidebar.planCopy1y}</option>
                      <option value="Gói VIP Copy Trọn đời">{t.sidebar.planCopyVip}</option>
                    </>
                  ) : (
                    <>
                      <option value="Thuê 1 Tháng">{t.sidebar.planRent1m}</option>
                      <option value="Thuê 3 Tháng">{t.sidebar.planRent3m}</option>
                      <option value="Thuê 1 Năm">{t.sidebar.planRent1y}</option>
                      <option value="Mua bản quyền vĩnh viễn">{t.sidebar.planBuyout}</option>
                      <option value="Cần tư vấn thêm">{t.sidebar.planConsult}</option>
                    </>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1 flex items-center gap-1">
                  <Wallet className="w-3 h-3 text-slate-400" />
                  {t.sidebar.capitalLabel}
                </label>
                <select
                  value={capitalRange}
                  onChange={(e) => setCapitalRange(e.target.value)}
                  className={`w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 ${focusRingStyle}`}
                >
                  <option value="Dưới $500">{t.sidebar.capUnder500}</option>
                  <option value="$500 - $2,000">$500 - $2,000</option>
                  <option value="$2,000 - $10,000">$2,000 - $10,000</option>
                  <option value="Trên $10,000 / Quỹ PropFirm">{t.sidebar.capOver10k}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1 flex items-center gap-1">
                <MessageSquare className="w-3 h-3 text-slate-400" />
                {t.sidebar.noteLabel}
              </label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={t.sidebar.notePh}
                className={`w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 ${focusRingStyle} resize-none`}
              />
            </div>

            <div className="space-y-2 pt-1">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={submitting}
                disabled={submitting}
                className={`w-full text-sm font-bold shadow-md ${ctaBtnStyle}`}
              >
                <Send className="w-4 h-4" />
                {t.sidebar.submitBtn}
              </Button>

              {Boolean(demoFileKey?.trim()) && (
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  isLoading={downloadingDemo}
                  disabled={downloadingDemo}
                  className="w-full text-xs font-semibold"
                  onClick={handleDownloadDemo}
                >
                  <Download className="w-4 h-4" />
                  {isSignal
                    ? `${t.sidebar.downloadCopier} (.${fileExt})`
                    : `${t.sidebar.downloadDemo} (.${fileExt})`}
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
              {t.sidebar.currentVersion}
            </span>
            <span className="font-mono font-bold text-slate-700">{version}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              {t.sidebar.lastUpdated}
            </span>
            <span className="font-medium text-slate-700">{formatDate(updatedAt || createdAt)}</span>
          </div>
        </div>

        {/* Trust signals */}
        <div className="pt-3 border-t border-slate-100 space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-500 flex-shrink-0" />
            <span>{t.sidebar.trust1}</span>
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
            <span>{t.sidebar.trust2}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
