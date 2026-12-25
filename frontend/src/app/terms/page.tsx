import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Điều khoản dịch vụ — AllBotHub',
  description: 'Khung điều khoản dịch vụ của AllBotHub (đang chờ phê duyệt nội dung chính thức).',
  robots: { index: false, follow: false },
};

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900">
        <strong>[CHỜ DUYỆT NỘI DUNG]</strong> Đây là khung Điều khoản dịch vụ mẫu chờ chủ sở hữu
        AllBotHub điền đầy đủ thông tin pháp lý và phê duyệt. Trang này đang được gắn{' '}
        <code>noindex</code> để Google không lập chỉ mục trước khi hoàn thiện.
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
          Điều khoản dịch vụ (Terms of Service)
        </h1>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">1. Phạm vi dịch vụ</h2>
          <p>
            AllBotHub cung cấp phần mềm hỗ trợ giao dịch (Bot EA, Indicator) và dịch vụ tín hiệu
            giao dịch (Signal) cho nền tảng MetaTrader 4 / MetaTrader 5. [Bổ sung tên pháp nhân,
            địa chỉ và thông tin liên hệ chính thức].
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">2. Bản quyền &amp; License Key</h2>
          <p>
            Mỗi License Key được cấp cho tài khoản MT4/MT5 theo đúng thời hạn gói mua/thuê. Nghiêm
            cấm chia sẻ, giải mã hoặc phân phối lại file thực thi (.ex4/.ex5) cho bên thứ ba.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-bold text-slate-900">3. Cảnh báo rủi ro</h2>
          <p>
            Giao dịch ngoại hối, vàng, chỉ số và CFD sử dụng đòn bẩy có mức độ rủi ro cao và có thể
            dẫn đến mất toàn bộ vốn đầu tư. Kết quả quá khứ không đảm bảo lợi nhuận tương lai.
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
