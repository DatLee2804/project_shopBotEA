import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { normalizeVerifyUrl } from '../../common/verify-url.util';
import { StorageService } from '../storage/storage.service';
import {
  ConfirmUploadDto,
  RequestUploadUrlDto,
  UploadFileKind,
} from '../storage/dto/upload-file.dto';
import { CreateSignalDto } from './dto/create-signal.dto';
import { UpdateSignalStatusDto } from './dto/update-signal-status.dto';
import { QuerySignalsDto } from './dto/query-signals.dto';
import slugify from 'slugify';
import { Prisma, Platform, SignalStatus } from '@prisma/client';

@Injectable()
export class SignalsService {
  constructor(
    private prisma: PrismaService,
    private storageService: StorageService,
  ) {}

  async findAll(query: QuerySignalsDto) {
    const {
      search,
      platform,
      category,
      riskLevel,
      status,
      minGrowth,
      sort,
      page = 1,
      limit = 12,
    } = query;

    const where: Prisma.SignalWhereInput = {};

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

    if (riskLevel) {
      where.riskLevel = riskLevel;
    }

    if (minGrowth !== undefined && minGrowth !== null) {
      where.growthPercent = { gte: Number(minGrowth) };
    }

    where.status = status || 'APPROVED';

    let orderBy: Prisma.SignalOrderByWithRelationInput = { createdAt: 'desc' };
    if (sort === 'price_asc') {
      orderBy = { price: 'asc' };
    } else if (sort === 'popular') {
      orderBy = { growthPercent: 'desc' };
    }

    const [signals, total] = await Promise.all([
      this.prisma.signal.findMany({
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
      this.prisma.signal.count({ where }),
    ]);

    return {
      success: true,
      data: signals,
      meta: {
        page,
        limit,
        total,
      },
    };
  }

  async findById(id: string) {
    const signal = await this.prisma.signal.findUnique({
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

    if (!signal) {
      throw new HttpException(
        { errorCode: 'SIG_001', message: 'Không tìm thấy kênh Tín hiệu (Signal) yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    return { success: true, data: signal };
  }

  async findBySlug(slug: string) {
    const signal = await this.prisma.signal.findUnique({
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

    if (!signal) {
      throw new HttpException(
        { errorCode: 'SIG_001', message: 'Không tìm thấy kênh Tín hiệu (Signal) yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    return { success: true, data: signal };
  }

  async create(dto: CreateSignalDto, sellerId: string) {
    let slug = slugify(dto.title, { lower: true, strict: true });

    const existing = await this.prisma.signal.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now()}`;
    }

    const signal = await this.prisma.signal.create({
      data: {
        title: dto.title,
        slug,
        shortDesc: dto.shortDesc,
        description: dto.description || '',
        price: dto.price || 0,
        platform: dto.platform || 'MT5',
        version: dto.version || 'Live-v1.0',
        fileKey: dto.fileKey ?? '',
        demoFileKey: dto.demoFileKey,
        thumbnailUrl: dto.thumbnailUrl,
        category: dto.category || 'GOLD_SCALPING',
        growthPercent: dto.growthPercent || 0,
        monthlyAvg: dto.monthlyAvg || 0,
        maxDrawdown: dto.maxDrawdown || 0,
        winRate: dto.winRate || 0,
        profitFactor: dto.profitFactor || 0,
        subscribers: dto.subscribers || 0,
        weeksActive: dto.weeksActive || 1,
        riskLevel: dto.riskLevel || 'LOW',
        brokerServer: dto.brokerServer || 'Exness-MT5Real',
        minDeposit: dto.minDeposit || 200,
        verifyUrl: normalizeVerifyUrl(dto.verifyUrl),
        status: 'APPROVED',
        sellerId,
      },
    });

    return { success: true, data: signal };
  }

  async requestUploadUrl(signalId: string, dto: RequestUploadUrlDto) {
    const signal = await this.prisma.signal.findUnique({
      where: { id: signalId },
    });
    if (!signal) {
      throw new HttpException(
        { errorCode: 'SIG_001', message: 'Không tìm thấy Signal yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    const kind = dto.kind || UploadFileKind.MAIN;
    const presigned = await this.storageService.createPresignedUploadUrl(
      'signals',
      signal.id,
      kind,
      dto.fileName,
      dto.fileSize,
    );

    return {
      success: true,
      data: {
        signalId: signal.id,
        kind,
        ...presigned,
      },
    };
  }

  async confirmUpload(signalId: string, dto: ConfirmUploadDto) {
    const signal = await this.prisma.signal.findUnique({
      where: { id: signalId },
    });
    if (!signal) {
      throw new HttpException(
        { errorCode: 'SIG_001', message: 'Không tìm thấy Signal yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    const kind = dto.kind || UploadFileKind.MAIN;
    await this.storageService.verifyUploadedObject(
      dto.fileKey,
      `signals/${signal.id}/`,
    );

    const updated = await this.prisma.signal.update({
      where: { id: signal.id },
      data:
        kind === UploadFileKind.DEMO
          ? { demoFileKey: dto.fileKey }
          : { fileKey: dto.fileKey },
    });

    return { success: true, data: updated };
  }

  async getDemoDownloadUrl(signalId: string) {
    const signal = await this.prisma.signal.findUnique({
      where: { id: signalId },
    });
    if (!signal || signal.status !== 'APPROVED') {
      throw new HttpException(
        { errorCode: 'SIG_001', message: 'Không tìm thấy Signal yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    if (!signal.demoFileKey?.trim()) {
      throw new HttpException(
        { errorCode: 'STORAGE_DEMO_NOT_FOUND', message: 'Sản phẩm này hiện chưa có file dùng thử Demo' },
        HttpStatus.NOT_FOUND,
      );
    }

    const downloadUrl = await this.storageService.getPresignedDownloadUrl(
      signal.demoFileKey,
    );
    return { success: true, data: { downloadUrl } };
  }

  async updateStatus(signalId: string, dto: UpdateSignalStatusDto) {
    const signal = await this.prisma.signal.findUnique({
      where: { id: signalId },
    });

    if (!signal) {
      throw new HttpException(
        { errorCode: 'SIG_001', message: 'Không tìm thấy Signal yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    const updated = await this.prisma.signal.update({
      where: { id: signalId },
      data: { status: dto.status },
    });

    return { success: true, data: updated };
  }

  async update(
    signalId: string,
    dto: Partial<CreateSignalDto> & { status?: SignalStatus },
  ) {
    const signal = await this.prisma.signal.findUnique({
      where: { id: signalId },
    });

    if (!signal) {
      throw new HttpException(
        { errorCode: 'SIG_001', message: 'Không tìm thấy Signal yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    const updated = await this.prisma.signal.update({
      where: { id: signalId },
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
        ...(dto.growthPercent !== undefined && { growthPercent: dto.growthPercent }),
        ...(dto.monthlyAvg !== undefined && { monthlyAvg: dto.monthlyAvg }),
        ...(dto.maxDrawdown !== undefined && { maxDrawdown: dto.maxDrawdown }),
        ...(dto.winRate !== undefined && { winRate: dto.winRate }),
        ...(dto.profitFactor !== undefined && { profitFactor: dto.profitFactor }),
        ...(dto.subscribers !== undefined && { subscribers: dto.subscribers }),
        ...(dto.weeksActive !== undefined && { weeksActive: dto.weeksActive }),
        ...(dto.riskLevel !== undefined && { riskLevel: dto.riskLevel }),
        ...(dto.brokerServer !== undefined && { brokerServer: dto.brokerServer }),
        ...(dto.minDeposit !== undefined && { minDeposit: dto.minDeposit }),
        ...(dto.verifyUrl !== undefined && {
          verifyUrl: normalizeVerifyUrl(dto.verifyUrl),
        }),
        ...(dto.status !== undefined && { status: dto.status }),
      },
    });

    return { success: true, data: updated };
  }

  async remove(signalId: string) {
    const signal = await this.prisma.signal.findUnique({
      where: { id: signalId },
    });

    if (!signal) {
      throw new HttpException(
        { errorCode: 'SIG_001', message: 'Không tìm thấy Signal yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    await this.prisma.$transaction([
      this.prisma.review.deleteMany({ where: { signalId } }),
      this.prisma.license.deleteMany({ where: { signalId } }),
      this.prisma.order.deleteMany({ where: { signalId } }),
      this.prisma.signal.delete({ where: { id: signalId } }),
    ]);

    return {
      success: true,
      data: {
        id: signalId,
        message: 'Đã xóa kênh Signal thành công',
      },
    };
  }
}
