import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import { CheckoutDto } from './dto/checkout.dto';
import { ManualOrderDto } from './dto/manual-order.dto';
import * as crypto from 'crypto';
import { Decimal } from '@prisma/client/runtime/library';
import { LicensePlan, OrderStatus, ProductType } from '@prisma/client';

@Injectable()
export class OrdersService {
  constructor(
    private prisma: PrismaService,
    private storageService: StorageService,
  ) {}

  async checkout(dto: CheckoutDto, userId: string) {
    const now = new Date();
    const isSignal =
      dto.productType === ProductType.SIGNAL ||
      Boolean(dto.signalId && !dto.botId && !dto.indicatorId);
    const isIndicator =
      !isSignal &&
      (dto.productType === ProductType.INDICATOR ||
        Boolean(dto.indicatorId && !dto.botId));

    let productType: ProductType;
    let productId: string;
    let price: Decimal;
    let plan: LicensePlan;
    let durationMonths: number | null;
    let txnPrefix: string;

    if (isSignal) {
      if (!dto.signalId) {
        throw new HttpException(
          { errorCode: 'SIG_001', message: 'Thiếu mã sản phẩm Signal cần đăng ký' },
          HttpStatus.BAD_REQUEST,
        );
      }
      const signal = await this.prisma.signal.findUnique({
        where: { id: dto.signalId },
      });
      if (!signal) {
        throw new HttpException(
          { errorCode: 'SIG_001', message: 'Không tìm thấy kênh Tín hiệu (Signal) yêu cầu' },
          HttpStatus.NOT_FOUND,
        );
      }
      if (signal.status !== 'APPROVED') {
        throw new HttpException(
          { errorCode: 'SIG_003', message: 'Kênh Signal chưa được công khai nên không thể giao dịch' },
          HttpStatus.FORBIDDEN,
        );
      }
      productType = ProductType.SIGNAL;
      productId = signal.id;
      price = signal.price;
      plan = LicensePlan.MONTHLY_1;
      durationMonths = 1;
      txnPrefix = 'TXN-SIG';
    } else if (isIndicator) {
      if (!dto.indicatorId) {
        throw new HttpException(
          { errorCode: 'IND_001', message: 'Thiếu mã sản phẩm Indicator cần mua' },
          HttpStatus.BAD_REQUEST,
        );
      }
      const indicator = await this.prisma.indicator.findUnique({
        where: { id: dto.indicatorId },
      });
      if (!indicator) {
        throw new HttpException(
          { errorCode: 'IND_001', message: 'Không tìm thấy Indicator yêu cầu' },
          HttpStatus.NOT_FOUND,
        );
      }
      if (indicator.status !== 'APPROVED') {
        throw new HttpException(
          { errorCode: 'IND_003', message: 'Indicator chưa được công khai nên không thể giao dịch' },
          HttpStatus.FORBIDDEN,
        );
      }
      productType = ProductType.INDICATOR;
      productId = indicator.id;
      price = indicator.price;
      plan = LicensePlan.LIFETIME;
      durationMonths = null;
      txnPrefix = 'TXN-IND';
    } else {
      if (!dto.botId) {
        throw new HttpException(
          { errorCode: 'BOT_001', message: 'Thiếu mã sản phẩm Bot EA cần mua' },
          HttpStatus.BAD_REQUEST,
        );
      }
      const bot = await this.prisma.bot.findUnique({
        where: { id: dto.botId },
      });
      if (!bot) {
        throw new HttpException(
          { errorCode: 'BOT_001', message: 'Không tìm thấy Bot EA yêu cầu' },
          HttpStatus.NOT_FOUND,
        );
      }
      if (bot.status !== 'APPROVED') {
        throw new HttpException(
          { errorCode: 'BOT_003', message: 'Bot chưa được Admin phê duyệt nên không thể giao dịch' },
          HttpStatus.FORBIDDEN,
        );
      }
      productType = ProductType.BOT_EA;
      productId = bot.id;
      price = bot.price;
      plan = LicensePlan.LIFETIME;
      durationMonths = null;
      txnPrefix = 'TXN-EA';
    }

    const productWhere = this.buildProductFilter(productType, productId);

    // Chỉ coi là đã sở hữu khi license đang active VÀ chưa hết hạn
    const activeLicense = await this.prisma.license.findFirst({
      where: {
        userId,
        isActive: true,
        ...productWhere,
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
    });

    if (activeLicense) {
      throw new HttpException(
        { errorCode: 'ORD_001', message: 'Bạn đang sở hữu bản quyền còn hiệu lực cho sản phẩm này' },
        HttpStatus.BAD_REQUEST,
      );
    }

    const numericPrice = Number(price);

    // Sản phẩm có phí: chỉ tạo đơn PENDING (hoặc trả lại đơn PENDING sẵn có), không cộng tiền, không cấp license
    if (numericPrice > 0) {
      const existingPending = await this.prisma.order.findFirst({
        where: {
          userId,
          status: OrderStatus.PENDING,
          productType,
          ...productWhere,
        },
        orderBy: { createdAt: 'desc' },
      });

      if (existingPending) {
        return {
          success: true,
          data: { order: existingPending, license: null },
        };
      }

      const order = await this.prisma.order.create({
        data: {
          userId,
          productType,
          ...productWhere,
          amount: price,
          plan,
          durationMonths,
          paymentMethod: dto.paymentMethod,
          status: OrderStatus.PENDING,
          transactionId: `${txnPrefix}-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
        },
      });

      return {
        success: true,
        data: { order, license: null },
      };
    }

    // Sản phẩm miễn phí (giá = 0): tạo đơn PENDING rồi hoàn tất và cấp license ngay trong luồng dùng chung
    const freeOrder = await this.prisma.order.create({
      data: {
        userId,
        productType,
        ...productWhere,
        amount: new Decimal(0),
        plan,
        durationMonths,
        paymentMethod: dto.paymentMethod || 'FREE',
        status: OrderStatus.PENDING,
        transactionId: `${txnPrefix}-FREE-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      },
    });

    const completed = await this.completeOrder(freeOrder.id);
    return {
      success: true,
      data: { order: completed.order, license: completed.license },
    };
  }

  async createManualOrder(dto: ManualOrderDto) {
    const normalizedEmail = dto.email.trim();
    const user = await this.prisma.user.findFirst({
      where: {
        email: { equals: normalizedEmail, mode: 'insensitive' },
      },
    });

    if (!user) {
      throw new HttpException(
        {
          errorCode: 'ORD_005',
          message:
            'Khách hàng chưa có tài khoản với email này. Vui lòng yêu cầu khách đăng ký tài khoản trước.',
        },
        HttpStatus.NOT_FOUND,
      );
    }

    if (dto.productType === ProductType.BOT_EA) {
      const bot = await this.prisma.bot.findUnique({ where: { id: dto.productId } });
      if (!bot) {
        throw new HttpException(
          { errorCode: 'BOT_001', message: 'Không tìm thấy Bot EA yêu cầu' },
          HttpStatus.NOT_FOUND,
        );
      }
    } else if (dto.productType === ProductType.INDICATOR) {
      const indicator = await this.prisma.indicator.findUnique({ where: { id: dto.productId } });
      if (!indicator) {
        throw new HttpException(
          { errorCode: 'IND_001', message: 'Không tìm thấy Indicator yêu cầu' },
          HttpStatus.NOT_FOUND,
        );
      }
    } else if (dto.productType === ProductType.SIGNAL) {
      const signal = await this.prisma.signal.findUnique({ where: { id: dto.productId } });
      if (!signal) {
        throw new HttpException(
          { errorCode: 'SIG_001', message: 'Không tìm thấy Signal yêu cầu' },
          HttpStatus.NOT_FOUND,
        );
      }
    }

    const durationMonths = this.getPlanDurationMonths(dto.plan);
    const productWhere = this.buildProductFilter(dto.productType, dto.productId);

    const order = await this.prisma.order.create({
      data: {
        userId: user.id,
        productType: dto.productType,
        ...productWhere,
        amount: new Decimal(Number(dto.amount).toFixed(2)),
        plan: dto.plan,
        durationMonths,
        paymentMethod: dto.paymentMethod || 'MANUAL',
        status: OrderStatus.PENDING,
        transactionId: `MANUAL-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      },
      include: {
        user: { select: { id: true, fullName: true, email: true } },
        bot: { select: { id: true, title: true, slug: true, platform: true } },
        indicator: { select: { id: true, title: true, slug: true, platform: true } },
        signal: { select: { id: true, title: true, slug: true, platform: true } },
      },
    });

    return { success: true, data: order };
  }

  /**
   * Hàm dùng chung hoàn tất đơn hàng trong 1 transaction.
   * Cập nhật có điều kiện PENDING -> COMPLETED nên nhiều request đồng thời vẫn chỉ cộng balance và cấp đúng 1 license.
   */
  async completeOrder(orderId: string) {
    return this.prisma.$transaction(async (tx) => {
      const transition = await tx.order.updateMany({
        where: {
          id: orderId,
          status: OrderStatus.PENDING,
        },
        data: {
          status: OrderStatus.COMPLETED,
        },
      });

      if (transition.count === 0) {
        const existing = await tx.order.findUnique({
          where: { id: orderId },
          include: { license: true },
        });
        if (!existing) {
          throw new HttpException(
            { errorCode: 'ORD_004', message: 'Không tìm thấy đơn hàng yêu cầu' },
            HttpStatus.NOT_FOUND,
          );
        }
        if (existing.status === OrderStatus.COMPLETED) {
          return { order: existing, license: existing.license, alreadyCompleted: true };
        }
        throw new HttpException(
          {
            errorCode: 'ORD_006',
            message: `Không thể hoàn tất đơn hàng đang ở trạng thái ${existing.status}`,
          },
          HttpStatus.BAD_REQUEST,
        );
      }

      const order = await tx.order.findUniqueOrThrow({
        where: { id: orderId },
        include: {
          bot: true,
          indicator: true,
          signal: true,
        },
      });

      const ownerId =
        order.bot?.sellerId || order.indicator?.sellerId || order.signal?.sellerId;
      const numericAmount = Number(order.amount);

      if (ownerId && numericAmount > 0) {
        await tx.user.update({
          where: { id: ownerId },
          data: {
            balance: { increment: new Decimal(numericAmount.toFixed(2)) },
          },
        });
      }

      const expiresAt = this.calculateExpiresAt(
        order.productType,
        order.plan,
        order.durationMonths,
      );

      const licenseKey = this.generateLicenseKey(order.productType);
      const license = await tx.license.create({
        data: {
          licenseKey,
          userId: order.userId,
          orderId: order.id,
          productType: order.productType,
          botId: order.botId,
          indicatorId: order.indicatorId,
          signalId: order.signalId,
          isActive: true,
          expiresAt,
        },
      });

      return { order, license, alreadyCompleted: false };
    });
  }

  /**
   * Hoàn tiền đơn hàng trong 1 transaction (COMPLETED -> REFUNDED đúng 1 lần):
   * khóa license của đơn đó và trừ lại balance của chủ sản phẩm.
   */
  async refundOrder(orderId: string) {
    return this.prisma.$transaction(async (tx) => {
      const transition = await tx.order.updateMany({
        where: {
          id: orderId,
          status: OrderStatus.COMPLETED,
        },
        data: {
          status: OrderStatus.REFUNDED,
        },
      });

      if (transition.count === 0) {
        const existing = await tx.order.findUnique({
          where: { id: orderId },
        });
        if (!existing) {
          throw new HttpException(
            { errorCode: 'ORD_004', message: 'Không tìm thấy đơn hàng yêu cầu' },
            HttpStatus.NOT_FOUND,
          );
        }
        if (existing.status === OrderStatus.REFUNDED) {
          return existing;
        }
        throw new HttpException(
          {
            errorCode: 'ORD_006',
            message: 'Chỉ có thể hoàn tiền đơn hàng đã hoàn tất (COMPLETED)',
          },
          HttpStatus.BAD_REQUEST,
        );
      }

      const order = await tx.order.findUniqueOrThrow({
        where: { id: orderId },
        include: {
          bot: true,
          indicator: true,
          signal: true,
        },
      });

      await tx.license.updateMany({
        where: { orderId: order.id },
        data: { isActive: false },
      });

      const ownerId =
        order.bot?.sellerId || order.indicator?.sellerId || order.signal?.sellerId;
      const numericAmount = Number(order.amount);

      if (ownerId && numericAmount > 0) {
        await tx.user.update({
          where: { id: ownerId },
          data: {
            balance: { decrement: new Decimal(numericAmount.toFixed(2)) },
          },
        });
      }

      return order;
    });
  }

  async findAll() {
    const orders = await this.prisma.order.findMany({
      include: {
        user: {
          select: { id: true, fullName: true, email: true },
        },
        bot: {
          select: { id: true, title: true, slug: true, platform: true },
        },
        indicator: {
          select: { id: true, title: true, slug: true, platform: true, category: true },
        },
        signal: {
          select: { id: true, title: true, slug: true, platform: true, category: true },
        },
        license: {
          select: { id: true, licenseKey: true, isActive: true, expiresAt: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return { success: true, data: orders };
  }

  async updateStatus(orderId: string, status: OrderStatus) {
    if (status === OrderStatus.COMPLETED) {
      const result = await this.completeOrder(orderId);
      return {
        success: true,
        data: {
          ...result.order,
          license: result.license,
        },
      };
    }

    if (status === OrderStatus.REFUNDED) {
      const refunded = await this.refundOrder(orderId);
      return {
        success: true,
        data: refunded,
      };
    }

    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order) {
      throw new HttpException(
        { errorCode: 'ORD_004', message: 'Không tìm thấy đơn hàng yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    const updated = await this.prisma.order.update({
      where: { id: orderId },
      data: { status },
    });

    return { success: true, data: updated };
  }

  async remove(orderId: string) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order) {
      throw new HttpException(
        { errorCode: 'ORD_004', message: 'Không tìm thấy đơn hàng yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    await this.prisma.order.delete({ where: { id: orderId } });
    return {
      success: true,
      data: { id: orderId, message: 'Đã xóa đơn hàng thành công' },
    };
  }

  async getMyPurchases(userId: string) {
    const orders = await this.prisma.order.findMany({
      where: { userId },
      include: {
        bot: {
          select: {
            id: true,
            title: true,
            slug: true,
            thumbnailUrl: true,
            platform: true,
          },
        },
        indicator: {
          select: {
            id: true,
            title: true,
            slug: true,
            thumbnailUrl: true,
            platform: true,
            category: true,
          },
        },
        signal: {
          select: {
            id: true,
            title: true,
            slug: true,
            thumbnailUrl: true,
            platform: true,
            category: true,
          },
        },
        license: {
          select: {
            id: true,
            licenseKey: true,
            isActive: true,
            expiresAt: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return { success: true, data: orders };
  }

  async getDownloadUrl(productId: string, userId: string) {
    const now = new Date();

    // Chỉ cho phép tải khi có license còn active VÀ chưa hết hạn
    const license = await this.prisma.license.findFirst({
      where: {
        userId,
        isActive: true,
        AND: [
          {
            OR: [{ botId: productId }, { indicatorId: productId }, { signalId: productId }],
          },
          {
            OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
          },
        ],
      },
    });

    if (!license) {
      throw new HttpException(
        {
          errorCode: 'ORD_002',
          message:
            'Bạn chưa sở hữu bản quyền còn hiệu lực cho sản phẩm này nên không thể tải file gốc',
        },
        HttpStatus.FORBIDDEN,
      );
    }

    if (license.productType === ProductType.SIGNAL && license.signalId) {
      const signal = await this.prisma.signal.findUnique({
        where: { id: license.signalId },
      });
      if (!signal) {
        throw new HttpException(
          { errorCode: 'SIG_001', message: 'Không tìm thấy Signal yêu cầu' },
          HttpStatus.NOT_FOUND,
        );
      }
      const downloadUrl = await this.storageService.getPresignedDownloadUrl(signal.fileKey);
      return { success: true, data: { downloadUrl } };
    }

    if (license.productType === ProductType.INDICATOR && license.indicatorId) {
      const indicator = await this.prisma.indicator.findUnique({
        where: { id: license.indicatorId },
      });
      if (!indicator) {
        throw new HttpException(
          { errorCode: 'IND_001', message: 'Không tìm thấy Indicator yêu cầu' },
          HttpStatus.NOT_FOUND,
        );
      }
      const downloadUrl = await this.storageService.getPresignedDownloadUrl(indicator.fileKey);
      return { success: true, data: { downloadUrl } };
    }

    const bot = await this.prisma.bot.findUnique({
      where: { id: license.botId || productId },
    });

    if (!bot) {
      throw new HttpException(
        { errorCode: 'BOT_001', message: 'Không tìm thấy Bot EA yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    const downloadUrl = await this.storageService.getPresignedDownloadUrl(bot.fileKey);
    return {
      success: true,
      data: { downloadUrl },
    };
  }

  private buildProductFilter(productType: ProductType, productId: string) {
    if (productType === ProductType.SIGNAL) {
      return { signalId: productId };
    }
    if (productType === ProductType.INDICATOR) {
      return { indicatorId: productId };
    }
    return { botId: productId };
  }

  private getPlanDurationMonths(plan: LicensePlan): number | null {
    switch (plan) {
      case LicensePlan.MONTHLY_1:
        return 1;
      case LicensePlan.MONTHLY_3:
        return 3;
      case LicensePlan.YEARLY_1:
        return 12;
      case LicensePlan.LIFETIME:
      default:
        return null;
    }
  }

  private calculateExpiresAt(
    productType: ProductType,
    plan: LicensePlan | null,
    durationMonths: number | null,
    from: Date = new Date(),
  ): Date | null {
    if (plan === LicensePlan.LIFETIME) {
      return null;
    }

    const months =
      durationMonths ??
      (plan ? this.getPlanDurationMonths(plan) : null) ??
      (productType === ProductType.SIGNAL ? 1 : null);

    if (!months || months <= 0) {
      return null;
    }

    const expiresAt = new Date(from.getTime());
    expiresAt.setMonth(expiresAt.getMonth() + months);
    return expiresAt;
  }

  private generateLicenseKey(type: ProductType = ProductType.BOT_EA): string {
    const segments: string[] = [];
    for (let i = 0; i < 3; i++) {
      segments.push(crypto.randomBytes(2).toString('hex').toUpperCase());
    }
    const prefix =
      type === ProductType.SIGNAL
        ? 'SIG'
        : type === ProductType.INDICATOR
          ? 'IND'
          : 'EA';
    return `${prefix}-${segments[0]}-${segments[1]}-${segments[2]}`;
  }
}
