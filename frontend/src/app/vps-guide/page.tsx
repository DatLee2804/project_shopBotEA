import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Hướng dẫn cài đặt VPS & MT4/MT5 — AllBotHub',
  description:
    'Hướng dẫn từng bước cài đặt Bot EA, Indicator trên VPS Windows và MetaTrader 4 / MetaTrader 5.',
};

export default function VpsGuidePage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div>
          <span className="inline-block text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-ocean-50 text-ocean-700 border border-ocean-200 mb-3">
            Tài liệu kỹ thuật
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Hướng dẫn cài đặt VPS &amp; chạy Bot EA / Indicator MT4/MT5
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            Áp dụng cho tất cả Bot EA, Indicator và EA Copier được tải từ kho License của AllBotHub.
          </p>
        </div>

        <ol className="space-y-4 text-sm text-slate-700 leading-relaxed list-decimal pl-5">
          <li>
            <strong className="text-slate-900">Chọn VPS gần máy chủ sàn:</strong> Ưu tiên VPS
            Windows đặt tại Singapore, London hoặc New York để ping tới broker thấp nhất và duy trì
            hoạt động 24/5.
          </li>
          <li>
            <strong className="text-slate-900">Tải file cài đặt từ Kho License:</strong> Đăng nhập
            AllBotHub → vào mục <strong>Kho License</strong> → tải file <code>.ex4</code> (MT4) hoặc{' '}
            <code>.ex5</code> (MT5) và sao chép mã License Key.
          </li>
          <li>
            <strong className="text-slate-900">Chép file vào đúng thư mục MetaTrader:</strong> Mở
            MT4/MT5 → chọn <strong>File → Open Data Folder</strong> → vào <code>MQL4/5/Experts</code>{' '}
            (cho Bot EA / Signal Copier) hoặc <code>MQL4/5/Indicators</code> (cho Indicator) → dán
            file và khởi động lại hoặc bấm Refresh ở khung Navigator.
          </li>
          <li>
            <strong className="text-slate-900">Bật Algo Trading &amp; WebRequest:</strong> Vào{' '}
            <strong>Tools → Options → Expert Advisors</strong>, tích chọn{' '}
            <em>Allow Algorithmic Trading</em> và <em>Allow WebRequest for listed URL</em> theo
            hướng dẫn đi kèm sản phẩm.
          </li>
          <li>
            <strong className="text-slate-900">Nhập License Key &amp; Kiểm tra trên Demo trước:</strong>{' '}
            Kéo Bot/Indicator vào biểu đồ đúng cặp tiền và khung thời gian khuyến nghị, dán License
            Key vào mục Inputs. Nên chạy thử trên tài khoản Demo trước khi áp dụng trên tài khoản
            Live.
          </li>
        </ol>

        <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-4 text-sm">
          <Link href="/dashboard/licenses" className="font-bold text-ocean-600 hover:underline">
            Đi tới Kho License của tôi →
          </Link>
          <Link href="/" className="font-semibold text-slate-600 hover:underline">
            ← Quay lại cửa hàng
          </Link>
        </div>
      </div>
    </div>
  );
}
