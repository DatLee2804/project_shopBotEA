'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Bot,
  Indicator,
  Signal,
  ProductType,
  Review,
  ProductPost,
} from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  INDICATOR_CATEGORY_LABELS,
  SIGNAL_CATEGORY_LABELS,
  SIGNAL_RISK_LABELS,
} from '@/lib/fallback-data';
import { contentApi, reviewsApi } from '@/lib/api-client';
import { useAuthStore } from '@/store/useAuthStore';
import { useLanguage } from '@/components/LanguageProvider';
import {
  Star,
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  Activity,
  CheckCircle2,
  Send,
  ExternalLink,
  Info,
  Radio,
  Server,
  BookOpen,
  Sparkles,
  Lock,
  Trash2,
  Loader2,
} from 'lucide-react';

export type DetailTabKey = 'OVERVIEW' | 'REVIEWS' | 'GUIDES' | 'WHATS_NEW';

interface ProductDetailTabsProps {
  productType: ProductType;
  bot?: Bot;
  indicator?: Indicator;
  signal?: Signal;
  onToast: (msg: { type: 'success' | 'error'; message: string }) => void;
}

function renderSafeFormattedDescription(raw: string, productType: ProductType) {
  const blocks = (raw || '')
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
        const lines = block
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);
        const firstLine = lines[0] || '';
        const isHeading = firstLine.startsWith('##');
        const headingText = isHeading ? firstLine.replace(/^#+\s*/, '') : null;
        const bodyLines = isHeading ? lines.slice(1) : lines;

        const bulletLines = bodyLines.filter(
          (l) => l.startsWith('- ') || l.startsWith('• '),
        );
        const paragraphLines = bodyLines.filter(
          (l) => !l.startsWith('- ') && !l.startsWith('• '),
        );

        return (
          <div key={idx} className="space-y-2.5">
            {headingText && (
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 pb-1.5 border-b border-slate-100">
                {headingText}
              </h3>
            )}
            {paragraphLines.map((p, pIdx) => (
              <p key={pIdx} className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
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
  const { t, locale } = useLanguage();
  const isAdmin = user?.role === 'ADMIN';

  const product = productType === 'BOT_EA' ? bot : productType === 'INDICATOR' ? indicator : signal;
  const productId = product?.id || '';
  const verifyUrl = product?.verifyUrl?.trim() || null;

  const [activeTab, setActiveTab] = useState<DetailTabKey>('OVERVIEW');

  // Real Reviews State (D1)
  const [reviews, setReviews] = useState<Review[]>([]);
  const [averageRating, setAverageRating] = useState<number | null>(null);
  const [reviewCount, setReviewCount] = useState<number>(0);
  const [loadingReviews, setLoadingReviews] = useState<boolean>(true);
  const [canReview, setCanReview] = useState<boolean>(false);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);

  // Real Posts State (D2: Guides & What's new from PostgreSQL)
  const [guidePosts, setGuidePosts] = useState<ProductPost[]>([]);
  const [changelogPosts, setChangelogPosts] = useState<ProductPost[]>([]);
  const [loadingPosts, setLoadingPosts] = useState<boolean>(true);

  // Admin Post Form
  const [postTitle, setPostTitle] = useState('');
  const [postVersion, setPostVersion] = useState('');
  const [postContent, setPostContent] = useState('');
  const [savingPost, setSavingPost] = useState(false);

  const loadReviews = useCallback(async () => {
    if (!productId) return;
    setLoadingReviews(true);
    try {
      const res = await reviewsApi.getByProduct(productType, productId);
      if (res.data.success && res.data.data) {
        setReviews(res.data.data.reviews || []);
        setAverageRating(res.data.data.averageRating);
        setReviewCount(res.data.data.totalCount || 0);
      }
    } catch {
      setReviews([]);
      setAverageRating(null);
      setReviewCount(0);
    } finally {
      setLoadingReviews(false);
    }
  }, [productId, productType]);

  const loadReviewEligibility = useCallback(async () => {
    if (!productId || !isAuthenticated) {
      setCanReview(false);
      return;
    }
    try {
      const res = await reviewsApi.getMyEligibility(productType, productId);
      if (res.data.success && res.data.data) {
        setCanReview(res.data.data.canReview);
        if (res.data.data.myReview) {
          setReviewRating(res.data.data.myReview.rating);
          setReviewComment(res.data.data.myReview.comment);
        }
      }
    } catch {
      setCanReview(false);
    }
  }, [isAuthenticated, productId, productType]);

  const loadPosts = useCallback(async () => {
    if (!productId) return;
    setLoadingPosts(true);
    try {
      const res = await contentApi.getPosts(productType, productId);
      if (res.data.success && Array.isArray(res.data.data)) {
        setGuidePosts(res.data.data.filter((p) => p.postType === 'GUIDE'));
        setChangelogPosts(res.data.data.filter((p) => p.postType === 'WHATS_NEW'));
      }
    } catch {
      setGuidePosts([]);
      setChangelogPosts([]);
    } finally {
      setLoadingPosts(false);
    }
  }, [productId, productType]);

  useEffect(() => {
    loadReviews();
    loadPosts();
  }, [loadReviews, loadPosts]);

  useEffect(() => {
    loadReviewEligibility();
  }, [loadReviewEligibility]);

  if (!product) return null;

  const noReviewsLabel =
    locale === 'en' ? 'No reviews yet' : locale === 'zh' ? '暂无评价' : 'Chưa có đánh giá';
  const unverifiedMetricsLabel =
    locale === 'en'
      ? 'Metrics declared by provider, unverified by third-party tracking.'
      : locale === 'zh'
        ? '数据由提供方自行公布，尚未经第三方平台验证。'
        : 'Số liệu do nhà cung cấp công bố, chưa kiểm chứng qua nền tảng thứ ba.';
  const verifiedMetricsLabel =
    locale === 'en'
      ? 'Verified performance link'
      : locale === 'zh'
        ? '已验证实盘链接'
        : 'Đã gắn link kiểm chứng';
  const riskWarningText =
    locale === 'en'
      ? 'Past performance does not guarantee future results. Leveraged trading carries a high risk of capital loss.'
      : locale === 'zh'
        ? '过往表现不代表未来收益。杠杆交易存在本金亏损风险。'
        : 'Kết quả quá khứ không đảm bảo lợi nhuận tương lai. Giao dịch có đòn bẩy tiềm ẩn rủi ro mất vốn.';

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim() || reviewComment.trim().length < 5) {
      onToast({ type: 'error', message: 'Nội dung đánh giá cần tối thiểu 5 ký tự.' });
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await reviewsApi.upsert(productType, productId, {
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      if (res.data.success) {
        onToast({ type: 'success', message: 'Đã lưu đánh giá của bạn thành công!' });
        await loadReviews();
        await loadReviewEligibility();
      }
    } catch (err: any) {
      onToast({
        type: 'error',
        message: err?.response?.data?.message || 'Không thể gửi đánh giá lúc này.',
      });
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleCreatePost = async (e: React.FormEvent, postType: 'GUIDE' | 'WHATS_NEW') => {
    e.preventDefault();
    if (!postTitle.trim() || !postContent.trim()) {
      onToast({ type: 'error', message: 'Vui lòng nhập đầy đủ tiêu đề và nội dung.' });
      return;
    }
    setSavingPost(true);
    try {
      const res = await contentApi.createPost({
        productType,
        productId,
        postType,
        title: postTitle.trim(),
        content: postContent.trim(),
        version: postType === 'WHATS_NEW' ? postVersion.trim() || product.version : undefined,
      });
      if (res.data.success && res.data.data) {
        setPostTitle('');
        setPostVersion('');
        setPostContent('');
        await loadPosts();
        onToast({ type: 'success', message: 'Đã đăng bài lên cơ sở dữ liệu thành công!' });
      }
    } catch (err: any) {
      onToast({
        type: 'error',
        message: err?.response?.data?.message || 'Không thể đăng bài lúc này.',
      });
    } finally {
      setSavingPost(false);
    }
  };

  const handleDeletePost = async (id: string) => {
    if (!window.confirm('Xóa bài đăng này?')) return;
    try {
      await contentApi.deletePost(id);
      await loadPosts();
      onToast({ type: 'success', message: 'Đã xóa bài đăng.' });
    } catch (err: any) {
      onToast({
        type: 'error',
        message: err?.response?.data?.message || 'Không thể xóa bài đăng.',
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Product Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row gap-5 items-start">
          {product.thumbnailUrl && (
            <img
              src={product.thumbnailUrl}
              alt={product.title}
              className="w-full sm:w-44 h-40 sm:h-32 object-cover rounded-2xl border border-slate-200 flex-shrink-0"
            />
          )}
          <div className="flex-1 min-w-0 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge platform={product.platform} />
              <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                v{product.version}
              </span>
              {verifyUrl ? (
                <a
                  href={verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full hover:bg-emerald-100"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {verifiedMetricsLabel}
                  <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                  <Info className="w-3.5 h-3.5" />
                  Chưa kiểm chứng bên thứ ba
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {product.title}
            </h1>

            <p className="text-sm text-slate-600 leading-relaxed">{product.shortDesc}</p>

            {/* Real Rating Summary (no 5.00 default!) */}
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-600">
              {averageRating !== null && reviewCount > 0 ? (
                <div className="flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <strong className="text-slate-900 font-black">{averageRating.toFixed(1)}</strong>
                  <span>({reviewCount} đánh giá)</span>
                </div>
              ) : (
                <span className="text-slate-500 font-medium">{noReviewsLabel}</span>
              )}
              <span>•</span>
              <span className="font-bold text-slate-900">
                {Number(product.price) === 0
                  ? t.sidebar.free
                  : `${formatCurrency(product.price)}${productType === 'SIGNAL' ? t.sidebar.perMonth : ''}`}
              </span>
            </div>
          </div>
        </div>

        {/* Honest Metrics Bar */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          {productType === 'BOT_EA' && bot && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                <p className="text-slate-500 font-semibold">Win Rate</p>
                <p className="text-base font-black text-slate-900 mt-0.5">{bot.winRate}%</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                <p className="text-slate-500 font-semibold">Max Drawdown</p>
                <p className="text-base font-black text-slate-900 mt-0.5">{bot.maxDrawdown}%</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                <p className="text-slate-500 font-semibold">Profit Factor</p>
                <p className="text-base font-black text-slate-900 mt-0.5">{bot.profitFactor}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                <p className="text-slate-500 font-semibold">Vốn tối thiểu</p>
                <p className="text-base font-black text-slate-900 mt-0.5">
                  {formatCurrency(bot.minDeposit || 500)}
                </p>
              </div>
            </div>
          )}

          {productType === 'INDICATOR' && indicator && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                <p className="text-slate-500 font-semibold">Phân loại</p>
                <p className="text-sm font-black text-slate-900 mt-0.5">
                  {INDICATOR_CATEGORY_LABELS[indicator.category] || indicator.category}
                </p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                <p className="text-slate-500 font-semibold">Non-Repaint</p>
                <p className="text-sm font-black text-slate-900 mt-0.5">
                  {indicator.isNonRepaint ? 'Có' : 'Không'}
                </p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                <p className="text-slate-500 font-semibold">Cảnh báo</p>
                <p className="text-sm font-black text-slate-900 mt-0.5">
                  {indicator.hasAlert ? 'Popup / Push' : 'Không'}
                </p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                <p className="text-slate-500 font-semibold">Khung giờ</p>
                <p className="text-sm font-black text-slate-900 mt-0.5">{indicator.timeframes}</p>
              </div>
            </div>
          )}

          {productType === 'SIGNAL' && signal && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                <p className="text-slate-500 font-semibold">Tăng trưởng</p>
                <p className="text-base font-black text-emerald-700 mt-0.5">
                  +{signal.growthPercent}%
                </p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                <p className="text-slate-500 font-semibold">Max Drawdown</p>
                <p className="text-base font-black text-slate-900 mt-0.5">{signal.maxDrawdown}%</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                <p className="text-slate-500 font-semibold">Rủi ro</p>
                <p className="text-sm font-black text-slate-900 mt-0.5">
                  {SIGNAL_RISK_LABELS[signal.riskLevel] || signal.riskLevel}
                </p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                <p className="text-slate-500 font-semibold">Server / Phân loại</p>
                <p className="text-xs font-bold text-slate-900 mt-0.5 truncate">
                  {signal.brokerServer} • {SIGNAL_CATEGORY_LABELS[signal.category] || signal.category}
                </p>
              </div>
            </div>
          )}

          {/* Metric Provenance & Risk Warning */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2.5 text-slate-600">
            <span className="flex items-center gap-1.5">
              {verifyUrl ? (
                <>
                  <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>
                    Số liệu có link kiểm chứng:{' '}
                    <a
                      href={verifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-ocean-700 underline hover:text-ocean-900"
                    >
                      Xem tài khoản kiểm chứng
                    </a>
                  </span>
                </>
              ) : (
                <>
                  <Info className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <span>{unverifiedMetricsLabel}</span>
                </>
              )}
            </span>
          </div>

          <div className="flex items-start gap-2 text-xs bg-amber-50/80 border border-amber-200 rounded-xl px-3.5 py-2.5 text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <span>{riskWarningText}</span>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex border-b border-slate-200 overflow-x-auto">
          {(
            [
              {
                key: 'OVERVIEW',
                label: locale === 'en' ? 'Overview' : locale === 'zh' ? '产品概述' : 'Tổng quan',
                icon: Activity,
              },
              {
                key: 'REVIEWS',
                label: `${locale === 'en' ? 'Reviews' : locale === 'zh' ? '真实评价' : 'Đánh giá'} (${reviewCount})`,
                icon: Star,
              },
              {
                key: 'GUIDES',
                label: `${locale === 'en' ? 'Guides' : locale === 'zh' ? '使用指南' : 'Hướng dẫn'} (${guidePosts.length})`,
                icon: BookOpen,
              },
              {
                key: 'WHATS_NEW',
                label: `${locale === 'en' ? "What's New" : locale === 'zh' ? '更新日志' : 'Có gì mới'} (${changelogPosts.length})`,
                icon: Sparkles,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-5 py-3.5 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${
                  active
                    ? 'border-ocean-600 text-ocean-700 bg-ocean-50/40'
                    : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-5 sm:p-7">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'OVERVIEW' && (
            <div className="space-y-6">
              {renderSafeFormattedDescription(product.description || product.shortDesc, productType)}

              {productType === 'SIGNAL' && signal && (
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                  <span className="flex items-center gap-1.5">
                    <Server className="w-4 h-4 text-emerald-600" />
                    Broker Server: <strong className="text-slate-900">{signal.brokerServer}</strong>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Radio className="w-4 h-4 text-emerald-600" />
                    Vốn tối thiểu: <strong className="text-slate-900">{formatCurrency(signal.minDeposit)}</strong>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-emerald-600" />
                    Lợi nhuận TB tháng (tự công bố):{' '}
                    <strong className="text-slate-900">{signal.monthlyAvg}%</strong>
                  </span>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: REAL REVIEWS (D1) */}
          {activeTab === 'REVIEWS' && (
            <div className="space-y-6">
              {/* Review Eligibility / Form */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5">
                {!isAuthenticated ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-sm text-slate-700">
                      <Lock className="w-4 h-4 text-slate-500 flex-shrink-0" />
                      <span>Vui lòng đăng nhập để gửi đánh giá (chỉ áp dụng cho khách hàng có License).</span>
                    </div>
                    <Link href="/login">
                      <Button variant="primary" size="sm">
                        Đăng nhập
                      </Button>
                    </Link>
                  </div>
                ) : !canReview ? (
                  <div className="flex items-center gap-2.5 text-sm text-slate-600">
                    <Lock className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <span>
                      Chỉ khách hàng đã sở hữu License của sản phẩm này mới có thể viết đánh giá.
                    </span>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitReview} className="space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <h4 className="text-sm font-black text-slate-900">Đánh giá của bạn</h4>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewRating(star)}
                            className="p-1"
                            aria-label={`${star} sao`}
                          >
                            <Star
                              className={`w-5 h-5 ${
                                star <= reviewRating
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-slate-300'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      rows={3}
                      required
                      minLength={5}
                      maxLength={1000}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Chia sẻ trải nghiệm thực tế của bạn với sản phẩm này..."
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-ocean-600"
                    />
                    <Button type="submit" variant="primary" size="sm" isLoading={submittingReview}>
                      <Send className="w-3.5 h-3.5" />
                      Gửi đánh giá
                    </Button>
                  </form>
                )}
              </div>

              {/* Real Reviews List */}
              {loadingReviews ? (
                <div className="py-10 flex justify-center">
                  <Loader2 className="w-6 h-6 text-ocean-600 animate-spin" />
                </div>
              ) : reviews.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500">{noReviewsLabel}</div>
              ) : (
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-2xl border border-slate-200 p-4 space-y-2 bg-white"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-900">
                            {rev.user?.fullName || 'Khách hàng'}
                          </span>
                          <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                            Đã sở hữu License
                          </span>
                        </div>
                        <span className="text-xs text-slate-400">{formatDate(rev.createdAt)}</span>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= rev.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-sm text-slate-700 whitespace-pre-line">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: GUIDES (D2 - PostgreSQL) */}
          {activeTab === 'GUIDES' && (
            <div className="space-y-6">
              {isAdmin && (
                <form
                  onSubmit={(e) => handleCreatePost(e, 'GUIDE')}
                  className="rounded-2xl bg-ocean-50/60 border border-ocean-200 p-4 space-y-3"
                >
                  <h4 className="text-xs font-black uppercase text-ocean-900">
                    Admin: Đăng bài Hướng dẫn mới (lưu trên Database)
                  </h4>
                  <input
                    type="text"
                    required
                    value={postTitle}
                    onChange={(e) => setPostTitle(e.target.value)}
                    placeholder="Tiêu đề hướng dẫn..."
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                  />
                  <textarea
                    rows={4}
                    required
                    value={postContent}
                    onChange={(e) => setPostContent(e.target.value)}
                    placeholder="Nội dung hướng dẫn chi tiết..."
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                  />
                  <Button type="submit" variant="primary" size="sm" isLoading={savingPost}>
                    <Send className="w-3.5 h-3.5" />
                    Đăng hướng dẫn
                  </Button>
                </form>
              )}

              {loadingPosts ? (
                <div className="py-10 flex justify-center">
                  <Loader2 className="w-6 h-6 text-ocean-600 animate-spin" />
                </div>
              ) : guidePosts.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  Chưa có bài hướng dẫn nào cho sản phẩm này.
                </div>
              ) : (
                <div className="space-y-4">
                  {guidePosts.map((post) => (
                    <article
                      key={post.id}
                      className="rounded-2xl border border-slate-200 p-5 space-y-2 bg-white"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-base font-black text-slate-900">{post.title}</h4>
                          <p className="text-xs text-slate-400 mt-0.5">
                            AllBotHub Team • {formatDate(post.createdAt)}
                          </p>
                        </div>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => handleDeletePost(post.id)}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                            title="Xóa bài"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                        {post.content}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: WHAT'S NEW (D2 - PostgreSQL) */}
          {activeTab === 'WHATS_NEW' && (
            <div className="space-y-6">
              {isAdmin && (
                <form
                  onSubmit={(e) => handleCreatePost(e, 'WHATS_NEW')}
                  className="rounded-2xl bg-indigo-50/60 border border-indigo-200 p-4 space-y-3"
                >
                  <h4 className="text-xs font-black uppercase text-indigo-900">
                    Admin: Đăng bản cập nhật mới (What&apos;s New)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      required
                      value={postTitle}
                      onChange={(e) => setPostTitle(e.target.value)}
                      placeholder="Tiêu đề bản cập nhật..."
                      className="sm:col-span-2 px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                    />
                    <input
                      type="text"
                      value={postVersion}
                      onChange={(e) => setPostVersion(e.target.value)}
                      placeholder={`Phiên bản (VD: ${product.version})`}
                      className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                    />
                  </div>
                  <textarea
                    rows={4}
                    required
                    value={postContent}
                    onChange={(e) => setPostContent(e.target.value)}
                    placeholder="Chi tiết thay đổi của phiên bản..."
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                  />
                  <Button type="submit" variant="primary" size="sm" isLoading={savingPost}>
                    <Send className="w-3.5 h-3.5" />
                    Đăng cập nhật
                  </Button>
                </form>
              )}

              {loadingPosts ? (
                <div className="py-10 flex justify-center">
                  <Loader2 className="w-6 h-6 text-ocean-600 animate-spin" />
                </div>
              ) : changelogPosts.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  Chưa có nhật ký cập nhật nào được đăng.
                </div>
              ) : (
                <div className="space-y-4">
                  {changelogPosts.map((post) => (
                    <article
                      key={post.id}
                      className="rounded-2xl border border-slate-200 p-5 space-y-2 bg-white"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          {post.version && (
                            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                              v{post.version}
                            </span>
                          )}
                          <h4 className="text-base font-black text-slate-900">{post.title}</h4>
                        </div>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => handleDeletePost(post.id)}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                            title="Xóa bài"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-slate-400">{formatDate(post.createdAt)}</p>
                      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                        {post.content}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
