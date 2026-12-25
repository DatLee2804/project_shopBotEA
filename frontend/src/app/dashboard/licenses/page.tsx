'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { License, Bot, Indicator, Signal } from '@/types';
import { licensesApi, ordersApi } from '@/lib/api-client';
import { formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import {
  KeyRound,
  Copy,
  CheckCircle2,
  RefreshCw,
  Download,
  Server,
  Calendar,
  AlertTriangle,
  Loader2,
  Bot as BotIcon,
  Activity,
  Radio,
} from 'lucide-react';

export default function LicensesPage() {
  const [licenses, setLicenses] = useState<
    (License & { bot?: Bot; indicator?: Indicator; signal?: Signal })[]
  >([]);
  const [filterType, setFilterType] = useState<'ALL' | 'BOT_EA' | 'INDICATOR' | 'SIGNAL'>('ALL');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null,
  );
  const [resettingId, setResettingId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const fetchLicenses = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await licensesApi.getMyLicenses();
      if (res.data.success && Array.isArray(res.data.data)) {
        setLicenses(res.data.data);
      } else {
        setLicenses([]);
      }
    } catch (err: any) {
      setLoadError(
        err?.response?.data?.message ||
          'Không thể tải danh sách License từ máy chủ. Vui lòng thử lại.',
      );
      setLicenses([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLicenses();
  }, [fetchLicenses]);

  const copyToClipboard = async (key: string) => {
    try {
      await navigator.clipboard.writeText(key);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setCopiedKey(null);
    }
  };

  const handleReset = async (licenseId: string) => {
    setResettingId(licenseId);
    try {
      const res = await licensesApi.resetAccount(licenseId);
      if (res.data.success) {
        setToastMsg({
          type: 'success',
          message: 'Đã gỡ liên kết tài khoản MT4/MT5. Bạn có thể gắn sang tài khoản mới.',
        });
        fetchLicenses();
      }
    } catch (err: any) {
      setToastMsg({
        type: 'error',
        message: err.response?.data?.message || 'Không thể reset tài khoản. Vui lòng thử lại.',
      });
    } finally {
      setResettingId(null);
    }
  };

  const handleDownload = async (productId: string) => {
    setDownloadingId(productId);
    try {
      const res = await ordersApi.getDownloadUrl(productId);
      if (res.data.success && res.data.data?.downloadUrl) {
        window.open(res.data.data.downloadUrl, '_blank', 'noopener,noreferrer');
        setToastMsg({ type: 'success', message: 'Link tải đã mở! Link sẽ hết hạn sau 60 giây.' });
      }
    } catch (err: any) {
      setToastMsg({
        type: 'error',
        message: err.response?.data?.message || 'Không thể tạo link tải. Vui lòng thử lại.',
      });
    } finally {
      setDownloadingId(null);
    }
  };

  const filteredLicenses = licenses.filter((l) => {
    const resolvedType =
      l.productType ||
      (l.signalId || l.signal
        ? 'SIGNAL'
        : l.indicatorId || l.indicator
          ? 'INDICATOR'
          : 'BOT_EA');
    if (filterType === 'ALL') return true;
    return resolvedType === filterType;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-ocean-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {toastMsg && (
        <div className="fixed top-20 right-4 z-50 max-w-sm">
          <Toast type={toastMsg.type} message={toastMsg.message} onClose={() => setToastMsg(null)} />
        </div>
      )}

      {/* Header + Filter */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white shadow">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900">
              Kho License Bot EA, Indicator & Signal
            </h1>
            <p className="text-xs text-slate-500">
              Quản lý mã kích hoạt riêng biệt: <code className="font-mono">EA-...</code>,{' '}
              <code className="font-mono">IND-...</code> và <code className="font-mono">SIG-...</code>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setFilterType('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filterType === 'ALL' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Tất cả ({licenses.length})
          </button>
          <button
            onClick={() => setFilterType('BOT_EA')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filterType === 'BOT_EA' ? 'bg-ocean-600 text-white shadow-sm' : 'text-slate-600'
            }`}
          >
            Bot EA
          </button>
          <button
            onClick={() => setFilterType('INDICATOR')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filterType === 'INDICATOR' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600'
            }`}
          >
            Indicator
          </button>
          <button
            onClick={() => setFilterType('SIGNAL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filterType === 'SIGNAL' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600'
            }`}
          >
            Signal
          </button>
        </div>
      </div>

      {/* Error State */}
      {loadError ? (
        <div className="bg-rose-50 rounded-2xl border border-rose-200 p-8 text-center space-y-3">
          <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto" />
          <p className="text-sm font-semibold text-rose-800">{loadError}</p>
          <Button variant="outline" size="sm" onClick={fetchLicenses}>
            Thử lại
          </Button>
        </div>
      ) : filteredLicenses.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <KeyRound className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-700 mb-1">Chưa có License nào trong mục này</h3>
          <p className="text-sm text-slate-500">
            Sau khi đơn mua hoặc thuê của bạn được AllBotHub xác nhận thanh toán, License Key sẽ xuất hiện tại đây.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredLicenses.map((license) => {
            const isSignal =
              license.productType === 'SIGNAL' || Boolean(license.signal || license.signalId);
            const isIndicator =
              !isSignal &&
              (license.productType === 'INDICATOR' || Boolean(license.indicator || license.indicatorId));

            const productTitle = isSignal
              ? license.signal?.title || 'Live Copy Signal'
              : isIndicator
                ? license.indicator?.title || 'Custom Indicator'
                : license.bot?.title || 'Expert Advisor Bot';
            const productPlatform = isSignal
              ? license.signal?.platform
              : isIndicator
                ? license.indicator?.platform
                : license.bot?.platform;
            const productVersion = isSignal
              ? license.signal?.version
              : isIndicator
                ? license.indicator?.version
                : license.bot?.version;
            const targetProductId =
              (isSignal ? license.signalId : isIndicator ? license.indicatorId : license.botId) || '';

            const isExpired = Boolean(
              license.expiresAt && new Date(license.expiresAt).getTime() < Date.now(),
            );
            const isValidNow = license.isActive && !isExpired;

            return (
              <div
                key={license.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
              >
                {/* Header */}
                <div
                  className={`px-6 py-4 border-b border-slate-100 flex items-center justify-between flex-wrap gap-3 ${
                    isSignal
                      ? 'bg-gradient-to-r from-emerald-50/60 to-white'
                      : isIndicator
                        ? 'bg-gradient-to-r from-indigo-50/60 to-white'
                        : 'bg-gradient-to-r from-ocean-50/50 to-white'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        isSignal
                          ? 'bg-emerald-100 text-emerald-700'
                          : isIndicator
                            ? 'bg-indigo-100 text-indigo-700'
                            : 'bg-ocean-100 text-ocean-600'
                      }`}
                    >
                      {isSignal ? (
                        <Radio className="w-5 h-5" />
                      ) : isIndicator ? (
                        <Activity className="w-5 h-5" />
                      ) : (
                        <BotIcon className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full text-white ${
                            isSignal
                              ? 'bg-emerald-600'
                              : isIndicator
                                ? 'bg-indigo-600'
                                : 'bg-ocean-600'
                          }`}
                        >
                          {isSignal ? 'Signal' : isIndicator ? 'Indicator' : 'Bot EA'}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 truncate">{productTitle}</h3>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        {productPlatform && <Badge platform={productPlatform} />}
                        {productVersion && (
                          <span className="text-[11px] font-mono text-slate-400">v{productVersion}</span>
                        )}
                        <span className="text-[11px] text-slate-500">
                          • Chép vào:{' '}
                          <code className="font-mono font-bold text-slate-700">
                            {isIndicator ? 'MQL4/5/Indicators' : 'MQL4/5/Experts'}
                          </code>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    {isValidNow ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-profit bg-profit-bg px-2.5 py-1 rounded-full border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        Đang kích hoạt
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
                        <AlertTriangle className="w-3 h-3" />
                        {isExpired ? 'Đã hết hạn' : 'Đã khóa'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Details */}
                <div className="p-6 space-y-4">
                  <div className="flex items-center gap-3 bg-slate-50 rounded-xl p-3 border border-slate-200">
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                        {isSignal
                          ? 'Signal Copier License Key'
                          : isIndicator
                            ? 'Indicator License Key'
                            : 'Bot EA License Key'}
                      </p>
                      <p className="text-sm font-mono font-bold text-slate-800 tracking-widest">
                        {license.licenseKey}
                      </p>
                    </div>
                    <button
                      onClick={() => copyToClipboard(license.licenseKey)}
                      className="flex-shrink-0 w-9 h-9 rounded-lg bg-white border border-slate-200 hover:bg-ocean-50 hover:border-ocean-200 flex items-center justify-center transition-all"
                      title="Copy License Key"
                    >
                      {copiedKey === license.licenseKey ? (
                        <CheckCircle2 className="w-4 h-4 text-profit" />
                      ) : (
                        <Copy className="w-4 h-4 text-slate-500" />
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="bg-slate-50 rounded-lg p-2.5">
                      <div className="flex items-center gap-1.5 text-slate-400 mb-0.5">
                        <Server className="w-3 h-3" />
                        <span className="font-bold uppercase text-[10px]">MT Account</span>
                      </div>
                      <p className="font-mono font-bold text-slate-800">
                        {license.mtAccountNo || '—— Chưa gắn ——'}
                      </p>
                    </div>

                    <div className="bg-slate-50 rounded-lg p-2.5">
                      <div className="flex items-center gap-1.5 text-slate-400 mb-0.5">
                        <RefreshCw className="w-3 h-3" />
                        <span className="font-bold uppercase text-[10px]">Đã reset</span>
                      </div>
                      <p className="font-bold text-slate-800">{license.resetCount}/2 lần/tháng</p>
                    </div>

                    <div className="bg-slate-50 rounded-lg p-2.5">
                      <div className="flex items-center gap-1.5 text-slate-400 mb-0.5">
                        <Calendar className="w-3 h-3" />
                        <span className="font-bold uppercase text-[10px]">Hết hạn</span>
                      </div>
                      <p className="font-bold text-slate-800">
                        {license.expiresAt ? formatDate(license.expiresAt) : 'Trọn đời'}
                      </p>
                    </div>

                    <div className="bg-slate-50 rounded-lg p-2.5">
                      <div className="flex items-center gap-1.5 text-slate-400 mb-0.5">
                        <Calendar className="w-3 h-3" />
                        <span className="font-bold uppercase text-[10px]">Ngày cấp</span>
                      </div>
                      <p className="font-bold text-slate-800">{formatDate(license.createdAt)}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                    <Button
                      variant="primary"
                      size="sm"
                      className={
                        isSignal
                          ? '!bg-emerald-600 hover:!bg-emerald-700'
                          : isIndicator
                            ? '!bg-indigo-600 hover:!bg-indigo-700'
                            : ''
                      }
                      onClick={() => handleDownload(targetProductId)}
                      isLoading={downloadingId === targetProductId}
                      disabled={!isValidNow}
                    >
                      <Download className="w-3.5 h-3.5" />
                      {isSignal
                        ? `Tải EA Copier (.${productPlatform === 'MT4' ? 'ex4' : 'ex5'})`
                        : `Tải file .${productPlatform === 'MT4' ? 'ex4' : 'ex5'}`}
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleReset(license.id)}
                      isLoading={resettingId === license.id}
                      disabled={!isValidNow}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Reset Account
                    </Button>

                    <Button variant="ghost" size="sm" onClick={() => copyToClipboard(license.licenseKey)}>
                      <Copy className="w-3.5 h-3.5" />
                      {copiedKey === license.licenseKey ? 'Đã copy!' : 'Copy Key'}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
