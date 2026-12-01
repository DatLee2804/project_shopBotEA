import {
  PrismaClient,
  Role,
  Platform,
  ProductType,
  IndicatorCategory,
  SignalCategory,
  SignalRisk,
  BotStatus,
  IndicatorStatus,
  SignalStatus,
  OrderStatus,
} from '@prisma/client';
import * as bcrypt from 'bcrypt';

if (typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile('.env');
  } catch {
    // .env may already be loaded by Prisma CLI
  }
}

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('Password@123', 10);
  const hashedSimpleAdminPass = await bcrypt.hash('123456', 10);

  // Clean existing seed data
  await prisma.review.deleteMany({});
  await prisma.license.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.signal.deleteMany({});
  await prisma.indicator.deleteMany({});
  await prisma.bot.deleteMany({});
  await prisma.user.deleteMany({});

  // 1. Tài khoản Admin chính thức: admin@oceanea.com / Password@123
  const admin = await prisma.user.create({
    data: {
      email: 'admin@oceanea.com',
      password: hashedPassword,
      fullName: 'OceanEA Official Team',
      role: Role.ADMIN,
      balance: 15840.0,
    },
  });

  // 2. Tài khoản Admin test nhanh theo yêu cầu: admin / 123456 & amdin / 123456
  await prisma.user.create({
    data: {
      email: 'admin',
      password: hashedSimpleAdminPass,
      fullName: 'OceanEA Admin',
      role: Role.ADMIN,
      balance: 18490.0,
    },
  });

  await prisma.user.create({
    data: {
      email: 'amdin',
      password: hashedSimpleAdminPass,
      fullName: 'OceanEA Admin',
      role: Role.ADMIN,
      balance: 18490.0,
    },
  });

  // 1 Buyer mẫu: trader@oceanea.com
  const buyer = await prisma.user.create({
    data: {
      email: 'trader@oceanea.com',
      password: hashedPassword,
      fullName: 'John Trader',
      role: Role.BUYER,
      balance: 500.0,
    },
  });

  // =========================================================================
  // PHẦN 1: BẢNG BOT EA (6 Hệ thống Giao dịch Tự động - Expert Advisors)
  // =========================================================================
  const bot1 = await prisma.bot.create({
    data: {
      title: 'OceanGold Scalper Pro XAUUSD',
      slug: 'oceangold-scalper-pro-xauusd',
      shortDesc: 'Scalping vàng siêu tần số trên khung M5 với cơ chế tự động điều chỉnh khối lượng',
      description:
        'OceanGold Scalper Pro XAUUSD là hệ thống giao dịch tự động chuyên biệt cho cặp Vàng (XAUUSD) trên nền tảng MetaTrader 5. Tích hợp thuật toán nhận diện biến động dòng tiền vi mô, tự động cắt lỗ nghiêm ngặt và tối ưu hóa điểm chốt lời động theo sóng giá.',
      price: 149.0,
      platform: Platform.MT5,
      version: '2.1.0',
      fileKey: 'bots/oceangold-scalper-pro/oceangold_v2.1.0.ex5',
      demoFileKey: 'bots/oceangold-scalper-pro/oceangold_demo.ex5',
      thumbnailUrl: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80',
      winRate: 78.5,
      maxDrawdown: 11.2,
      profitFactor: 2.15,
      minDeposit: 500,
      status: BotStatus.APPROVED,
      sellerId: admin.id,
    },
  });

  await prisma.bot.create({
    data: {
      title: 'SkyTrend Grid Master EURUSD',
      slug: 'skytrend-grid-master-eurusd',
      shortDesc: 'Grid trading thông minh với khoảng cách thích ứng và bộ lọc xu hướng đa khung',
      description:
        'SkyTrend Grid Master áp dụng phương pháp lưới lệnh linh hoạt trên EURUSD. Hỗ trợ cả hai nền tảng MT4 và MT5, trang bị thuật toán chống bão giá khi có tin tức mạnh, tính toán tự động Margin Protection.',
      price: 99.0,
      platform: Platform.BOTH,
      version: '3.0.4',
      fileKey: 'bots/skytrend-grid-master/skytrend_v3.0.4.ex5',
      demoFileKey: 'bots/skytrend-grid-master/skytrend_demo.ex5',
      thumbnailUrl: 'https://images.unsplash.com/photo-1642543492481-44e81e3914a7?auto=format&fit=crop&w=600&q=80',
      winRate: 82.0,
      maxDrawdown: 14.8,
      profitFactor: 1.95,
      minDeposit: 1000,
      status: BotStatus.APPROVED,
      sellerId: admin.id,
    },
  });

  await prisma.bot.create({
    data: {
      title: 'BlueWave News Filter EA',
      slug: 'bluewave-news-filter-ea',
      shortDesc: 'Bộ công cụ lọc tin tức kinh tế và quản lý lệnh tự động hoàn toàn miễn phí',
      description:
        'BlueWave News Filter EA giúp trader bảo vệ tài khoản bằng cách tự động đóng lệnh hoặc tạm ngừng hoạt động trước và sau các bản tin kinh tế đỏ (Non-Farm, CPI, FOMC). Dành cho MetaTrader 4.',
      price: 0.0,
      platform: Platform.MT4,
      version: '1.2.0',
      fileKey: 'bots/bluewave-news-filter/bluewave_v1.2.0.ex4',
      demoFileKey: 'bots/bluewave-news-filter/bluewave_demo.ex4',
      thumbnailUrl: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=600&q=80',
      winRate: 68.4,
      maxDrawdown: 8.5,
      profitFactor: 1.82,
      minDeposit: 100,
      status: BotStatus.APPROVED,
      sellerId: admin.id,
    },
  });

  await prisma.bot.create({
    data: {
      title: 'DeepSea Swing GBPJPY',
      slug: 'deepsea-swing-gbpjpy',
      shortDesc: 'Đánh swing trung hạn cặp rồng GBPJPY theo cấu trúc sóng thị trường Wyckoff',
      description:
        'DeepSea Swing khai thác biên độ biến động mạnh của cặp GBPJPY trên khung H4. Tỷ lệ Risk/Reward trung bình 1:3, trailing stop tự động đưa điểm hòa vốn khi giá đi đúng hướng.',
      price: 199.0,
      platform: Platform.MT5,
      version: '2.5.0',
      fileKey: 'bots/deepsea-swing/deepsea_v2.5.0.ex5',
      demoFileKey: 'bots/deepsea-swing/deepsea_demo.ex5',
      thumbnailUrl: 'https://images.unsplash.com/photo-1535320903710-d993d3d77d29?auto=format&fit=crop&w=600&q=80',
      winRate: 74.2,
      maxDrawdown: 9.4,
      profitFactor: 2.38,
      minDeposit: 500,
      status: BotStatus.APPROVED,
      sellerId: admin.id,
    },
  });

  await prisma.bot.create({
    data: {
      title: 'Marine PropFirm Challenge Passer',
      slug: 'marine-propfirm-challenge-passer',
      shortDesc: 'Thuật toán kiểm soát Drawdown cực thấp <5%, chuyên dùng thi quỹ FTMO, MFF',
      description:
        'Được thiết kế chuyên biệt để vượt qua các bài thi tuyển Trader của quỹ Prop Firm. Giới hạn drawdown ngày tối đa 2%, target lợi nhuận đều đặn hàng tuần với cơ chế risk per trade cố định 0.5%.',
      price: 249.0,
      platform: Platform.BOTH,
      version: '4.1.2',
      fileKey: 'bots/marine-propfirm/marine_v4.1.2.ex5',
      demoFileKey: 'bots/marine-propfirm/marine_demo.ex5',
      thumbnailUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80',
      winRate: 81.0,
      maxDrawdown: 4.5,
      profitFactor: 2.65,
      minDeposit: 2000,
      status: BotStatus.APPROVED,
      sellerId: admin.id,
    },
  });

  await prisma.bot.create({
    data: {
      title: 'Coral Reef Hedging System',
      slug: 'coral-reef-hedging-system',
      shortDesc: 'Chiến lược phòng hộ rủi ro đa cặp tiền tương quan âm trên MT4',
      description:
        'Hệ thống Hedging cân bằng rủi ro bằng cách mở các vị thế đối ứng trên các cặp tương quan nghịch như EURUSD và USDCHF. Giảm thiểu biến động vốn và giữ đường cong Equity luôn ổn định.',
      price: 120.0,
      platform: Platform.MT4,
      version: '1.8.0',
      fileKey: 'bots/coral-reef-hedging/coral_v1.8.0.ex4',
      demoFileKey: 'bots/coral-reef-hedging/coral_demo.ex4',
      thumbnailUrl: 'https://images.unsplash.com/photo-1518186285589-2f7649de83e0?auto=format&fit=crop&w=600&q=80',
      winRate: 76.5,
      maxDrawdown: 12.0,
      profitFactor: 1.78,
      minDeposit: 1000,
      status: BotStatus.APPROVED,
      sellerId: admin.id,
    },
  });

  // =========================================================================
  // PHẦN 2: BẢNG INDICATOR (6 Chỉ báo Tín hiệu & Phân tích Kỹ thuật riêng biệt)
  // =========================================================================
  const ind1 = await prisma.indicator.create({
    data: {
      title: 'OceanSMC OrderBlock & FVG Matrix',
      slug: 'oceansmc-orderblock-fvg-matrix',
      shortDesc: 'Tự động vẽ vùng Order Block, Fair Value Gap, BOS/CHoCH chuẩn Smart Money Concept',
      description:
        'Chỉ báo SMC chuyên sâu tự động phát hiện cấu trúc thị trường tổ chức (BOS, CHoCH), vùng thanh khoản (Liquidity Pool) và khối lệnh Order Block còn hiệu lực. Cam kết 100% Non-Repaint sau khi đóng nến, bắn thông báo về điện thoại MT5 và Telegram.',
      price: 79.0,
      platform: Platform.BOTH,
      version: '3.2.0',
      fileKey: 'indicators/oceansmc-matrix/oceansmc_v3.2.0.ex5',
      demoFileKey: 'indicators/oceansmc-matrix/oceansmc_demo.ex5',
      thumbnailUrl: 'https://images.unsplash.com/photo-1642790106117-e829e14a795f?auto=format&fit=crop&w=600&q=80',
      category: IndicatorCategory.SMC_ICT,
      accuracyRate: 86.5,
      isNonRepaint: true,
      hasAlert: true,
      timeframes: 'M5, M15, H1, H4',
      status: IndicatorStatus.APPROVED,
      sellerId: admin.id,
    },
  });

  await prisma.indicator.create({
    data: {
      title: 'AquaPulse Non-Repaint Trend Sniper',
      slug: 'aquapulse-non-repaint-trend-sniper',
      shortDesc: 'Mũi tên tín hiệu Buy/Sell theo dòng tiền xu hướng kèm vạch Entry - SL - TP trực quan',
      description:
        'AquaPulse kết hợp bộ lọc biến động ATR kép và động lượng dòng tiền để phát tín hiệu mũi tên vào lệnh kèm sẵn 3 mốc TP1, TP2, TP3 ngay trên biểu đồ. Tuyệt đối không vẽ lại (100% Non-Repaint).',
      price: 65.0,
      platform: Platform.MT5,
      version: '2.4.1',
      fileKey: 'indicators/aquapulse-sniper/aquapulse_v2.4.1.ex5',
      demoFileKey: 'indicators/aquapulse-sniper/aquapulse_demo.ex5',
      thumbnailUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80',
      category: IndicatorCategory.TREND_SIGNAL,
      accuracyRate: 83.2,
      isNonRepaint: true,
      hasAlert: true,
      timeframes: 'M15, M30, H1',
      status: IndicatorStatus.APPROVED,
      sellerId: admin.id,
    },
  });

  await prisma.indicator.create({
    data: {
      title: 'TidalFlow Institutional Volume Profile',
      slug: 'tidalflow-institutional-volume-profile',
      shortDesc: 'Hiển thị thanh khoản Volume Profile, vùng POC, VAH/VAL và Delta áp lực mua bán thực',
      description:
        'Giúp Trader nhìn xuyên thấu khối lượng khớp lệnh tích lũy tại từng mức giá (Point of Control - POC). Hỗ trợ xác định vùng hỗ trợ/kháng cự cứng của cá mập cho Vàng (XAUUSD), BTCUSD và các cặp Forex chính.',
      price: 89.0,
      platform: Platform.MT5,
      version: '1.9.0',
      fileKey: 'indicators/tidalflow-vp/tidalflow_v1.9.0.ex5',
      demoFileKey: 'indicators/tidalflow-vp/tidalflow_demo.ex5',
      thumbnailUrl: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=600&q=80',
      category: IndicatorCategory.VOLUME_FLOW,
      accuracyRate: 88.0,
      isNonRepaint: true,
      hasAlert: true,
      timeframes: 'M5, M15, H1, D1',
      status: IndicatorStatus.APPROVED,
      sellerId: admin.id,
    },
  });

  await prisma.indicator.create({
    data: {
      title: 'OceanSession Killzone & Liquidity Box',
      slug: 'oceansession-killzone-liquidity-box',
      shortDesc: 'Tự động đóng khung phiên Á - Âu - Mỹ (ICT Killzones) và đánh dấu đỉnh đáy thanh khoản',
      description:
        'Công cụ miễn phí không thể thiếu cho dân đánh phiên London & New York Killzone. Tự động đánh dấu Asian Range High/Low, Prev Day High/Low (PDH/PDL) và cảnh báo khi giá quét râu thanh khoản.',
      price: 0.0,
      platform: Platform.BOTH,
      version: '1.5.0',
      fileKey: 'indicators/oceansession-box/oceansession_v1.5.0.ex4',
      demoFileKey: 'indicators/oceansession-box/oceansession_demo.ex4',
      thumbnailUrl: 'https://images.unsplash.com/photo-1614028674026-a65e31bfd27c?auto=format&fit=crop&w=600&q=80',
      category: IndicatorCategory.SMC_ICT,
      accuracyRate: 80.0,
      isNonRepaint: true,
      hasAlert: true,
      timeframes: 'M1, M5, M15, H1',
      status: IndicatorStatus.APPROVED,
      sellerId: admin.id,
    },
  });

  await prisma.indicator.create({
    data: {
      title: 'GoldDivergence Pro Oscillator XAU',
      slug: 'golddivergence-pro-oscillator-xau',
      shortDesc: 'Phát hiện phân kỳ thường & phân kỳ kín đa chỉ báo (RSI + MACD + MFI) chuyên trị đảo chiều Vàng',
      description:
        'Quét đồng thời 3 tầng động lượng RSI, MACD và dòng tiền MFI để phát hiện sớm cú đảo chiều của XAUUSD. Chỉ báo vẽ đường phân kỳ trực tiếp trên chart và cửa sổ phụ kèm chuông báo.',
      price: 59.0,
      platform: Platform.MT4,
      version: '2.0.2',
      fileKey: 'indicators/golddivergence-pro/golddivergence_v2.0.2.ex4',
      demoFileKey: 'indicators/golddivergence-pro/golddivergence_demo.ex4',
      thumbnailUrl: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=600&q=80',
      category: IndicatorCategory.OSCILLATOR,
      accuracyRate: 81.5,
      isNonRepaint: true,
      hasAlert: true,
      timeframes: 'M5, M15, H1, H4',
      status: IndicatorStatus.APPROVED,
      sellerId: admin.id,
    },
  });

  await prisma.indicator.create({
    data: {
      title: 'Horizon Multi-Timeframe Scanner Dashboard',
      slug: 'horizon-multi-timeframe-scanner-dashboard',
      shortDesc: 'Bảng radar quét 28 cặp tiền & Vàng trên 7 khung giờ từ M5 đến D1 trên cùng 1 màn hình',
      description:
        'Bảng điều khiển tổng hợp sức mạnh tiền tệ (Currency Strength) và đồng thuận xu hướng trên toàn bộ 7 khung thời gian. Click trực tiếp vào tên cặp tiền trên bảng để chuyển biểu đồ ngay lập tức.',
      price: 95.0,
      platform: Platform.BOTH,
      version: '3.1.0',
      fileKey: 'indicators/horizon-mtf-scanner/horizon_v3.1.0.ex5',
      demoFileKey: 'indicators/horizon-mtf-scanner/horizon_demo.ex5',
      thumbnailUrl: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=600&q=80',
      category: IndicatorCategory.MULTI_TIMEFRAME,
      accuracyRate: 85.4,
      isNonRepaint: true,
      hasAlert: true,
      timeframes: 'M5 → MN1 (7 Khung)',
      status: IndicatorStatus.APPROVED,
      sellerId: admin.id,
    },
  });

  // =========================================================================
  // PHẦN 2.5: BẢNG SIGNAL (6 Tín hiệu Giao dịch Thực chiến & Copy Trade)
  // =========================================================================
  const sig1 = await prisma.signal.create({
    data: {
      title: 'OceanAlpha Gold Institutional Live',
      slug: 'oceanalpha-gold-institutional-live',
      shortDesc: 'Tài khoản Live thực chiến XAUUSD +348% sau 52 tuần, sao chép lệnh tự động độ trễ mili-giây',
      description:
        'Tín hiệu giao dịch Vàng (XAUUSD) từ bàn giao dịch chính thức của OceanEA trên tài khoản ECN Raw Spread. Mỗi lệnh đều có Stop Loss cứng tối đa 1.2% Equity, tuyệt đối không gồng lỗ qua tuần, tự động đồng bộ khối lượng theo tỷ lệ vốn tài khoản người copy.',
      price: 39.0,
      platform: Platform.MT5,
      version: 'Live-v3.0',
      fileKey: 'signals/oceanalpha-gold/oceanea_copier_v3.ex5',
      demoFileKey: 'signals/oceanalpha-gold/oceanea_copier_demo.ex5',
      thumbnailUrl: 'https://images.unsplash.com/photo-1640340434855-6084b1f4901c?auto=format&fit=crop&w=600&q=80',
      category: SignalCategory.GOLD_SCALPING,
      growthPercent: 348.5,
      monthlyAvg: 14.6,
      maxDrawdown: 8.4,
      winRate: 79.2,
      profitFactor: 2.54,
      subscribers: 214,
      weeksActive: 52,
      riskLevel: SignalRisk.LOW,
      brokerServer: 'ICMarketsSC-MT5-4',
      minDeposit: 300,
      status: SignalStatus.APPROVED,
      sellerId: admin.id,
    },
  });

  await prisma.signal.create({
    data: {
      title: 'Pacific PropFirm Steady Growth 5%',
      slug: 'pacific-propfirm-steady-growth',
      shortDesc: 'Tín hiệu tăng trưởng bền vững chuyên nuôi tài khoản quỹ FTMO & The5ers với Max DD chỉ 3.8%',
      description:
        'Chiến lược Swing kết hợp Intraday trên EURUSD, GBPUSD và XAUUSD với kỷ luật quản lý rủi ro chuẩn tổ chức. Giới hạn tối đa 2 lệnh cùng lúc, rủi ro 0.4%/lệnh giúp tài khoản quỹ tăng trưởng đều 5-8%/tháng.',
      price: 49.0,
      platform: Platform.BOTH,
      version: 'Live-v2.4',
      fileKey: 'signals/pacific-propfirm/oceanea_copier_v2.4.ex5',
      demoFileKey: 'signals/pacific-propfirm/oceanea_copier_demo.ex5',
      thumbnailUrl: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=600&q=80',
      category: SignalCategory.PROPFIRM_SAFE,
      growthPercent: 186.2,
      monthlyAvg: 7.8,
      maxDrawdown: 3.8,
      winRate: 83.5,
      profitFactor: 2.88,
      subscribers: 329,
      weeksActive: 64,
      riskLevel: SignalRisk.LOW,
      brokerServer: 'FTMO-Server3',
      minDeposit: 500,
      status: SignalStatus.APPROVED,
      sellerId: admin.id,
    },
  });

  await prisma.signal.create({
    data: {
      title: 'Atlantic Major Forex Swing Master',
      slug: 'atlantic-major-forex-swing-master',
      shortDesc: 'Tín hiệu đánh sóng H4/D1 các cặp tiền chính G7, giữ lệnh 1-3 ngày, không lo trượt giá sàn',
      description:
        'Phù hợp với mọi loại tài khoản Standard và ECN nhờ biên độ chốt lời rộng 80-180 pips/lệnh nên không bị ảnh hưởng bởi chênh lệch Spread giữa các sàn. Tự động copy 24/5 qua EA Copier hoặc MQL5 Signals.',
      price: 30.0,
      platform: Platform.BOTH,
      version: 'Live-v1.9',
      fileKey: 'signals/atlantic-swing/oceanea_copier_v1.9.ex4',
      demoFileKey: 'signals/atlantic-swing/oceanea_copier_demo.ex4',
      thumbnailUrl: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80',
      category: SignalCategory.SWING_FOREX,
      growthPercent: 224.0,
      monthlyAvg: 10.2,
      maxDrawdown: 10.5,
      winRate: 74.8,
      profitFactor: 2.21,
      subscribers: 142,
      weeksActive: 45,
      riskLevel: SignalRisk.LOW,
      brokerServer: 'Exness-MT5Real9',
      minDeposit: 200,
      status: SignalStatus.APPROVED,
      sellerId: admin.id,
    },
  });

  await prisma.signal.create({
    data: {
      title: 'Tokyo-London Session Breakout Free',
      slug: 'tokyo-london-session-breakout-free',
      shortDesc: 'Tín hiệu cộng đồng miễn phí săn nhịp bứt phá đầu phiên Âu trên GBPUSD & EURJPY',
      description:
        'Kênh tín hiệu miễn phí từ OceanEA giúp khách hàng mới trải nghiệm tốc độ sao chép lệnh tự động của hệ thống OceanEA Copier trước khi nâng cấp lên các kênh VIP.',
      price: 0.0,
      platform: Platform.MT4,
      version: 'Live-v1.2',
      fileKey: 'signals/tokyo-london-free/oceanea_copier_free.ex4',
      demoFileKey: 'signals/tokyo-london-free/oceanea_copier_demo.ex4',
      thumbnailUrl: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=600&q=80',
      category: SignalCategory.DAY_TRADING,
      growthPercent: 94.5,
      monthlyAvg: 6.4,
      maxDrawdown: 11.2,
      winRate: 71.0,
      profitFactor: 1.85,
      subscribers: 485,
      weeksActive: 30,
      riskLevel: SignalRisk.MEDIUM,
      brokerServer: 'XMGlobal-MT4-2',
      minDeposit: 100,
      status: SignalStatus.APPROVED,
      sellerId: admin.id,
    },
  });

  await prisma.signal.create({
    data: {
      title: 'Nasdaq100 & BTC Momentum Pulse',
      slug: 'nasdaq100-btc-momentum-pulse',
      shortDesc: 'Tín hiệu chuyên đánh chỉ số Mỹ US100 (Nasdaq) và Bitcoin phiên Mỹ với biên lợi nhuận cao',
      description:
        'Tập trung giao dịch 2 tiếng đầu phiên New York (20:30 - 22:30 giờ VN) khi thanh khoản US100 và BTCUSD bùng nổ mạnh nhất. Sử dụng Trailing Stop dương khóa lợi nhuận tức thì.',
      price: 45.0,
      platform: Platform.MT5,
      version: 'Live-v2.1',
      fileKey: 'signals/nasdaq-btc-pulse/oceanea_copier_v2.1.ex5',
      demoFileKey: 'signals/nasdaq-btc-pulse/oceanea_copier_demo.ex5',
      thumbnailUrl: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=600&q=80',
      category: SignalCategory.CRYPTO_INDEX,
      growthPercent: 412.8,
      monthlyAvg: 18.5,
      maxDrawdown: 15.6,
      winRate: 76.4,
      profitFactor: 2.32,
      subscribers: 168,
      weeksActive: 38,
      riskLevel: SignalRisk.MEDIUM,
      brokerServer: 'Pepperstone-MT5-Live01',
      minDeposit: 300,
      status: SignalStatus.APPROVED,
      sellerId: admin.id,
    },
  });

  await prisma.signal.create({
    data: {
      title: 'Poseidon High-Yield Gold Blitz',
      slug: 'poseidon-high-yield-gold-blitz',
      shortDesc: 'Tín hiệu lướt sóng ngắn XAUUSD tần suất cao dành cho nhà đầu tư ưa thích tăng trưởng mạnh',
      description:
        'Chiến lược Intraday Scalping đa phiên Á - Âu - Mỹ trên XAUUSD. Khuyến nghị rút lãi định kỳ hàng tuần để bảo toàn vốn gốc và tối ưu lãi kép.',
      price: 55.0,
      platform: Platform.MT5,
      version: 'Live-v2.8',
      fileKey: 'signals/poseidon-blitz/oceanea_copier_v2.8.ex5',
      demoFileKey: 'signals/poseidon-blitz/oceanea_copier_demo.ex5',
      thumbnailUrl: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=600&q=80',
      category: SignalCategory.GOLD_SCALPING,
      growthPercent: 528.4,
      monthlyAvg: 24.2,
      maxDrawdown: 19.4,
      winRate: 77.9,
      profitFactor: 2.18,
      subscribers: 195,
      weeksActive: 41,
      riskLevel: SignalRisk.HIGH,
      brokerServer: 'Exness-MT5Real15',
      minDeposit: 500,
      status: SignalStatus.APPROVED,
      sellerId: admin.id,
    },
  });

  // =========================================================================
  // PHẦN 3: ORDER & LICENSE MẪU CHO CẢ BOT EA, INDICATOR VÀ SIGNAL
  // =========================================================================
  await prisma.order.create({
    data: {
      userId: buyer.id,
      productType: ProductType.BOT_EA,
      botId: bot1.id,
      amount: 149.0,
      status: OrderStatus.COMPLETED,
      paymentMethod: 'VIETQR',
      transactionId: 'TXN-EA-DEMO-2026-001',
    },
  });

  await prisma.license.create({
    data: {
      licenseKey: 'EA-DEMO-2026-8888',
      userId: buyer.id,
      productType: ProductType.BOT_EA,
      botId: bot1.id,
      mtAccountNo: '21008899',
      resetCount: 0,
      isActive: true,
      expiresAt: null,
    },
  });

  await prisma.order.create({
    data: {
      userId: buyer.id,
      productType: ProductType.INDICATOR,
      indicatorId: ind1.id,
      amount: 79.0,
      status: OrderStatus.COMPLETED,
      paymentMethod: 'VIETQR',
      transactionId: 'TXN-IND-DEMO-2026-002',
    },
  });

  await prisma.license.create({
    data: {
      licenseKey: 'IND-DEMO-2026-9999',
      userId: buyer.id,
      productType: ProductType.INDICATOR,
      indicatorId: ind1.id,
      mtAccountNo: '21008899',
      resetCount: 0,
      isActive: true,
      expiresAt: null,
    },
  });

  await prisma.review.create({
    data: {
      userId: buyer.id,
      productType: ProductType.BOT_EA,
      botId: bot1.id,
      rating: 5,
      comment: 'Bot chạy rất mượt trên VPS XM, lợi nhuận tuần đầu đạt 4.2% đúng như kỳ vọng!',
    },
  });

  await prisma.review.create({
    data: {
      userId: buyer.id,
      productType: ProductType.INDICATOR,
      indicatorId: ind1.id,
      rating: 5,
      comment: 'Chỉ báo SMC vẽ vùng Order Block & FVG cực chuẩn, không hề vẽ lại, báo Telegram siêu nhạy!',
    },
  });

  await prisma.order.create({
    data: {
      userId: buyer.id,
      productType: ProductType.SIGNAL,
      signalId: sig1.id,
      amount: 39.0,
      status: OrderStatus.COMPLETED,
      paymentMethod: 'VIETQR',
      transactionId: 'TXN-SIG-DEMO-2026-003',
    },
  });

  await prisma.license.create({
    data: {
      licenseKey: 'SIG-DEMO-2026-7777',
      userId: buyer.id,
      productType: ProductType.SIGNAL,
      signalId: sig1.id,
      mtAccountNo: '21008899',
      resetCount: 0,
      isActive: true,
      expiresAt: new Date('2027-12-31T23:59:59Z'),
    },
  });

  await prisma.review.create({
    data: {
      userId: buyer.id,
      productType: ProductType.SIGNAL,
      signalId: sig1.id,
      rating: 5,
      comment: 'Copy tín hiệu rất sát tài khoản gốc, lệnh khớp dưới 100ms, lợi nhuận tháng vừa rồi đạt +13.8%!',
    },
  });

  console.log('OceanEA seed completed successfully!');
  console.log('Seeded 6 Bot EAs (Bot), 6 Indicators (Indicator) & 6 Signals (Signal).');
  console.log('Sample Keys: EA-DEMO-2026-8888 | IND-DEMO-2026-9999 | SIG-DEMO-2026-7777');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
