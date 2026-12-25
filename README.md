# AllBotHub Official Store — Bot EA, Indicator & Signal Marketplace

Hệ thống cửa hàng trực tuyến chính thức chuyên bán và cho thuê **Bot EA (Expert Advisors)**, **Custom Indicators** và **Trading Signals** cho nền tảng MetaTrader 4 (MT4) / MetaTrader 5 (MT5), tích hợp quản lý và xác thực License Key tự động.

## Cấu trúc dự án

- `backend/` — NestJS 11 + Prisma ORM + PostgreSQL + JWT Auth + License Key Verification API
- `frontend/` — Next.js 14 (App Router) + TypeScript + TailwindCSS + Zustand
- `docs/` — Tài liệu thiết kế kiến trúc, API, Database Schema và hướng dẫn triển khai

## Khởi chạy môi trường Local

### 1. Backend (`http://localhost:4000`)

```bash
cd backend
cp .env.example .env
# Cập nhật DATABASE_URL, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET trong .env
npm install
npm run db:deploy
# Tạo hoặc cập nhật tài khoản Admin (không xóa dữ liệu):
# ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run admin:set
npm run start:dev
```

- **REST API Base URL:** `http://localhost:4000/api/v1`
- **Swagger UI (chỉ bật ở môi trường non-production):** `http://localhost:4000/api/docs`

### 2. Frontend (`http://localhost:3000`)

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```


