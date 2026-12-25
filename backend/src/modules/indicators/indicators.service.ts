import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { normalizeVerifyUrl } from '../../common/verify-url.util';
import { StorageService } from '../storage/storage.service';
import {
  ConfirmUploadDto,
  RequestUploadUrlDto,
  UploadFileKind,
} from '../storage/dto/upload-file.dto';
import { CreateIndicatorDto } from './dto/create-indicator.dto';
import { UpdateIndicatorStatusDto } from './dto/update-indicator-status.dto';
import { QueryIndicatorsDto } from './dto/query-indicators.dto';
import slugify from 'slugify';
import { Prisma, Platform, IndicatorStatus } from '@prisma/client';

@Injectable()
export class IndicatorsService {
  constructor(
    private prisma: PrismaService,
    private storageService: StorageService,
  ) {}

  async findAll(query: QueryIndicatorsDto) {
    const {
      search,
      platform,
      category,
      status,
      minAccuracy,
      nonRepaint,
      sort,
      page = 1,
      limit = 12,
    } = query;

    const where: Prisma.IndicatorWhereInput = {};

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { shortDesc: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (platform && platform !== 'ALL') {
      if (platform === 'MT4') {
        where.platform = { in: [Platform.MT4, Platform.BOTH] };
      } else if (platform === 'MT5') {
        where.platform = { in: [Platform.MT5, Platform.BOTH] };
      } else if (platform === 'BOTH') {
        where.platform = Platform.BOTH;
      }
    }

    if (category) {
      where.category = category;
    }

    if (minAccuracy !== undefined && minAccuracy !== null) {
      where.accuracyRate = { gte: Number(minAccuracy) };
    }

    if (nonRepaint === 'true') {
      where.isNonRepaint = true;
    }

    where.status = status || 'APPROVED';

    let orderBy: Prisma.IndicatorOrderByWithRelationInput = { createdAt: 'desc' };
    if (sort === 'price_asc') {
      orderBy = { price: 'asc' };
    } else if (sort === 'popular') {
      orderBy = { accuracyRate: 'desc' };
    }

    const [indicators, total] = await Promise.all([
      this.prisma.indicator.findMany({
        where,
        include: {
          seller: {
            select: { id: true, fullName: true, email: true },
          },
          reviews: {
            select: { rating: true },
          },
        },
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.indicator.count({ where }),
    ]);

    return {
      success: true,
      data: indicators,
      meta: {
        page,
        limit,
        total,
      },
    };
  }

  async findById(id: string) {
    const indicator = await this.prisma.indicator.findUnique({
      where: { id },
      include: {
        seller: {
          select: { id: true, fullName: true, email: true },
        },
        reviews: {
          include: {
            user: {
              select: { id: true, fullName: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!indicator) {
      throw new HttpException(
        { errorCode: 'IND_001', message: 'Không tìm thấy Chỉ báo (Indicator) yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    return { success: true, data: indicator };
  }

  async findBySlug(slug: string) {
    const indicator = await this.prisma.indicator.findUnique({
      where: { slug },
      include: {
        seller: {
          select: { id: true, fullName: true, email: true },
        },
        reviews: {
          include: {
            user: {
              select: { id: true, fullName: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!indicator) {
      throw new HttpException(
        { errorCode: 'IND_001', message: 'Không tìm thấy Chỉ báo (Indicator) yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    return { success: true, data: indicator };
  }

  async create(dto: CreateIndicatorDto, sellerId: string) {
    let slug = slugify(dto.title, { lower: true, strict: true });

    const existing = await this.prisma.indicator.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now()}`;
    }

    const indicator = await this.prisma.indicator.create({
      data: {
        title: dto.title,
        slug,
        shortDesc: dto.shortDesc,
        description: dto.description || '',
        price: dto.price || 0,
        platform: dto.platform || 'MT5',
        version: dto.version || '1.0.0',
        fileKey: dto.fileKey || `indicators/${slug}/main.ex5`,
        demoFileKey: dto.demoFileKey,
        thumbnailUrl: dto.thumbnailUrl,
        category: dto.category || 'TREND_SIGNAL',
        accuracyRate: dto.accuracyRate || 0,
        isNonRepaint: dto.isNonRepaint ?? true,
        hasAlert: dto.hasAlert ?? true,
        timeframes: dto.timeframes || 'M5, M15, H1, H4',
        verifyUrl: normalizeVerifyUrl(dto.verifyUrl),
        status: 'APPROVED',
        sellerId,
      },
    });

    return { success: true, data: indicator };
  }

  async requestUploadUrl(indicatorId: string, dto: RequestUploadUrlDto) {
    const indicator = await this.prisma.indicator.findUnique({
      where: { id: indicatorId },
    });
    if (!indicator) {
      throw new HttpException(
        { errorCode: 'IND_001', message: 'Không tìm thấy Indicator yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    const kind = dto.kind || UploadFileKind.MAIN;
    const presigned = await this.storageService.createPresignedUploadUrl(
      'indicators',
      indicator.id,
      kind,
      dto.fileName,
      dto.fileSize,
    );

    return {
      success: true,
      data: {
        indicatorId: indicator.id,
        kind,
        ...presigned,
      },
    };
  }

  async confirmUpload(indicatorId: string, dto: ConfirmUploadDto) {
    const indicator = await this.prisma.indicator.findUnique({
      where: { id: indicatorId },
    });
    if (!indicator) {
      throw new HttpException(
        { errorCode: 'IND_001', message: 'Không tìm thấy Indicator yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    const kind = dto.kind || UploadFileKind.MAIN;
    await this.storageService.verifyUploadedObject(
      dto.fileKey,
      `indicators/${indicator.id}/`,
    );

    const updated = await this.prisma.indicator.update({
      where: { id: indicator.id },
      data:
        kind === UploadFileKind.DEMO
          ? { demoFileKey: dto.fileKey }
          : { fileKey: dto.fileKey },
    });

    return { success: true, data: updated };
  }

  async getDemoDownloadUrl(indicatorId: string) {
    const indicator = await this.prisma.indicator.findUnique({
      where: { id: indicatorId },
    });
    if (!indicator || indicator.status !== 'APPROVED') {
      throw new HttpException(
        { errorCode: 'IND_001', message: 'Không tìm thấy Indicator yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    if (!indicator.demoFileKey?.trim()) {
      throw new HttpException(
        { errorCode: 'STORAGE_DEMO_NOT_FOUND', message: 'Sản phẩm này hiện chưa có file dùng thử Demo' },
        HttpStatus.NOT_FOUND,
      );
    }

    const downloadUrl = await this.storageService.getPresignedDownloadUrl(
      indicator.demoFileKey,
    );
    return { success: true, data: { downloadUrl } };
  }

  async updateStatus(indicatorId: string, dto: UpdateIndicatorStatusDto) {
    const indicator = await this.prisma.indicator.findUnique({
      where: { id: indicatorId },
    });

    if (!indicator) {
      throw new HttpException(
        { errorCode: 'IND_001', message: 'Không tìm thấy Indicator yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    const updated = await this.prisma.indicator.update({
      where: { id: indicatorId },
      data: { status: dto.status },
    });

    return { success: true, data: updated };
  }

  async update(
    indicatorId: string,
    dto: Partial<CreateIndicatorDto> & { status?: IndicatorStatus },
  ) {
    const indicator = await this.prisma.indicator.findUnique({
      where: { id: indicatorId },
    });

    if (!indicator) {
      throw new HttpException(
        { errorCode: 'IND_001', message: 'Không tìm thấy Indicator yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    const updated = await this.prisma.indicator.update({
      where: { id: indicatorId },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.shortDesc !== undefined && { shortDesc: dto.shortDesc }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.price !== undefined && { price: dto.price }),
        ...(dto.platform !== undefined && { platform: dto.platform }),
        ...(dto.version !== undefined && { version: dto.version }),
        ...(dto.fileKey !== undefined && { fileKey: dto.fileKey }),
        ...(dto.demoFileKey !== undefined && { demoFileKey: dto.demoFileKey }),
        ...(dto.thumbnailUrl !== undefined && { thumbnailUrl: dto.thumbnailUrl }),
        ...(dto.category !== undefined && { category: dto.category }),
        ...(dto.accuracyRate !== undefined && { accuracyRate: dto.accuracyRate }),
        ...(dto.isNonRepaint !== undefined && { isNonRepaint: dto.isNonRepaint }),
        ...(dto.hasAlert !== undefined && { hasAlert: dto.hasAlert }),
        ...(dto.timeframes !== undefined && { timeframes: dto.timeframes }),
        ...(dto.verifyUrl !== undefined && {
          verifyUrl: normalizeVerifyUrl(dto.verifyUrl),
        }),
        ...(dto.status !== undefined && { status: dto.status }),
      },
    });

    return { success: true, data: updated };
  }

  async remove(indicatorId: string) {
    const indicator = await this.prisma.indicator.findUnique({
      where: { id: indicatorId },
    });

    if (!indicator) {
      throw new HttpException(
        { errorCode: 'IND_001', message: 'Không tìm thấy Indicator yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    await this.prisma.$transaction([
      this.prisma.review.deleteMany({ where: { indicatorId } }),
      this.prisma.license.deleteMany({ where: { indicatorId } }),
      this.prisma.order.deleteMany({ where: { indicatorId } }),
      this.prisma.indicator.delete({ where: { id: indicatorId } }),
    ]);

    return {
      success: true,
      data: {
        id: indicatorId,
        message: 'Đã xóa Indicator thành công',
      },
    };
  }
}

