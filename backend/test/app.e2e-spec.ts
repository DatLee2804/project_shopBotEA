import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import * as bcrypt from 'bcrypt';
import { LicensePlan, Platform, ProductType, Role } from '@prisma/client';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { configureApp } from '../src/bootstrap.config';
import { OrdersService } from '../src/modules/orders/orders.service';
import { LicensesService } from '../src/modules/licenses/licenses.service';

describe('AllBotHub Production Readiness (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let ordersService: OrdersService;
  let licensesService: LicensesService;

  let adminToken: string;
  let buyerToken: string;
  let adminUserId: string;
  let buyerUserId: string;
  let buyerEmail: string;
  let paidBotId: string;
  let freeBotId: string;

  beforeAll(async () => {
    process.env.JWT_ACCESS_SECRET =
      process.env.JWT_ACCESS_SECRET || 'test-access-secret-key-0123456789';
    process.env.JWT_REFRESH_SECRET =
      process.env.JWT_REFRESH_SECRET || 'test-refresh-secret-key-0123456789';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();

    prisma = app.get(PrismaService);
    ordersService = app.get(OrdersService);
    licensesService = app.get(LicensesService);

    // Clean test DB tables
    await prisma.rateLimitBucket.deleteMany({});
    await prisma.review.deleteMany({});
    await prisma.license.deleteMany({});
    await prisma.order.deleteMany({});
    await prisma.contactRequest.deleteMany({});
    await prisma.signal.deleteMany({});
    await prisma.indicator.deleteMany({});
    await prisma.bot.deleteMany({});
    await prisma.user.deleteMany({});

    const testPass = 'StrongPass!987';
    const hash = await bcrypt.hash(testPass, 10);

    const admin = await prisma.user.create({
      data: {
        email: 'admin-e2e@allbothub.test',
        password: hash,
        fullName: 'Admin E2E',
        role: Role.ADMIN,
        balance: 0,
      },
    });
    adminUserId = admin.id;

    buyerEmail = 'buyer-e2e@allbothub.test';
    const buyer = await prisma.user.create({
      data: {
        email: buyerEmail,
        password: hash,
        fullName: 'Buyer E2E',
        role: Role.BUYER,
        balance: 0,
      },
    });
    buyerUserId = buyer.id;

    const paidBot = await prisma.bot.create({
      data: {
        title: 'E2E Paid Gold Bot',
        slug: 'e2e-paid-gold-bot',
        shortDesc: 'Test paid bot',
        description: 'Test paid bot description',
        price: 150,
        platform: Platform.MT5,
        version: '1.0.0',
        fileKey: 'bots/e2e/paid.ex5',
        status: 'APPROVED',
        sellerId: admin.id,
      },
    });
    paidBotId = paidBot.id;

    const freeBot = await prisma.bot.create({
      data: {
        title: 'E2E Free Bot',
        slug: 'e2e-free-bot',
        shortDesc: 'Test free bot',
        description: 'Test free bot description',
        price: 0,
        platform: Platform.MT4,
        version: '1.0.0',
        fileKey: 'bots/e2e/free.ex4',
        status: 'APPROVED',
        sellerId: admin.id,
      },
    });
    freeBotId = freeBot.id;

    const adminLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: admin.email, password: testPass })
      .expect(201);
    adminToken = adminLogin.body.data.accessToken;

    const buyerLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: buyer.email, password: testPass })
      .expect(201);
    buyerToken = buyerLogin.body.data.accessToken;
  }, 30000);

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('GET /api/v1 and /api/v1/health respond 200', async () => {
    await request(app.getHttpServer()).get('/api/v1').expect(200);
    const res = await request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.database).toBe('connected');
  });

  it('A5 & A6: removed webhook and upgrade-to-seller endpoints return 404', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/orders/webhook')
      .send({ orderId: 'fake', status: 'SUCCESS' })
      .expect(404);

    await request(app.getHttpServer())
      .patch('/api/v1/users/upgrade-to-seller')
      .set('Authorization', `Bearer ${buyerToken}`)
      .expect(404);
  });

  it('A6: regular buyer gets 403 on manual order, bot price update, and inquiries list', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/orders/manual')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        email: buyerEmail,
        productType: ProductType.BOT_EA,
        productId: paidBotId,
        plan: LicensePlan.MONTHLY_1,
        amount: 50,
      })
      .expect(403);

    await request(app.getHttpServer())
      .patch(`/api/v1/bots/${paidBotId}`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ price: 1 })
      .expect(403);

    await request(app.getHttpServer())
      .get('/api/v1/inquiries')
      .set('Authorization', `Bearer ${buyerToken}`)
      .expect(403);
  });

  it('A1: paid bot checkout creates PENDING order, no license, and blocks download (403)', async () => {
    const first = await request(app.getHttpServer())
      .post('/api/v1/orders/checkout')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        productType: ProductType.BOT_EA,
        botId: paidBotId,
        paymentMethod: 'VIETQR',
      })
      .expect(201);

    expect(first.body.data.order.status).toBe('PENDING');
    expect(first.body.data.license).toBeNull();

    // Repeated checkout returns existing PENDING order
    const second = await request(app.getHttpServer())
      .post('/api/v1/orders/checkout')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        productType: ProductType.BOT_EA,
        botId: paidBotId,
        paymentMethod: 'VIETQR',
      })
      .expect(201);
    expect(second.body.data.order.id).toBe(first.body.data.order.id);

    // Download blocked because no active license
    await request(app.getHttpServer())
      .get(`/api/v1/orders/${paidBotId}/download`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .expect(403);
  });

  it('A1: free bot checkout completes immediately and issues license', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/orders/checkout')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        productType: ProductType.BOT_EA,
        botId: freeBotId,
        paymentMethod: 'FREE',
      })
      .expect(201);

    expect(res.body.data.order.status).toBe('COMPLETED');
    expect(res.body.data.license.licenseKey).toBeTruthy();
  });

  it('A2: completing the same order twice and concurrently creates exactly 1 license and increments balance once', async () => {
    const pendingOrder = await prisma.order.findFirstOrThrow({
      where: { userId: buyerUserId, botId: paidBotId, status: 'PENDING' },
    });

    const beforeAdmin = await prisma.user.findUniqueOrThrow({
      where: { id: adminUserId },
    });

    // Fire 3 concurrent completion calls
    await Promise.all([
      ordersService.completeOrder(pendingOrder.id),
      ordersService.completeOrder(pendingOrder.id),
      request(app.getHttpServer())
        .patch(`/api/v1/orders/${pendingOrder.id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'COMPLETED' }),
    ]);

    const licenses = await prisma.license.findMany({
      where: { orderId: pendingOrder.id },
    });
    expect(licenses).toHaveLength(1);

    const afterAdmin = await prisma.user.findUniqueOrThrow({
      where: { id: adminUserId },
    });
    expect(Number(afterAdmin.balance) - Number(beforeAdmin.balance)).toBe(150);

    // Refunding twice locks license and deducts balance only once
    await Promise.all([
      ordersService.refundOrder(pendingOrder.id),
      ordersService.refundOrder(pendingOrder.id),
    ]);
    const refundedLic = await prisma.license.findUniqueOrThrow({
      where: { orderId: pendingOrder.id },
    });
    expect(refundedLic.isActive).toBe(false);

    const afterRefundAdmin = await prisma.user.findUniqueOrThrow({
      where: { id: adminUserId },
    });
    expect(Number(afterRefundAdmin.balance)).toBe(Number(beforeAdmin.balance));
  });

  it('A3, A4, A7, A8: manual 1-month order -> expiresAt, verify checks, expired rejection, monthly reset', async () => {
    const manualRes = await request(app.getHttpServer())
      .post('/api/v1/orders/manual')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        email: buyerEmail,
        productType: ProductType.BOT_EA,
        productId: paidBotId,
        plan: LicensePlan.MONTHLY_1,
        amount: 49,
      })
      .expect(201);

    const manualOrderId = manualRes.body.data.id;
    expect(manualRes.body.data.status).toBe('PENDING');

    const confirmRes = await request(app.getHttpServer())
      .patch(`/api/v1/orders/${manualOrderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'COMPLETED' })
      .expect(200);

    const license = confirmRes.body.data.license;
    expect(license).toBeTruthy();
    expect(license.expiresAt).toBeTruthy();

    // A7: Missing MT account -> 400
    await request(app.getHttpServer())
      .post('/api/v1/licenses/verify')
      .send({ licenseKey: license.licenseKey, botId: paidBotId })
      .expect(400);

    // A7: Missing productId -> 400
    await request(app.getHttpServer())
      .post('/api/v1/licenses/verify')
      .send({ licenseKey: license.licenseKey, accountNumber: '10001' })
      .expect(400);

    // A7: Valid first bind succeeds and returns expiresAt
    const verifyOk = await request(app.getHttpServer())
      .post('/api/v1/licenses/verify')
      .send({
        licenseKey: license.licenseKey,
        accountNumber: '10001',
        botId: paidBotId,
      })
      .expect(201);
    expect(verifyOk.body.data.valid).toBe(true);
    expect(verifyOk.body.data.mtAccountNo).toBe('10001');
    expect(verifyOk.body.data.expiresAt).toBeTruthy();

    // A7: Wrong MT account -> 403
    await request(app.getHttpServer())
      .post('/api/v1/licenses/verify')
      .send({
        licenseKey: license.licenseKey,
        accountNumber: '99999',
        botId: paidBotId,
      })
      .expect(403);

    // A8: Reset 1st & 2nd time in month succeed; 3rd fails (400); next month succeeds again
    const janDate = new Date('2026-01-15T10:00:00Z');
    const febDate = new Date('2026-02-02T10:00:00Z');
    await licensesService.resetAccount(license.id, buyerUserId, janDate);
    await licensesService.resetAccount(license.id, buyerUserId, janDate);
    await expect(
      licensesService.resetAccount(license.id, buyerUserId, janDate),
    ).rejects.toMatchObject({ status: 400 });

    const nextMonthReset = await licensesService.resetAccount(
      license.id,
      buyerUserId,
      febDate,
    );
    expect(nextMonthReset.data.resetCount).toBe(1);
    expect(nextMonthReset.data.lastResetMonth).toBe('2026-02');

    // A4: Expired license is rejected by verify and download
    await prisma.license.update({
      where: { id: license.id },
      data: { expiresAt: new Date(Date.now() - 60_000) },
    });

    await request(app.getHttpServer())
      .post('/api/v1/licenses/verify')
      .send({
        licenseKey: license.licenseKey,
        accountNumber: '10001',
        botId: paidBotId,
      })
      .expect(403);

    await request(app.getHttpServer())
      .get(`/api/v1/orders/${paidBotId}/download`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .expect(403);
  });
});
