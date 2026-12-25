---

### File: `docs/08_LOCAL_MIGRATION_SEED.md`
```markdown
# 08_LOCAL_MIGRATION_SEED.md - KHỞI TẠO DATABASE & DỮ LIỆU MẪU

## 1. Quy trình chạy Migration
Khi khởi tạo dự án ở môi trường Local, AI Agent chạy tuần tự:
```bash
cd backend
npx prisma generate
npx prisma migrate dev --name init_ea_marketplace
npx prisma db seed

2. Yêu cầu file `backend/prisma/seed.ts` (CHỈ dùng cho database local, không chạy trên production):
- Từ chối chạy nếu `NODE_ENV=production`.
- Đọc email và mật khẩu admin từ biến môi trường `SEED_ADMIN_EMAIL` và `SEED_ADMIN_PASSWORD` (không ghi sẵn mật khẩu trong code).
- Để tạo hoặc đổi mật khẩu tài khoản Admin trên môi trường đã có dữ liệu mà không xóa bảng, dùng script riêng:
  `ADMIN_EMAIL=<email> ADMIN_PASSWORD=<strong-password> npm run admin:set`