import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Chính sách hoàn tiền — AllBotHub',
  description: 'Khung chính sách hoàn tiền của AllBotHub (đang chờ phê duyệt nội dung chính thức).',
  robots: { index: false, follow: false },
};

export default function RefundPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900">
        <strong>[CHỜ DUYỆT NỘI DUNG]</strong> Đây là khung Chính sách hoàn tiền mẫu chờ chủ sở hữu
        AllBotHub xác nhận điều kiện và thời hạn cụ thể. Trang này đang được gắn{' '}
        <code>noindex</code>.
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
          Chính sách hoàn tiền (Refund Policy)
        </h1>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">1. Sản phẩm số &amp; Bản dùng thử</h2>
          <p>
            Vì Bot EA, Indicator và Signal là sản phẩm số được cấp quyền trực tiếp qua License Key,
            khách hàng được khuyến nghị kiểm tra kỹ bản dùng thử (nếu có) và trao đổi rõ cấu hình
            với bộ phận kỹ thuật trước khi thanh toán.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">2. Trường hợp được xem xét hoàn tiền</h2>
          <p>
            [Chủ sở hữu điền điều kiện cụ thể: ví dụ lỗi kỹ thuật không thể khắc phục trong X ngày,
            hoặc chưa kích hoạt License Key]. Khi đơn hàng được hoàn tiền, License Key liên kết sẽ
            tự động bị khóa.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">3. Quy trình yêu cầu</h2>
          <p>
            Khách hàng gửi mã đơn hàng và email tài khoản về kênh hỗ trợ chính thức của AllBotHub.
            [Bổ sung email hỗ trợ và thời gian xử lý hoàn tiền].
          </p>
        </section>

        <div className="pt-4 border-t border-slate-100">
          <Link href="/" className="text-sm font-bold text-ocean-600 hover:underline">
            ← Quay lại trang chủ AllBotHub
          </Link>
        </div>
      </div>
    </div>
  );
}
