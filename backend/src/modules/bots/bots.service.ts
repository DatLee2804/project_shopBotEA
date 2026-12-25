import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { normalizeVerifyUrl } from '../../common/verify-url.util';
import { StorageService } from '../storage/storage.service';
import {
  ConfirmUploadDto,
  RequestUploadUrlDto,
  UploadFileKind,
} from '../storage/dto/upload-file.dto';
import { CreateBotDto } from './dto/create-bot.dto';
import { UpdateBotStatusDto } from './dto/update-bot-status.dto';
import { QueryBotsDto } from './dto/query-bots.dto';
import slugify from 'slugify';
import { Prisma, Platform, BotStatus } from '@prisma/client';

@Injectable()
export class BotsService {
  constructor(
    private prisma: PrismaService,
    private storageService: StorageService,
  ) {}

  async findAll(query: QueryBotsDto) {
    const {
      search,
      platform,
      status,
      minWinRate,
      maxDrawdown,
      sort,
      page = 1,
      limit = 12,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const where: Prisma.BotWhereInput = {};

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

    if (minWinRate !== undefined && minWinRate !== null) {
      where.winRate = { gte: Number(minWinRate) };
    }

    if (maxDrawdown !== undefined && maxDrawdown !== null) {
      where.maxDrawdown = { lte: Number(maxDrawdown) };
    }

    if (status) {
      where.status = status;
    } else {
      where.status = 'APPROVED';
    }

    let orderBy: Prisma.BotOrderByWithRelationInput = { [sortBy]: sortOrder };

    if (sort === 'newest') {
      orderBy = { createdAt: 'desc' };
    } else if (sort === 'price_asc') {
      orderBy = { price: 'asc' };
    } else if (sort === 'popular') {
      orderBy = { winRate: 'desc' };
    }

    const [bots, total] = await Promise.all([
      this.prisma.bot.findMany({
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
      this.prisma.bot.count({ where }),
    ]);

    return {
      success: true,
      data: bots,
      meta: {
        page,
        limit,
        total,
      },
    };
  }

  async findById(id: string) {
    const bot = await this.prisma.bot.findUnique({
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

    if (!bot) {
      throw new HttpException(
        { errorCode: 'BOT_001', message: 'Không tìm thấy Bot EA yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    return { success: true, data: bot };
  }

  async findBySlug(slug: string) {
    const bot = await this.prisma.bot.findUnique({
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

    if (!bot) {
      throw new HttpException(
        { errorCode: 'BOT_001', message: 'Không tìm thấy Bot EA yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    return { success: true, data: bot };
  }

  async create(dto: CreateBotDto, sellerId: string) {
    let slug = slugify(dto.title, { lower: true, strict: true });

    // Ensure slug uniqueness
    const existingBot = await this.prisma.bot.findUnique({ where: { slug } });
    if (existingBot) {
      slug = `${slug}-${Date.now()}`;
    }

    const bot = await this.prisma.bot.create({
      data: {
        title: dto.title,
        slug,
        shortDesc: dto.shortDesc,
        description: dto.description || '',
        price: dto.price || 0,
        platform: dto.platform || 'MT5',
        version: dto.version || '1.0.0',
        fileKey: dto.fileKey ?? '',
        demoFileKey: dto.demoFileKey,
        thumbnailUrl: dto.thumbnailUrl,
        winRate: dto.winRate || 0,
        maxDrawdown: dto.maxDrawdown || 0,
        profitFactor: dto.profitFactor || 0,
        minDeposit: dto.minDeposit ?? 500,
        verifyUrl: normalizeVerifyUrl(dto.verifyUrl),
        sellerId,
      },
    });

    return { success: true, data: bot };
  }

  async requestUploadUrl(botId: string, dto: RequestUploadUrlDto) {
    const bot = await this.prisma.bot.findUnique({ where: { id: botId } });
    if (!bot) {
      throw new HttpException(
        { errorCode: 'BOT_001', message: 'Không tìm thấy Bot EA yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    const kind = dto.kind || UploadFileKind.MAIN;
    const presigned = await this.storageService.createPresignedUploadUrl(
      'bots',
      bot.id,
      kind,
      dto.fileName,
      dto.fileSize,
    );

    return {
      success: true,
      data: {
        botId: bot.id,
        kind,
        ...presigned,
      },
    };
  }

  async confirmUpload(botId: string, dto: ConfirmUploadDto) {
    const bot = await this.prisma.bot.findUnique({ where: { id: botId } });
    if (!bot) {
      throw new HttpException(
        { errorCode: 'BOT_001', message: 'Không tìm thấy Bot EA yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    const kind = dto.kind || UploadFileKind.MAIN;
    await this.storageService.verifyUploadedObject(dto.fileKey, `bots/${bot.id}/`);

    const updated = await this.prisma.bot.update({
      where: { id: bot.id },
      data:
        kind === UploadFileKind.DEMO
          ? { demoFileKey: dto.fileKey }
          : { fileKey: dto.fileKey },
    });

    return {
      success: true,
      data: updated,
    };
  }

  async getDemoDownloadUrl(botId: string) {
    const bot = await this.prisma.bot.findUnique({ where: { id: botId } });
    if (!bot || bot.status !== 'APPROVED') {
      throw new HttpException(
        { errorCode: 'BOT_001', message: 'Không tìm thấy Bot EA yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    if (!bot.demoFileKey?.trim()) {
      throw new HttpException(
        { errorCode: 'STORAGE_DEMO_NOT_FOUND', message: 'Sản phẩm này hiện chưa có file dùng thử Demo' },
        HttpStatus.NOT_FOUND,
      );
    }

    const downloadUrl = await this.storageService.getPresignedDownloadUrl(bot.demoFileKey);
    return { success: true, data: { downloadUrl } };
  }

  async updateStatus(botId: string, dto: UpdateBotStatusDto) {
    const bot = await this.prisma.bot.findUnique({
      where: { id: botId },
    });

    if (!bot) {
      throw new HttpException(
        { errorCode: 'BOT_001', message: 'Không tìm thấy Bot EA yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    const updatedBot = await this.prisma.bot.update({
      where: { id: botId },
      data: { status: dto.status },
    });

    return { success: true, data: updatedBot };
  }

  async update(
    botId: string,
    dto: Partial<CreateBotDto> & { status?: BotStatus },
  ) {
    const bot = await this.prisma.bot.findUnique({
      where: { id: botId },
    });

    if (!bot) {
      throw new HttpException(
        { errorCode: 'BOT_001', message: 'Không tìm thấy Bot EA yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    const updatedBot = await this.prisma.bot.update({
      where: { id: botId },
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
        ...(dto.winRate !== undefined && { winRate: dto.winRate }),
        ...(dto.maxDrawdown !== undefined && { maxDrawdown: dto.maxDrawdown }),
        ...(dto.profitFactor !== undefined && { profitFactor: dto.profitFactor }),
        ...(dto.minDeposit !== undefined && { minDeposit: dto.minDeposit }),
        ...(dto.verifyUrl !== undefined && {
          verifyUrl: normalizeVerifyUrl(dto.verifyUrl),
        }),
        ...(dto.status !== undefined && { status: dto.status }),
      },
    });

    return { success: true, data: updatedBot };
  }

  async remove(botId: string) {
    const bot = await this.prisma.bot.findUnique({
      where: { id: botId },
    });

    if (!bot) {
      throw new HttpException(
        { errorCode: 'BOT_001', message: 'Không tìm thấy Bot EA yêu cầu' },
        HttpStatus.NOT_FOUND,
      );
    }

    await this.prisma.$transaction([
      this.prisma.review.deleteMany({ where: { botId } }),
      this.prisma.license.deleteMany({ where: { botId } }),
      this.prisma.order.deleteMany({ where: { botId } }),
      this.prisma.bot.delete({ where: { id: botId } }),
    ]);

    return {
      success: true,
      data: {
        id: botId,
        message: 'Đã xóa Bot EA thành công',
      },
    };
  }
}
