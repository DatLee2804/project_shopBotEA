'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Bot, Indicator, Order, ProductType, Signal } from '@/types';
import { ordersApi } from '@/lib/api-client';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import {
  Receipt,
  CheckCircle2,
  RotateCcw,
  Plus,
  Loader2,
  AlertTriangle,
  KeyRound,
} from 'lucide-react';

export type ManualOrderPlan = 'MONTHLY_1' | 'MONTHLY_3' | 'YEARLY_1' | 'LIFETIME';

export interface ManualOrderPrefill {
  email?: string;
  productType?: ProductType;
  productId?: string;
  plan?: ManualOrderPlan;
}

interface AdminOrdersPanelProps {
  bots: Bot[];
  indicators: Indicator[];
  signals: Signal[];
  prefill?: ManualOrderPrefill | null;
  onClearPrefill?: () => void;
  onToast: (msg: { type: 'success' | 'error'; message: string }) => void;
}

const PLAN_LABELS: Record<ManualOrderPlan, string> = {
  MONTHLY_1: 'Thuê 1 tháng',
  MONTHLY_3: 'Thuê 3 tháng',
  YEARLY_1: 'Thuê 1 năm',
  LIFETIME: 'Trọn đời (Lifetime)',
};

export function AdminOrdersPanel({
  bots,
  indicators,
  signals,
  prefill,
  onClearPrefill,
  onToast,
}: AdminOrdersPanelProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [email, setEmail] = useState('');
  const [productType, setProductType] = useState<ProductType>('BOT_EA');
  const [productId, setProductId] = useState('');
  const [plan, setPlan] = useState<ManualOrderPlan>('MONTHLY_1');
  const [amount, setAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const productList =
    productType === 'BOT_EA' ? bots : productType === 'INDICATOR' ? indicators : signals;

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await ordersApi.getAll();
      if (res.data.success && Array.isArray(res.data.data)) {
        setOrders(res.data.data);
      } else {
        setOrders([]);
      }
    } catch (err: any) {
      setLoadError(err?.response?.data?.message || 'Không thể tải danh sách đơn hàng từ máy chủ.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    if (!prefill) return;
    if (prefill.email) setEmail(prefill.email);
    if (prefill.productType) setProductType(prefill.productType);
    if (prefill.productId) setProductId(prefill.productId);
    if (prefill.plan) setPlan(prefill.plan);
    onClearPrefill?.();
  }, [prefill, onClearPrefill]);

  useEffect(() => {
    if (!productId && productList.length > 0) {
      setProductId(productList[0].id);
    }
  }, [productId, productList]);

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = Number(amount);
    if (!email.trim() || !productId || Number.isNaN(parsedAmount) || parsedAmount < 0) {
      onToast({ type: 'error', message: 'Vui lòng điền đầy đủ email, sản phẩm và số tiền hợp lệ.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await ordersApi.createManualOrder({
        email: email.trim(),
        productType,
        productId,
        plan,
        amount: parsedAmount,
      });
      if (res.data.success && res.data.data) {
        setOrders((prev) => [res.data.data, ...prev]);
        setEmail('');
        setAmount('');
        onToast({
          type: 'success',
          message: 'Đã tạo đơn hàng PENDING. Bấm "Đã nhận tiền" khi khách hoàn tất chuyển khoản.',
        });
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Không thể tạo đơn hàng thủ công.';
      onToast({ type: 'error', message: Array.isArray(msg) ? msg.join(', ') : msg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmPaid = async (order: Order) => {
    if (!window.confirm(`Xác nhận đã nhận ${formatCurrency(order.amount)} và cấp License cho đơn này?`)) {
      return;
    }
    setProcessingId(order.id);
    try {
      const res = await ordersApi.updateStatus(order.id, 'COMPLETED');
      if (res.data.success && res.data.data) {
        await fetchOrders();
        onToast({
          type: 'success',
          message: 'Đã xác nhận thanh toán và cấp License Key cho khách hàng!',
        });
      }
    } catch (err: any) {
      onToast({
        type: 'error',
        message: err?.response?.data?.message || 'Không thể xác nhận thanh toán đơn hàng.',
      });
    } finally {
      setProcessingId(null);
    }
  };

  const handleRefund = async (order: Order) => {
    if (!window.confirm('Xác nhận hoàn tiền đơn hàng này và khóa License đi kèm?')) return;
    setProcessingId(order.id);
    try {
      const res = await ordersApi.updateStatus(order.id, 'REFUNDED');
      if (res.data.success) {
        await fetchOrders();
        onToast({ type: 'success', message: 'Đã hoàn tiền và khóa License của đơn hàng.' });
      }
    } catch (err: any) {
      onToast({
        type: 'error',
        message: err?.response?.data?.message || 'Không thể hoàn tiền đơn hàng.',
      });
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <h1 className="text-xl font-black text-slate-900 flex items-center gap-2">
          <Receipt className="w-6 h-6 text-emerald-600" />
          Đơn hàng & Cấp License thủ công
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Tạo đơn cho khách thuê/mua theo email tài khoản đã đăng ký. Đơn tạo ở trạng thái{' '}
          <strong>PENDING</strong>; bấm <strong>Đã nhận tiền</strong> để hoàn tất và cấp License tự động.
        </p>

        <form onSubmit={handleCreateOrder} className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
              Email khách hàng *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="customer@email.com"
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
              Loại sản phẩm *
            </label>
            <select
              value={productType}
              onChange={(e) => {
                const nextType = e.target.value as ProductType;
                setProductType(nextType);
                const nextList =
                  nextType === 'BOT_EA' ? bots : nextType === 'INDICATOR' ? indicators : signals;
                setProductId(nextList[0]?.id || '');
              }}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              <option value="BOT_EA">Bot EA</option>
              <option value="INDICATOR">Indicator</option>
              <option value="SIGNAL">Signal</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
              Sản phẩm *
            </label>
            <select
              required
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              {productList.length === 0 ? (
                <option value="">-- Chưa có sản phẩm --</option>
              ) : (
                productList.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
              Gói bản quyền *
            </label>
            <select
              value={plan}
              onChange={(e) => setPlan(e.target.value as ManualOrderPlan)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              <option value="MONTHLY_1">Thuê 1 tháng</option>
              <option value="MONTHLY_3">Thuê 3 tháng</option>
              <option value="YEARLY_1">Thuê 1 năm</option>
              <option value="LIFETIME">Trọn đời (Lifetime)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
              Số tiền thỏa thuận (USD) *
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Ví dụ: 49"
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div className="flex items-end">
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={submitting}
              className="w-full !bg-emerald-600 hover:!bg-emerald-700"
            >
              <Plus className="w-4 h-4" />
              Tạo đơn PENDING
            </Button>
          </div>
        </form>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 flex items-center justify-center">
            <Loader2 className="w-6 h-6 text-ocean-600 animate-spin" />
          </div>
        ) : loadError ? (
          <div className="p-8 text-center space-y-3">
            <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
            <p className="text-sm text-rose-700 font-semibold">{loadError}</p>
            <Button variant="outline" size="sm" onClick={fetchOrders}>
              Thử lại
            </Button>
          </div>
        ) : orders.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">Chưa có đơn hàng nào.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                <tr>
                  <th className="px-4 py-3">Khách hàng</th>
                  <th className="px-4 py-3">Sản phẩm & Gói</th>
                  <th className="px-4 py-3">Số tiền</th>
                  <th className="px-4 py-3">Trạng thái & License</th>
                  <th className="px-4 py-3">Ngày tạo</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((ord) => {
                  const prodTitle =
                    ord.bot?.title || ord.indicator?.title || ord.signal?.title || 'Sản phẩm';
                  return (
                    <tr key={ord.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-slate-900">{ord.user?.fullName || 'Khách'}</p>
                        <p className="font-mono text-[11px] text-slate-500">{ord.user?.email}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-slate-800">{prodTitle}</p>
                        <p className="text-[11px] text-slate-500">
                          {ord.productType} • {ord.plan ? PLAN_LABELS[ord.plan] : 'Mặc định'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-mono font-bold text-slate-900">
                        {formatCurrency(ord.amount)}
                      </td>
                      <td className="px-4 py-3.5 space-y-1">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            ord.status === 'COMPLETED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : ord.status === 'PENDING'
                                ? 'bg-amber-100 text-amber-800'
                                : ord.status === 'REFUNDED'
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {ord.status}
                        </span>
                        {ord.license && (
                          <div className="flex items-center gap-1 text-[11px] font-mono text-slate-600">
                            <KeyRound className="w-3 h-3 text-emerald-600" />
                            <span>{ord.license.licenseKey}</span>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-slate-500">{formatDate(ord.createdAt)}</td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex gap-1.5">
                          {ord.status === 'PENDING' && (
                            <Button
                              variant="primary"
                              size="sm"
                              className="!bg-emerald-600 hover:!bg-emerald-700"
                              isLoading={processingId === ord.id}
                              onClick={() => handleConfirmPaid(ord)}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Đã nhận tiền
                            </Button>
                          )}
                          {ord.status === 'COMPLETED' && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="!text-rose-600 !border-rose-200 hover:!bg-rose-50"
                              isLoading={processingId === ord.id}
                              onClick={() => handleRefund(ord)}
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              Hoàn tiền
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
