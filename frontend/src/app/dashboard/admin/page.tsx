'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bot,
  Indicator,
  Signal,
  User,
  ContactInquiry,
  InquiryStatus,
} from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Toast } from '@/components/ui/Toast';
import {
  ProductFormBuilder,
  ProductFormSubmitPayload,
} from '@/components/admin/ProductFormBuilder';
import {
  AdminOrdersPanel,
  ManualOrderPlan,
  ManualOrderPrefill,
} from '@/components/admin/AdminOrdersPanel';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  INDICATOR_CATEGORY_LABELS,
  SIGNAL_CATEGORY_LABELS,
  SIGNAL_RISK_LABELS,
} from '@/lib/fallback-data';
import {
  botsApi,
  indicatorsApi,
  signalsApi,
  inquiriesApi,
  usersApi,
  contentApi,
} from '@/lib/api-client';
import { CommunityLinkItem, CommunityPlatform } from '@/types';
import { useAuthStore } from '@/store/useAuthStore';
import {
  LayoutDashboard,
  Bot as BotIcon,
  Activity,
  Radio,
  MessageSquare,
  Users,
  UserCog,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  Phone,
  Server,
  BellRing,
  ExternalLink,
  ShieldCheck,
  Compass,
  LogOut,
  CheckCircle2,
  Clock,
  Mail,
  Send,
  Wallet,
  Save,
  Receipt,
  AlertTriangle,
} from 'lucide-react';

type AdminSection =
  | 'OVERVIEW'
  | 'BOTS'
  | 'INDICATORS'
  | 'SIGNALS'
  | 'INQUIRIES'
  | 'ORDERS'
  | 'CUSTOMERS'
  | 'ADMIN_PROFILE';

function inferPlanFromRentalLabel(label?: string): ManualOrderPlan {
  const normalized = (label || '').toLowerCase();
  if (normalized.includes('3 tháng') || normalized.includes('3 month')) return 'MONTHLY_3';
  if (normalized.includes('1 năm') || normalized.includes('1 year')) return 'YEARLY_1';
  if (
    normalized.includes('vĩnh viễn') ||
    normalized.includes('trọn đời') ||
    normalized.includes('lifetime')
  ) {
    return 'LIFETIME';
  }
  return 'MONTHLY_1';
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, updateUser, logout } = useAuthStore();

  const [activeSection, setActiveSection] = useState<AdminSection>('OVERVIEW');
  const [orderPrefill, setOrderPrefill] = useState<ManualOrderPrefill | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null,
  );

  // Core Data States (chỉ dùng dữ liệu thật từ server)
  const [bots, setBots] = useState<Bot[]>([]);
  const [indicators, setIndicators] = useState<Indicator[]>([]);
  const [signals, setSignals] = useState<Signal[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [usersList, setUsersList] = useState<User[]>([]);

  // Form Builder States (inline right inside Bot Trading / Indicator / Signal sections)
  const [showBotForm, setShowBotForm] = useState(false);
  const [editingBot, setEditingBot] = useState<Bot | null>(null);

  const [showIndicatorForm, setShowIndicatorForm] = useState(false);
  const [editingIndicator, setEditingIndicator] = useState<Indicator | null>(null);

  const [showSignalForm, setShowSignalForm] = useState(false);
  const [editingSignal, setEditingSignal] = useState<Signal | null>(null);

  // Search & Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [inquiryFilter, setInquiryFilter] = useState<'ALL' | InquiryStatus>('ALL');

  // Admin Profile Settings State
  const [adminFullName, setAdminFullName] = useState(user?.fullName || 'AllBotHub Admin');
  const [adminHotline, setAdminHotline] = useState('');
  const [adminTelegram, setAdminTelegram] = useState('');
  const [adminCompanyNote, setAdminCompanyNote] = useState(
    'Phòng Kỹ thuật & Tư vấn sản phẩm chính hãng AllBotHub Official Store',
  );
  const [savingProfile, setSavingProfile] = useState(false);

  // Community Bio Links Management State (lưu trên PostgreSQL)
  const [communityLinks, setCommunityLinks] = useState<CommunityLinkItem[]>([]);
  const [newLinkPlatform, setNewLinkPlatform] = useState<CommunityPlatform>('TELEGRAM');
  const [newLinkTitle, setNewLinkTitle] = useState('');
  const [newLinkSubtitle, setNewLinkSubtitle] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [newLinkBadge, setNewLinkBadge] = useState('');

  useEffect(() => {
    contentApi
      .getAllCommunityLinksAdmin()
      .then((res) => {
        if (res.data.success && Array.isArray(res.data.data)) {
          setCommunityLinks(res.data.data);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user?.fullName) {
      setAdminFullName(user.fullName);
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    async function loadAdminData() {
      setLoadError(null);
      const results = await Promise.allSettled([
        botsApi.getBots({ limit: 100 }),
        indicatorsApi.getIndicators({ limit: 100 }),
        signalsApi.getSignals({ limit: 100 }),
        inquiriesApi.getAll(),
        usersApi.getAll(),
      ]);

      if (!active) return;

      const failedLabels: string[] = [];

      if (results[0].status === 'fulfilled' && results[0].value.data.success) {
        setBots(results[0].value.data.data || []);
      } else {
        failedLabels.push('Bot EA');
      }

      if (results[1].status === 'fulfilled' && results[1].value.data.success) {
        setIndicators(results[1].value.data.data || []);
      } else {
        failedLabels.push('Indicator');
      }

      if (results[2].status === 'fulfilled' && results[2].value.data.success) {
        setSignals(results[2].value.data.data || []);
      } else {
        failedLabels.push('Signal');
      }

      if (results[3].status === 'fulfilled' && results[3].value.data.success) {
        setInquiries(results[3].value.data.data || []);
      } else {
        failedLabels.push('Liên hệ');
      }

      if (results[4].status === 'fulfilled' && results[4].value.data.success) {
        setUsersList(results[4].value.data.data || []);
      } else {
        failedLabels.push('Khách hàng');
      }

      if (failedLabels.length > 0) {
        setLoadError(`Không thể tải dữ liệu thật từ máy chủ cho: ${failedLabels.join(', ')}.`);
      }
    }

    loadAdminData();
    return () => {
      active = false;
    };
  }, []);

  // Upload trực tiếp lên Cloudflare R2 bằng presigned PUT URL rồi xác nhận lại với backend
  const uploadProductFileToR2 = async (
    productType: 'BOT_EA' | 'INDICATOR' | 'SIGNAL',
    productId: string,
    kind: 'main' | 'demo',
    file: File,
  ) => {
    const api =
      productType === 'BOT_EA'
        ? botsApi
        : productType === 'INDICATOR'
          ? indicatorsApi
          : signalsApi;

    const presignRes = await api.requestUploadUrl(productId, {
      fileName: file.name,
      fileSize: file.size,
      kind,
    });
    if (!presignRes.data.success || !presignRes.data.data?.uploadUrl) {
      throw new Error('Không thể tạo link upload Cloudflare R2.');
    }

    const { uploadUrl, fileKey } = presignRes.data.data;
    const putRes = await fetch(uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/octet-stream' },
      body: file,
    });
    if (!putRes.ok) {
      throw new Error(`Upload file lên R2 thất bại (HTTP ${putRes.status}).`);
    }

    const confirmRes = await api.confirmUpload(productId, { fileKey, kind });
    if (!confirmRes.data.success || !confirmRes.data.data) {
      throw new Error('Xác nhận file sau khi upload R2 thất bại.');
    }
    return confirmRes.data.data;
  };

  // Unified Create / Update Handler for ProductFormBuilder (chỉ cập nhật UI khi server thành công)
  const handleProductFormSubmit = async ({
    productType,
    editingId,
    data,
    mainFile,
    demoFile,
  }: ProductFormSubmitPayload) => {
    try {
      if (productType === 'BOT_EA') {
        let saved: Bot;
        if (editingId) {
          const res = await botsApi.updateBot(editingId, data);
          if (!res.data.success || !res.data.data) throw new Error('Cập nhật Bot thất bại');
          saved = res.data.data;
        } else {
          const res = await botsApi.createBot(data);
          if (!res.data.success || !res.data.data) throw new Error('Tạo Bot thất bại');
          saved = res.data.data;
        }
        if (mainFile) {
          saved = (await uploadProductFileToR2('BOT_EA', saved.id, 'main', mainFile)) as Bot;
        }
        if (demoFile) {
          saved = (await uploadProductFileToR2('BOT_EA', saved.id, 'demo', demoFile)) as Bot;
        }
        setBots((prev) =>
          editingId ? prev.map((b) => (b.id === editingId ? saved : b)) : [saved, ...prev],
        );
        setToastMsg({
          type: 'success',
          message: editingId
            ? `Đã cập nhật Bot Trading "${saved.title}"!`
            : `Đã đăng Bot Trading "${saved.title}" thành công!`,
        });
        setShowBotForm(false);
        setEditingBot(null);
      } else if (productType === 'INDICATOR') {
        let saved: Indicator;
        if (editingId) {
          const res = await indicatorsApi.updateIndicator(editingId, data);
          if (!res.data.success || !res.data.data) throw new Error('Cập nhật Indicator thất bại');
          saved = res.data.data;
        } else {
          const res = await indicatorsApi.createIndicator(data);
          if (!res.data.success || !res.data.data) throw new Error('Tạo Indicator thất bại');
          saved = res.data.data;
        }
        if (mainFile) {
          saved = (await uploadProductFileToR2('INDICATOR', saved.id, 'main', mainFile)) as Indicator;
        }
        if (demoFile) {
          saved = (await uploadProductFileToR2('INDICATOR', saved.id, 'demo', demoFile)) as Indicator;
        }
        setIndicators((prev) =>
          editingId ? prev.map((i) => (i.id === editingId ? saved : i)) : [saved, ...prev],
        );
        setToastMsg({
          type: 'success',
          message: editingId
            ? `Đã cập nhật Indicator "${saved.title}"!`
            : `Đã đăng Indicator "${saved.title}" thành công!`,
        });
        setShowIndicatorForm(false);
        setEditingIndicator(null);
      } else if (productType === 'SIGNAL') {
        let saved: Signal;
        if (editingId) {
          const res = await signalsApi.updateSignal(editingId, data);
          if (!res.data.success || !res.data.data) throw new Error('Cập nhật Signal thất bại');
          saved = res.data.data;
        } else {
          const res = await signalsApi.createSignal(data);
          if (!res.data.success || !res.data.data) throw new Error('Tạo Signal thất bại');
          saved = res.data.data;
        }
        if (mainFile) {
          saved = (await uploadProductFileToR2('SIGNAL', saved.id, 'main', mainFile)) as Signal;
        }
        if (demoFile) {
          saved = (await uploadProductFileToR2('SIGNAL', saved.id, 'demo', demoFile)) as Signal;
        }
        setSignals((prev) =>
          editingId ? prev.map((s) => (s.id === editingId ? saved : s)) : [saved, ...prev],
        );
        setToastMsg({
          type: 'success',
          message: editingId
            ? `Đã cập nhật Signal "${saved.title}"!`
            : `Đã đăng kênh Signal "${saved.title}" thành công!`,
        });
        setShowSignalForm(false);
        setEditingSignal(null);
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Lưu sản phẩm thất bại.';
      setToastMsg({ type: 'error', message: Array.isArray(msg) ? msg.join(', ') : msg });
    }
  };

  // Delete Handlers (chỉ cập nhật UI khi server thành công)
  const handleDeleteBot = async (bot: Bot) => {
    if (!window.confirm(`Xóa Bot Trading "${bot.title}"?`)) return;
    try {
      const res = await botsApi.deleteBot(bot.id);
      if (!res.data.success) throw new Error('Xóa Bot thất bại');
      setBots((prev) => prev.filter((b) => b.id !== bot.id));
      setToastMsg({ type: 'success', message: `Đã xóa Bot "${bot.title}"!` });
    } catch (err: any) {
      setToastMsg({
        type: 'error',
        message: err?.response?.data?.message || 'Không thể xóa Bot. Vui lòng thử lại.',
      });
    }
  };

  const handleDeleteIndicator = async (ind: Indicator) => {
    if (!window.confirm(`Xóa Indicator "${ind.title}"?`)) return;
    try {
      const res = await indicatorsApi.deleteIndicator(ind.id);
      if (!res.data.success) throw new Error('Xóa Indicator thất bại');
      setIndicators((prev) => prev.filter((i) => i.id !== ind.id));
      setToastMsg({ type: 'success', message: `Đã xóa Indicator "${ind.title}"!` });
    } catch (err: any) {
      setToastMsg({
        type: 'error',
        message: err?.response?.data?.message || 'Không thể xóa Indicator. Vui lòng thử lại.',
      });
    }
  };

  const handleDeleteSignal = async (sig: Signal) => {
    if (!window.confirm(`Xóa kênh Signal "${sig.title}"?`)) return;
    try {
      const res = await signalsApi.deleteSignal(sig.id);
      if (!res.data.success) throw new Error('Xóa Signal thất bại');
      setSignals((prev) => prev.filter((s) => s.id !== sig.id));
      setToastMsg({ type: 'success', message: `Đã xóa Signal "${sig.title}"!` });
    } catch (err: any) {
      setToastMsg({
        type: 'error',
        message: err?.response?.data?.message || 'Không thể xóa Signal. Vui lòng thử lại.',
      });
    }
  };

  const handleUpdateInquiryStatus = async (id: string, status: InquiryStatus) => {
    try {
      const res = await inquiriesApi.updateStatus(id, status);
      if (!res.data.success) throw new Error('Cập nhật trạng thái thất bại');
      setInquiries((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
      setToastMsg({ type: 'success', message: 'Đã cập nhật trạng thái liên hệ!' });
    } catch (err: any) {
      setToastMsg({
        type: 'error',
        message: err?.response?.data?.message || 'Không thể cập nhật trạng thái liên hệ.',
      });
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    if (!window.confirm('Xóa yêu cầu liên hệ này?')) return;
    try {
      const res = await inquiriesApi.delete(id);
      if (!res.data.success) throw new Error('Xóa yêu cầu thất bại');
      setInquiries((prev) => prev.filter((item) => item.id !== id));
      setToastMsg({ type: 'success', message: 'Đã xóa yêu cầu liên hệ!' });
    } catch (err: any) {
      setToastMsg({
        type: 'error',
        message: err?.response?.data?.message || 'Không thể xóa yêu cầu liên hệ.',
      });
    }
  };

  const handleDeleteCustomer = async (customer: User) => {
    if (customer.role === 'ADMIN') {
      setToastMsg({ type: 'error', message: 'Không thể xóa tài khoản Quản trị viên Admin!' });
      return;
    }
    if (!window.confirm(`Xóa tài khoản khách hàng "${customer.fullName}" (${customer.email})?`)) {
      return;
    }
    try {
      const res = await usersApi.delete(customer.id);
      if (!res.data.success) throw new Error('Xóa tài khoản thất bại');
      setUsersList((prev) => prev.filter((u) => u.id !== customer.id));
      setToastMsg({ type: 'success', message: `Đã xóa tài khoản ${customer.email}!` });
    } catch (err: any) {
      setToastMsg({
        type: 'error',
        message: err?.response?.data?.message || 'Không thể xóa tài khoản khách hàng.',
      });
    }
  };

  const handleSaveAdminProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await usersApi.updateProfile({ fullName: adminFullName.trim() });
      if (!res.data.success || !res.data.data) {
        throw new Error('Cập nhật hồ sơ thất bại');
      }
      if (user) {
        updateUser({ fullName: res.data.data.fullName });
      }
      setToastMsg({ type: 'success', message: 'Đã lưu cập nhật thông tin Admin thành công!' });
    } catch (err: any) {
      setToastMsg({
        type: 'error',
        message: err?.response?.data?.message || 'Không thể lưu thông tin Admin.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCreateOrderFromInquiry = (inq: ContactInquiry) => {
    setOrderPrefill({
      email: inq.email || '',
      productType: inq.productType,
      productId: inq.productId || undefined,
      plan: inferPlanFromRentalLabel(inq.rentalPlan),
    });
    setActiveSection('ORDERS');
  };

  const newInquiriesCount = inquiries.filter((i) => i.status === 'NEW').length;
  const customersOnly = usersList.filter((u) => u.role !== 'ADMIN');

  const navItems: Array<{
    key: AdminSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    color: string;
  }> = [
    { key: 'OVERVIEW', label: 'Overview', icon: LayoutDashboard, color: 'text-ocean-600' },
    { key: 'BOTS', label: 'Bot Trading', icon: BotIcon, badge: bots.length, color: 'text-ocean-600' },
    {
      key: 'INDICATORS',
      label: 'Indicator',
      icon: Activity,
      badge: indicators.length,
      color: 'text-indigo-600',
    },
    {
      key: 'SIGNALS',
      label: 'Signal',
      icon: Radio,
      badge: signals.length,
      color: 'text-emerald-600',
    },
    {
      key: 'INQUIRIES',
      label: 'Khách hàng liên hệ',
      icon: MessageSquare,
      badge: newInquiriesCount > 0 ? newInquiriesCount : inquiries.length,
      color: 'text-amber-600',
    },
    {
      key: 'ORDERS',
      label: 'Đơn hàng & License',
      icon: Receipt,
      color: 'text-emerald-600',
    },
    {
      key: 'CUSTOMERS',
      label: 'Thông tin khách hàng',
      icon: Users,
      badge: customersOnly.length,
      color: 'text-sky-600',
    },
    { key: 'ADMIN_PROFILE', label: 'Thông tin Admin', icon: UserCog, color: 'text-slate-700' },
  ];

  const q = searchTerm.trim().toLowerCase();
  const filteredBots = bots.filter(
    (b) => !q || b.title.toLowerCase().includes(q) || b.shortDesc.toLowerCase().includes(q),
  );
  const filteredIndicators = indicators.filter(
    (i) => !q || i.title.toLowerCase().includes(q) || i.shortDesc.toLowerCase().includes(q),
  );
  const filteredSignals = signals.filter(
    (s) => !q || s.title.toLowerCase().includes(q) || s.shortDesc.toLowerCase().includes(q),
  );
  const filteredCustomers = customersOnly.filter(
    (c) => !q || c.fullName.toLowerCase().includes(q) || c.email.toLowerCase().includes(q),
  );
  const filteredInquiries = inquiries.filter(
    (inq) => inquiryFilter === 'ALL' || inq.status === inquiryFilter,
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {toastMsg && (
        <div className="fixed top-20 right-4 z-50 max-w-sm">
          <Toast type={toastMsg.type} message={toastMsg.message} onClose={() => setToastMsg(null)} />
        </div>
      )}

      {loadError && (
        <div className="mb-4 rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs text-rose-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>{loadError}</span>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* ================================================================ */}
        {/* LEFT DEDICATED 7-SECTION ADMIN SIDEBAR                           */}
        {/* ================================================================ */}
        <aside className="w-full lg:w-72 flex-shrink-0 lg:sticky lg:top-20">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Admin Identity Header */}
            <div className="p-5 bg-gradient-to-br from-slate-900 via-ocean-900 to-slate-900 text-white">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 font-black">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-black truncate">{adminFullName}</p>
                  <p className="text-[11px] text-sky-200 truncate">
                    {user?.email || 'admin@allbothub.com'}
                  </p>
                  <span className="inline-block mt-1 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/25 text-amber-200 border border-amber-400/30">
                    Admin Console
                  </span>
                </div>
              </div>
            </div>

            {/* 7 Navigation Items: Horizontal scrollable bar on mobile/tablet, vertical sidebar on lg+ */}
            <nav className="p-2.5 lg:p-3 flex lg:flex-col gap-1.5 lg:gap-1 overflow-x-auto lg:overflow-visible">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setActiveSection(item.key);
                      setSearchTerm('');
                    }}
                    className={`flex-shrink-0 lg:w-full flex items-center justify-between gap-2 px-3 lg:px-3.5 py-2 lg:py-2.5 rounded-xl text-xs lg:text-sm font-semibold transition-all whitespace-nowrap ${
                      isActive
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-600 bg-slate-50 lg:bg-transparent hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <span className="flex items-center gap-2 lg:gap-2.5">
                      <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-sky-300' : item.color}`} />
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`text-[10px] lg:text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          item.key === 'INQUIRIES' && newInquiriesCount > 0
                            ? 'bg-rose-500 text-white'
                            : isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-slate-200/70 lg:bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}

              <div className="hidden lg:block pt-3 mt-3 border-t border-slate-100 space-y-1">
                <Link
                  href="/"
                  className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-50 hover:text-ocean-700 transition-colors"
                >
                  <Compass className="w-4 h-4 text-slate-400" />
                  Xem Cửa hàng (Storefront)
                </Link>
                <a
                  href="http://localhost:4000/api/docs"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-emerald-700 hover:bg-emerald-50 transition-colors"
                >
                  <ExternalLink className="w-4 h-4 text-emerald-600" />
                  Swagger API CRUD
                </a>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    router.push('/');
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="w-4 h-4 text-rose-500" />
                  Đăng xuất
                </button>
              </div>
            </nav>
          </div>
        </aside>

        {/* ================================================================ */}
        {/* MAIN WORKSPACE CONTENT                                           */}
        {/* ================================================================ */}
        <main className="flex-1 min-w-0 w-full space-y-6">
          {/* ============================================================== */}
          {/* 1. OVERVIEW                                                    */}
          {/* ============================================================== */}
          {activeSection === 'OVERVIEW' && (
            <div className="space-y-6">
              {/* Welcome Header + Quick Actions */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-ocean-600">
                    Bảng Điều Khiển Tổng Quan
                  </p>
                  <h1 className="text-2xl font-black text-slate-900 mt-0.5">
                    Quản trị Shop Bot EA, Indicator & Signal
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Đăng mới, chỉnh sửa nội dung sản phẩm và theo dõi toàn bộ yêu cầu liên hệ thuê từ khách hàng.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setActiveSection('BOTS');
                      setEditingBot(null);
                      setShowBotForm(true);
                    }}
                  >
                    <Plus className="w-4 h-4" />
                    Đăng Bot
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    className="!bg-indigo-600 hover:!bg-indigo-700"
                    onClick={() => {
                      setActiveSection('INDICATORS');
                      setEditingIndicator(null);
                      setShowIndicatorForm(true);
                    }}
                  >
                    <Plus className="w-4 h-4" />
                    Đăng Indicator
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    className="!bg-emerald-600 hover:!bg-emerald-700"
                    onClick={() => {
                      setActiveSection('SIGNALS');
                      setEditingSignal(null);
                      setShowSignalForm(true);
                    }}
                  >
                    <Plus className="w-4 h-4" />
                    Đăng Signal
                  </Button>
                </div>
              </div>

              {/* 5 KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <button
                  type="button"
                  onClick={() => setActiveSection('BOTS')}
                  className="text-left bg-white rounded-2xl border border-slate-200 hover:border-ocean-300 p-5 shadow-sm transition-all"
                >
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                    <BotIcon className="w-4 h-4 text-ocean-600" />
                    <span className="font-bold uppercase">Bot Trading</span>
                  </div>
                  <p className="text-3xl font-black text-ocean-900">{bots.length}</p>
                  <p className="text-[11px] text-slate-500 mt-1">Đang mở bán / thuê</p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection('INDICATORS')}
                  className="text-left bg-white rounded-2xl border border-slate-200 hover:border-indigo-300 p-5 shadow-sm transition-all"
                >
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                    <Activity className="w-4 h-4 text-indigo-600" />
                    <span className="font-bold uppercase">Indicator</span>
                  </div>
                  <p className="text-3xl font-black text-indigo-700">{indicators.length}</p>
                  <p className="text-[11px] text-slate-500 mt-1">Chỉ báo kỹ thuật</p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection('SIGNALS')}
                  className="text-left bg-white rounded-2xl border border-slate-200 hover:border-emerald-300 p-5 shadow-sm transition-all"
                >
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                    <Radio className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold uppercase">Signal Live</span>
                  </div>
                  <p className="text-3xl font-black text-emerald-700">{signals.length}</p>
                  <p className="text-[11px] text-slate-500 mt-1">Kênh Copy Trade</p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection('INQUIRIES')}
                  className="text-left bg-white rounded-2xl border border-amber-200 hover:border-amber-400 p-5 shadow-sm transition-all"
                >
                  <div className="flex items-center gap-2 text-xs text-amber-600 mb-2">
                    <MessageSquare className="w-4 h-4 text-amber-600" />
                    <span className="font-bold uppercase">Khách liên hệ</span>
                  </div>
                  <p className="text-3xl font-black text-amber-700">{inquiries.length}</p>
                  <p className="text-[11px] text-rose-600 font-bold mt-1">
                    {newInquiriesCount} yêu cầu mới chưa gọi
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection('CUSTOMERS')}
                  className="text-left bg-white rounded-2xl border border-slate-200 hover:border-sky-300 p-5 shadow-sm transition-all col-span-2 lg:col-span-1"
                >
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                    <Users className="w-4 h-4 text-sky-600" />
                    <span className="font-bold uppercase">Khách hàng</span>
                  </div>
                  <p className="text-3xl font-black text-slate-900">{customersOnly.length}</p>
                  <p className="text-[11px] text-slate-500 mt-1">Tài khoản đăng ký</p>
                </button>
              </div>

              {/* Latest Inquiries Preview */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-amber-600" />
                    Yêu cầu Liên hệ Thuê mới nhất
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveSection('INQUIRIES')}
                    className="text-xs font-bold text-ocean-600 hover:underline"
                  >
                    Xem tất cả ({inquiries.length}) →
                  </button>
                </div>

                <div className="divide-y divide-slate-100">
                  {inquiries.slice(0, 3).map((inq) => (
                    <div
                      key={inq.id}
                      className="px-6 py-4 flex items-center justify-between flex-wrap gap-3 hover:bg-slate-50/70"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-slate-900">{inq.fullName}</span>
                          <span className="text-xs font-mono text-ocean-700 font-bold">{inq.phone}</span>
                          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                            {inq.productType}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          Muốn thuê <strong>{inq.productTitle}</strong> ({inq.rentalPlan})
                        </p>
                      </div>
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full ${
                          inq.status === 'NEW'
                            ? 'bg-rose-100 text-rose-700'
                            : inq.status === 'CONTACTED'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {inq.status === 'NEW'
                          ? 'Mới gửi'
                          : inq.status === 'CONTACTED'
                            ? 'Đã liên hệ'
                            : 'Đã chốt'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* 2. BOT TRADING                                                 */}
          {/* ============================================================== */}
          {activeSection === 'BOTS' && (
            <div className="space-y-5">
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-black text-slate-900 flex items-center gap-2">
                    <BotIcon className="w-6 h-6 text-ocean-600" />
                    Quản lý Bot Trading ({bots.length})
                  </h1>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Đăng mới, chỉnh sửa chỉ số Winrate, Drawdown, Vốn tối thiểu và nội dung chi tiết Bot EA.
                  </p>
                </div>

                <Button
                  variant="primary"
                  onClick={() => {
                    setEditingBot(null);
                    setShowBotForm(!showBotForm);
                  }}
                >
                  <Plus className="w-4 h-4" />
                  {showBotForm ? 'Ẩn Form đăng Bot' : 'Tạo Bot Trading mới'}
                </Button>
              </div>

              {showBotForm && (
                <ProductFormBuilder
                  key={editingBot?.id || 'new-bot'}
                  productType="BOT_EA"
                  editingBot={editingBot}
                  onSubmit={handleProductFormSubmit}
                  onCancel={() => {
                    setShowBotForm(false);
                    setEditingBot(null);
                  }}
                />
              )}

              {/* Search & List */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-500">
                    Danh sách Bot Trading đang hiển thị
                  </span>
                  <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Tìm tên Bot EA..."
                      className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-ocean-600"
                    />
                  </div>
                </div>

                <div className="divide-y divide-slate-100">
                  {filteredBots.map((b) => (
                    <div
                      key={b.id}
                      className="p-5 flex items-center justify-between flex-wrap gap-4 hover:bg-slate-50/60 transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        <img
                          src={
                            b.thumbnailUrl ||
                            'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=200&q=80'
                          }
                          alt={b.title}
                          className="w-14 h-14 rounded-xl object-cover border border-slate-200 flex-shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-sm font-bold text-slate-900 truncate">{b.title}</h3>
                            <Badge platform={b.platform} />
                            <span className="text-xs font-mono text-slate-400">v{b.version}</span>
                          </div>
                          <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{b.shortDesc}</p>
                          <div className="flex items-center gap-3 text-xs text-slate-500 mt-1 flex-wrap">
                            <span>
                              Giá: <strong className="text-ocean-900">{formatCurrency(b.price)}</strong>
                            </span>
                            <span>•</span>
                            <span className="text-violet-700 font-semibold">
                              Vốn tối thiểu: ${(b.minDeposit ?? 500).toLocaleString('en-US')}
                            </span>
                            <span>•</span>
                            <span className="text-profit font-bold">{b.winRate}% Win</span>
                            <span>•</span>
                            <span className="text-drawdown font-bold">{b.maxDrawdown}% DD</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link href={`/bots/${b.slug}`}>
                          <Button variant="outline" size="sm">
                            <Eye className="w-3.5 h-3.5" />
                            Xem
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingBot(b);
                            setShowBotForm(true);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Sửa
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="!text-rose-600 !border-rose-200 hover:!bg-rose-50"
                          onClick={() => handleDeleteBot(b)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Xóa
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* 3. INDICATOR                                                   */}
          {/* ============================================================== */}
          {activeSection === 'INDICATORS' && (
            <div className="space-y-5">
              <div className="bg-white rounded-3xl border border-indigo-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-black text-slate-900 flex items-center gap-2">
                    <Activity className="w-6 h-6 text-indigo-600" />
                    Quản lý Indicator ({indicators.length})
                  </h1>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Đăng mới, cập nhật nhóm chỉ báo SMC/Volume/Trend, độ chuẩn xác và thông tin hiển thị.
                  </p>
                </div>

                <Button
                  variant="primary"
                  className="!bg-indigo-600 hover:!bg-indigo-700"
                  onClick={() => {
                    setEditingIndicator(null);
                    setShowIndicatorForm(!showIndicatorForm);
                  }}
                >
                  <Plus className="w-4 h-4" />
                  {showIndicatorForm ? 'Ẩn Form đăng Indicator' : 'Tạo Indicator mới'}
                </Button>
              </div>

              {showIndicatorForm && (
                <ProductFormBuilder
                  key={editingIndicator?.id || 'new-ind'}
                  productType="INDICATOR"
                  editingIndicator={editingIndicator}
                  onSubmit={handleProductFormSubmit}
                  onCancel={() => {
                    setShowIndicatorForm(false);
                    setEditingIndicator(null);
                  }}
                />
              )}

              <div className="bg-white rounded-2xl border border-indigo-200/80 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-indigo-100 bg-indigo-50/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-xs font-black uppercase tracking-wider text-indigo-800">
                    Danh sách Indicator đang hiển thị
                  </span>
                  <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Tìm tên Indicator..."
                      className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                </div>

                <div className="divide-y divide-slate-100">
                  {filteredIndicators.map((ind) => (
                    <div
                      key={ind.id}
                      className="p-5 flex items-center justify-between flex-wrap gap-4 hover:bg-indigo-50/20 transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        <img
                          src={
                            ind.thumbnailUrl ||
                            'https://images.unsplash.com/photo-1642790106117-e829e14a795f?auto=format&fit=crop&w=200&q=80'
                          }
                          alt={ind.title}
                          className="w-14 h-14 rounded-xl object-cover border border-indigo-100 flex-shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-sm font-bold text-slate-900 truncate">{ind.title}</h3>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                              {INDICATOR_CATEGORY_LABELS[ind.category]}
                            </span>
                            <Badge platform={ind.platform} />
                          </div>
                          <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{ind.shortDesc}</p>
                          <div className="flex items-center gap-3 text-xs text-slate-500 mt-1 flex-wrap">
                            <span>
                              Giá: <strong className="text-indigo-900">{formatCurrency(ind.price)}</strong>
                            </span>
                            <span>•</span>
                            <span className="text-profit font-bold">{ind.accuracyRate}% Chuẩn xác</span>
                            <span>•</span>
                            <span>Khung: {ind.timeframes}</span>
                            {ind.hasAlert && (
                              <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                                <BellRing className="w-3 h-3" /> Có Alert
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link href={`/indicators/${ind.slug}`}>
                          <Button variant="outline" size="sm">
                            <Eye className="w-3.5 h-3.5" />
                            Xem
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingIndicator(ind);
                            setShowIndicatorForm(true);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Sửa
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="!text-rose-600 !border-rose-200 hover:!bg-rose-50"
                          onClick={() => handleDeleteIndicator(ind)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Xóa
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* 4. SIGNAL                                                      */}
          {/* ============================================================== */}
          {activeSection === 'SIGNALS' && (
            <div className="space-y-5">
              <div className="bg-white rounded-3xl border border-emerald-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-black text-slate-900 flex items-center gap-2">
                    <Radio className="w-6 h-6 text-emerald-600" />
                    Quản lý Signal Copy Trade ({signals.length})
                  </h1>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Quản lý kênh tín hiệu tài khoản Live, tăng trưởng %, sàn gốc, số người copy và vốn tối thiểu.
                  </p>
                </div>

                <Button
                  variant="primary"
                  className="!bg-emerald-600 hover:!bg-emerald-700"
                  onClick={() => {
                    setEditingSignal(null);
                    setShowSignalForm(!showSignalForm);
                  }}
                >
                  <Plus className="w-4 h-4" />
                  {showSignalForm ? 'Ẩn Form đăng Signal' : 'Tạo Signal mới'}
                </Button>
              </div>

              {showSignalForm && (
                <ProductFormBuilder
                  key={editingSignal?.id || 'new-sig'}
                  productType="SIGNAL"
                  editingSignal={editingSignal}
                  onSubmit={handleProductFormSubmit}
                  onCancel={() => {
                    setShowSignalForm(false);
                    setEditingSignal(null);
                  }}
                />
              )}

              <div className="bg-white rounded-2xl border border-emerald-200/80 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-emerald-100 bg-emerald-50/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-xs font-black uppercase tracking-wider text-emerald-800">
                    Danh sách Kênh Signal đang hiển thị
                  </span>
                  <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Tìm tên kênh Signal..."
                      className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>

                <div className="divide-y divide-slate-100">
                  {filteredSignals.map((sig) => (
                    <div
                      key={sig.id}
                      className="p-5 flex items-center justify-between flex-wrap gap-4 hover:bg-emerald-50/20 transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        <img
                          src={
                            sig.thumbnailUrl ||
                            'https://images.unsplash.com/photo-1640340434855-6084b1f4901c?auto=format&fit=crop&w=200&q=80'
                          }
                          alt={sig.title}
                          className="w-14 h-14 rounded-xl object-cover border border-emerald-100 flex-shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-sm font-bold text-slate-900 truncate">{sig.title}</h3>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                              {SIGNAL_CATEGORY_LABELS[sig.category]}
                            </span>
                            <Badge platform={sig.platform} />
                          </div>
                          <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{sig.shortDesc}</p>
                          <div className="flex items-center gap-3 text-xs text-slate-500 mt-1 flex-wrap">
                            <span className="text-profit font-bold">+{sig.growthPercent}% Growth</span>
                            <span>•</span>
                            <span className="text-drawdown font-bold">{sig.maxDrawdown}% DD</span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1 font-mono">
                              <Server className="w-3 h-3" /> {sig.brokerServer}
                            </span>
                            <span>•</span>
                            <span>{SIGNAL_RISK_LABELS[sig.riskLevel]}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link href={`/signals/${sig.slug}`}>
                          <Button variant="outline" size="sm">
                            <Eye className="w-3.5 h-3.5" />
                            Xem
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingSignal(sig);
                            setShowSignalForm(true);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Sửa
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="!text-rose-600 !border-rose-200 hover:!bg-rose-50"
                          onClick={() => handleDeleteSignal(sig)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Xóa
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* 5. KHÁCH HÀNG LIÊN HỆ                                          */}
          {/* ============================================================== */}
          {activeSection === 'INQUIRIES' && (
            <div className="space-y-5">
              <div className="bg-white rounded-3xl border border-amber-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-black text-slate-900 flex items-center gap-2">
                    <MessageSquare className="w-6 h-6 text-amber-600" />
                    Khách hàng liên hệ thuê ({inquiries.length})
                  </h1>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Toàn bộ yêu cầu từ Form liên hệ thuê trên trang Bot Trading, Indicator và Signal.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                  {(
                    [
                      { key: 'ALL', label: 'Tất cả' },
                      { key: 'NEW', label: 'Mới gửi' },
                      { key: 'CONTACTED', label: 'Đã liên hệ' },
                      { key: 'CLOSED', label: 'Đã chốt' },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.key}
                      type="button"
                      onClick={() => setInquiryFilter(st.key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        inquiryFilter === st.key
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100 overflow-hidden">
                {filteredInquiries.length === 0 ? (
                  <div className="p-12 text-center text-sm text-slate-500">
                    Không có yêu cầu liên hệ nào ở trạng thái này.
                  </div>
                ) : (
                  filteredInquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-amber-50/20 transition-colors"
                    >
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-black text-slate-900">{inq.fullName}</span>
                          <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-ocean-800 bg-ocean-50 px-2.5 py-0.5 rounded-lg border border-ocean-200">
                            <Phone className="w-3 h-3" />
                            {inq.phone}
                          </span>
                          {inq.telegram && (
                            <span className="inline-flex items-center gap-1 text-xs font-mono text-sky-700 bg-sky-50 px-2 py-0.5 rounded-lg border border-sky-200">
                              <Send className="w-3 h-3" />
                              {inq.telegram}
                            </span>
                          )}
                          <span
                            className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                              inq.status === 'NEW'
                                ? 'bg-rose-100 text-rose-700'
                                : inq.status === 'CONTACTED'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {inq.status === 'NEW'
                              ? 'Mới gửi'
                              : inq.status === 'CONTACTED'
                                ? 'Đã liên hệ'
                                : 'Đã chốt'}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap text-xs">
                          <span
                            className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                              inq.productType === 'SIGNAL'
                                ? 'bg-emerald-100 text-emerald-800'
                                : inq.productType === 'INDICATOR'
                                  ? 'bg-indigo-100 text-indigo-800'
                                  : 'bg-ocean-100 text-ocean-900'
                            }`}
                          >
                            {inq.productType}
                          </span>
                          <span className="font-bold text-slate-800">{inq.productTitle}</span>
                          <span className="text-slate-400">•</span>
                          <span className="text-slate-600 inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {inq.rentalPlan}
                          </span>
                          {inq.capitalRange && (
                            <>
                              <span className="text-slate-400">•</span>
                              <span className="text-slate-600 inline-flex items-center gap-1">
                                <Wallet className="w-3 h-3" /> Vốn: <strong>{inq.capitalRange}</strong>
                              </span>
                            </>
                          )}
                        </div>

                        {inq.note && (
                          <p className="text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2">
                            “{inq.note}”
                          </p>
                        )}
                        <p className="text-[11px] text-slate-400">
                          {inq.email ? `${inq.email} • ` : ''}
                          Ngày gửi: {formatDate(inq.createdAt)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleCreateOrderFromInquiry(inq)}
                        >
                          <Receipt className="w-3.5 h-3.5" />
                          Tạo đơn
                        </Button>
                        {inq.status !== 'CONTACTED' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleUpdateInquiryStatus(inq.id, 'CONTACTED')}
                          >
                            Đã liên hệ
                          </Button>
                        )}
                        {inq.status !== 'CLOSED' && (
                          <Button
                            variant="primary"
                            size="sm"
                            className="!bg-emerald-600 hover:!bg-emerald-700"
                            onClick={() => handleUpdateInquiryStatus(inq.id, 'CLOSED')}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Đã chốt
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          className="!text-rose-600 !border-rose-200 hover:!bg-rose-50"
                          onClick={() => handleDeleteInquiry(inq.id)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Xóa
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* 5.5 ĐƠN HÀNG & CẤP LICENSE THỦ CÔNG (A3 + B6)                 */}
          {/* ============================================================== */}
          {activeSection === 'ORDERS' && (
            <AdminOrdersPanel
              bots={bots}
              indicators={indicators}
              signals={signals}
              prefill={orderPrefill}
              onClearPrefill={() => setOrderPrefill(null)}
              onToast={setToastMsg}
            />
          )}

          {/* ============================================================== */}
          {/* 6. THÔNG TIN KHÁCH HÀNG                                        */}
          {/* ============================================================== */}
          {activeSection === 'CUSTOMERS' && (
            <div className="space-y-5">
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-black text-slate-900 flex items-center gap-2">
                    <Users className="w-6 h-6 text-sky-600" />
                    Thông tin Khách hàng ({customersOnly.length})
                  </h1>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Danh sách tài khoản khách hàng đã đăng ký trên hệ thống OceanEA.
                  </p>
                </div>

                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Tìm tên hoặc email khách hàng..."
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-ocean-600"
                  />
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                      <tr>
                        <th className="px-5 py-3.5">Khách hàng</th>
                        <th className="px-5 py-3.5">Email</th>
                        <th className="px-5 py-3.5">SĐT</th>
                        <th className="px-5 py-3.5">Vai trò</th>
                        <th className="px-5 py-3.5">Ngày tham gia</th>
                        <th className="px-5 py-3.5 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredCustomers.map((cust) => (
                        <tr key={cust.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-ocean-100 text-ocean-800 font-black flex items-center justify-center">
                                {cust.fullName?.[0]?.toUpperCase() || 'U'}
                              </div>
                              <span className="font-bold text-slate-900">{cust.fullName}</span>
                            </div>
                          </td>
                          <td className="px-5 py-4 font-mono text-slate-600">{cust.email}</td>
                          <td className="px-5 py-4 font-mono text-slate-600">{cust.phone || '—'}</td>
                          <td className="px-5 py-4">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-sky-100 text-sky-800">
                              {cust.role}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-slate-500">{formatDate(cust.createdAt)}</td>
                          <td className="px-5 py-4 text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              className="!text-rose-600 !border-rose-200 hover:!bg-rose-50"
                              onClick={() => handleDeleteCustomer(cust)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Xóa
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* 7. THÔNG TIN ADMIN                                             */}
          {/* ============================================================== */}
          {activeSection === 'ADMIN_PROFILE' && (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                <h1 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <UserCog className="w-6 h-6 text-slate-800" />
                  Thông tin Quản trị viên (Admin)
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Quản lý hồ sơ quản trị và thông tin kênh liên hệ nhận yêu cầu thuê từ khách hàng.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Admin Card */}
                <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-slate-900 text-white flex items-center justify-center text-2xl font-black shadow-md">
                      {adminFullName[0]?.toUpperCase() || 'A'}
                    </div>
                    <div>
                      <h2 className="text-lg font-black text-slate-900">{adminFullName}</h2>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <Mail className="w-3.5 h-3.5" />
                        {user?.email || 'admin@oceanea.com'}
                      </p>
                      <span className="inline-block mt-1.5 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                        Quyền hạn cao nhất (ADMIN)
                      </span>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Hotline / Zalo công ty:</span>
                      <strong className="font-mono text-slate-900">{adminHotline}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Telegram hỗ trợ:</span>
                      <strong className="font-mono text-sky-700">{adminTelegram}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Tổng sản phẩm đang quản lý:</span>
                      <strong className="text-ocean-800">
                        {bots.length + indicators.length + signals.length} sản phẩm
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Edit Admin Info Form */}
                <form
                  onSubmit={handleSaveAdminProfile}
                  className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4"
                >
                  <h3 className="text-sm font-black uppercase tracking-wider text-slate-800 pb-2 border-b border-slate-100">
                    Cập nhật Hồ sơ & Kênh hỗ trợ
                  </h3>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Tên hiển thị Admin *
                    </label>
                    <input
                      type="text"
                      required
                      value={adminFullName}
                      onChange={(e) => setAdminFullName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-ocean-600"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                        Số Hotline / Zalo nhận đơn
                      </label>
                      <input
                        type="text"
                        value={adminHotline}
                        onChange={(e) => setAdminHotline(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-ocean-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                        Telegram Official
                      </label>
                      <input
                        type="text"
                        value={adminTelegram}
                        onChange={(e) => setAdminTelegram(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-ocean-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Mô tả bộ phận quản trị
                    </label>
                    <textarea
                      rows={3}
                      value={adminCompanyNote}
                      onChange={(e) => setAdminCompanyNote(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-ocean-600 resize-none"
                    />
                  </div>

                  <Button type="submit" variant="primary" size="lg" isLoading={savingProfile}>
                    <Save className="w-4 h-4" />
                    Lưu thông tin Admin
                  </Button>
                </form>
              </div>

              {/* Community Bio Links Manager */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="text-base font-black text-slate-900">
                      Quản lý Link trang Cộng đồng Hỗ trợ (Bio Links)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Thêm, sửa hoặc xóa đường dẫn Telegram, Zalo, YouTube, TikTok hiển thị tại trang{' '}
                      <Link href="/community" className="text-ocean-600 font-bold underline">
                        /community
                      </Link>
                      .
                    </p>
                  </div>
                  <Link href="/community" target="_blank">
                    <Button variant="outline" size="sm">
                      <ExternalLink className="w-3.5 h-3.5" />
                      Mở trang Cộng đồng
                    </Button>
                  </Link>
                </div>

                {/* Current Community Links */}
                <div className="space-y-2.5">
                  {communityLinks.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Chưa có kênh cộng đồng nào. Thêm link chính thức bên dưới để hiển thị trên /community.
                    </p>
                  ) : (
                    communityLinks.map((link) => (
                      <div
                        key={link.id}
                        className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-slate-900 text-white">
                              {link.platform}
                            </span>
                            <span className="text-xs font-bold text-slate-900">{link.title}</span>
                            {link.badge && (
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-ocean-50 text-ocean-700">
                                {link.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-mono text-slate-600 truncate">{link.url}</p>
                        </div>

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="!text-rose-600 !border-rose-200 hover:!bg-rose-50 flex-shrink-0"
                          onClick={async () => {
                            try {
                              await contentApi.deleteCommunityLink(link.id);
                              setCommunityLinks((prev) => prev.filter((item) => item.id !== link.id));
                              setToastMsg({ type: 'success', message: 'Đã xóa link cộng đồng!' });
                            } catch (err: any) {
                              setToastMsg({
                                type: 'error',
                                message: err?.response?.data?.message || 'Không thể xóa link cộng đồng.',
                              });
                            }
                          }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Xóa
                        </Button>
                      </div>
                    ))
                  )}
                </div>

                {/* Add New Community Link */}
                <div className="p-4 rounded-2xl bg-ocean-50/50 border border-ocean-200/80 space-y-3">
                  <p className="text-xs font-black uppercase text-ocean-900">
                    + Thêm kênh Cộng đồng mới (lưu trên Database)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <select
                      value={newLinkPlatform}
                      onChange={(e) => setNewLinkPlatform(e.target.value as CommunityPlatform)}
                      className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
                    >
                      <option value="TELEGRAM">Telegram</option>
                      <option value="ZALO">Zalo</option>
                      <option value="YOUTUBE">YouTube</option>
                      <option value="TIKTOK">TikTok</option>
                      <option value="OTHER">Kênh khác</option>
                    </select>
                    <input
                      type="text"
                      value={newLinkTitle}
                      onChange={(e) => setNewLinkTitle(e.target.value)}
                      placeholder="Tên nhóm / kênh *"
                      className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
                    />
                    <input
                      type="text"
                      value={newLinkBadge}
                      onChange={(e) => setNewLinkBadge(e.target.value)}
                      placeholder="Nhãn nhỏ (VD: Official)"
                      className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="url"
                      value={newLinkUrl}
                      onChange={(e) => setNewLinkUrl(e.target.value)}
                      placeholder="https://t.me/... hoặc https://zalo.me/... *"
                      className="px-3 py-2 text-xs font-mono bg-white border border-slate-200 rounded-xl"
                    />
                    <input
                      type="text"
                      value={newLinkSubtitle}
                      onChange={(e) => setNewLinkSubtitle(e.target.value)}
                      placeholder="Mô tả ngắn hiển thị dưới tên kênh"
                      className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={async () => {
                      if (!newLinkTitle.trim() || !newLinkUrl.trim()) {
                        setToastMsg({ type: 'error', message: 'Vui lòng nhập Tên kênh và Đường dẫn URL!' });
                        return;
                      }
                      try {
                        const res = await contentApi.createCommunityLink({
                          platform: newLinkPlatform,
                          title: newLinkTitle.trim(),
                          subtitle: newLinkSubtitle.trim() || 'Kênh hỗ trợ chính thức của AllBotHub',
                          url: newLinkUrl.trim(),
                          badge: newLinkBadge.trim() || undefined,
                          isActive: true,
                        });
                        if (res.data.success && res.data.data) {
                          setCommunityLinks((prev) => [...prev, res.data.data]);
                          setNewLinkTitle('');
                          setNewLinkSubtitle('');
                          setNewLinkUrl('');
                          setNewLinkBadge('');
                          setToastMsg({ type: 'success', message: 'Đã thêm link Cộng đồng vào Database!' });
                        }
                      } catch (err: any) {
                        const msg = err?.response?.data?.message || 'Không thể lưu link cộng đồng (URL phải là https).';
                        setToastMsg({ type: 'error', message: Array.isArray(msg) ? msg.join(', ') : msg });
                      }
                    }}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Thêm vào trang Cộng đồng
                  </Button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
