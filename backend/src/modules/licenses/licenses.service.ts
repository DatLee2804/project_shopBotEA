import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { VerifyLicenseDto } from './dto/verify-license.dto';

@Injectable()
export class LicensesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    const licenses = await this.prisma.license.findMany({
      include: {
        user: {
          select: { id: true, fullName: true, email: true },
        },
        bot: {
          select: { id: true, title: true, slug: true, platform: true, version: true },
        },
        indicator: {
          select: { id: true, title: true, slug: true, platform: true, version: true },
        },
        signal: {
          select: { id: true, title: true, slug: true, platform: true, version: true, category: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return { success: true, data: licenses };
  }

  async update(
    licenseId: string,
    dto: { isActive?: boolean; mtAccountNo?: string | null; resetCount?: number },
  ) {
    const license = await this.prisma.license.findUnique({
      where: { id: licenseId },
    });

    if (!license) {
      throw new HttpException(
        { errorCode: 'LIC_001', message: 'Mã License Key không tồn tại' },
        HttpStatus.NOT_FOUND,
      );
    }

    const updated = await this.prisma.license.update({
      where: { id: licenseId },
      data: {
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        ...(dto.mtAccountNo !== undefined && { mtAccountNo: dto.mtAccountNo }),
        ...(dto.resetCount !== undefined && { resetCount: dto.resetCount }),
      },
    });

    return { success: true, data: updated };
  }

  async remove(licenseId: string) {
    const license = await this.prisma.license.findUnique({
      where: { id: licenseId },
    });

    if (!license) {
      throw new HttpException(
        { errorCode: 'LIC_001', message: 'Mã License Key không tồn tại' },
        HttpStatus.NOT_FOUND,
      );
    }

    await this.prisma.license.delete({ where: { id: licenseId } });

    return {
      success: true,
      data: { id: licenseId, message: 'Đã xóa License Key thành công' },
    };
  }

  async getMyLicenses(userId: string) {
    const licenses = await this.prisma.license.findMany({
      where: { userId },
      include: {
        bot: {
          select: {
            id: true,
            title: true,
            slug: true,
            platform: true,
            version: true,
          },
        },
        indicator: {
          select: {
            id: true,
            title: true,
            slug: true,
            platform: true,
            version: true,
            category: true,
          },
        },
        signal: {
          select: {
            id: true,
            title: true,
            slug: true,
            platform: true,
            version: true,
            category: true,
            brokerServer: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return { success: true, data: licenses };
  }

  async resetAccount(licenseId: string, userId: string, now: Date = new Date()) {
    const license = await this.prisma.license.findUnique({
      where: { id: licenseId },
    });

    if (!license) {
      throw new HttpException(
        { errorCode: 'LIC_001', message: 'Mã License Key không tồn tại' },
        HttpStatus.NOT_FOUND,
      );
    }

    if (license.userId !== userId) {
      throw new HttpException(
        { errorCode: 'AUTH_003', message: 'Tài khoản không có quyền thực hiện hành động này' },
        HttpStatus.FORBIDDEN,
      );
    }

    if (!license.isActive || (license.expiresAt && license.expiresAt < now)) {
      throw new HttpException(
        { errorCode: 'LIC_003', message: 'License Key đã hết hạn sử dụng hoặc bị khóa bởi Admin' },
        HttpStatus.FORBIDDEN,
      );
    }

    const currentMonth = now.toISOString().slice(0, 7); // YYYY-MM (UTC)
    const countThisMonth =
      license.lastResetMonth === currentMonth ? license.resetCount : 0;

    if (countThisMonth >= 2) {
      throw new HttpException(
        { errorCode: 'LIC_004', message: 'Đã vượt quá số lần Reset tài khoản cho phép trong tháng (tối đa 2 lần)' },
        HttpStatus.BAD_REQUEST,
      );
    }

    const updatedLicense = await this.prisma.license.update({
      where: { id: licenseId },
      data: {
        mtAccountNo: null,
        resetCount: countThisMonth + 1,
        lastResetMonth: currentMonth,
      },
    });

    return { success: true, data: updatedLicense };
  }

  async verify(dto: VerifyLicenseDto) {
    const account = (dto.accountNumber || dto.mtAccountNo || '').trim();
    if (!account) {
      throw new HttpException(
        { errorCode: 'LIC_005', message: 'Thiếu số tài khoản MT4/MT5 để xác thực license' },
        HttpStatus.BAD_REQUEST,
      );
    }

    const providedProducts = [dto.botId, dto.indicatorId, dto.signalId].filter(
      (id) => typeof id === 'string' && id.trim().length > 0,
    );
    if (providedProducts.length !== 1) {
      throw new HttpException(
        {
          errorCode: 'LIC_006',
          message: 'Bắt buộc truyền đúng một mã sản phẩm (botId, indicatorId hoặc signalId)',
        },
        HttpStatus.BAD_REQUEST,
      );
    }

    const license = await this.prisma.license.findUnique({
      where: { licenseKey: dto.licenseKey },
      include: {
        bot: {
          select: {
            id: true,
            title: true,
            version: true,
          },
        },
        indicator: {
          select: {
            id: true,
            title: true,
            version: true,
          },
        },
        signal: {
          select: {
            id: true,
            title: true,
            version: true,
          },
        },
      },
    });

    if (!license) {
      throw new HttpException(
        { errorCode: 'LIC_001', message: 'Mã License Key không tồn tại' },
        HttpStatus.NOT_FOUND,
      );
    }

    if (!license.isActive) {
      throw new HttpException(
        { errorCode: 'LIC_003', message: 'License Key đã hết hạn sử dụng hoặc bị khóa bởi Admin' },
        HttpStatus.FORBIDDEN,
      );
    }

    if (license.expiresAt && license.expiresAt < new Date()) {
      throw new HttpException(
        { errorCode: 'LIC_003', message: 'License Key đã hết hạn sử dụng hoặc bị khóa bởi Admin' },
        HttpStatus.FORBIDDEN,
      );
    }

    if (dto.botId && license.botId !== dto.botId) {
      throw new HttpException(
        { errorCode: 'LIC_001', message: 'License Key không khớp với Bot EA này' },
        HttpStatus.NOT_FOUND,
      );
    }

    if (dto.indicatorId && license.indicatorId !== dto.indicatorId) {
      throw new HttpException(
        { errorCode: 'LIC_001', message: 'License Key không khớp với Indicator này' },
        HttpStatus.NOT_FOUND,
      );
    }

    if (dto.signalId && license.signalId !== dto.signalId) {
      throw new HttpException(
        { errorCode: 'LIC_001', message: 'License Key không khớp với kênh Signal này' },
        HttpStatus.NOT_FOUND,
      );
    }

    let boundAccount = license.mtAccountNo;

    if (boundAccount && boundAccount !== account) {
      throw new HttpException(
        {
          errorCode: 'LIC_002',
          message: 'License Key đã bị khóa cứng cho một số tài khoản MT4/MT5 khác',
        },
        HttpStatus.FORBIDDEN,
      );
    }

    if (!boundAccount) {
      // Gắn tài khoản lần đầu bằng cập nhật có điều kiện khi mtAccountNo đang null
      const bindResult = await this.prisma.license.updateMany({
        where: {
          id: license.id,
          mtAccountNo: null,
        },
        data: {
          mtAccountNo: account,
        },
      });

      if (bindResult.count === 1) {
        boundAccount = account;
      } else {
        const fresh = await this.prisma.license.findUnique({
          where: { id: license.id },
          select: { mtAccountNo: true },
        });
        if (!fresh || fresh.mtAccountNo !== account) {
          throw new HttpException(
            {
              errorCode: 'LIC_002',
              message: 'License Key đã bị khóa cứng cho một số tài khoản MT4/MT5 khác',
            },
            HttpStatus.FORBIDDEN,
          );
        }
        boundAccount = fresh.mtAccountNo;
      }
    }

    return {
      success: true,
      data: {
        valid: true,
        productType: license.productType,
        licenseKey: license.licenseKey,
        bot: license.bot,
        indicator: license.indicator,
        signal: license.signal,
        mtAccountNo: boundAccount,
        expiresAt: license.expiresAt,
      },
    };
  }
}
