import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ProductPostType, ProductType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateCommunityLinkDto,
  CreateProductPostDto,
  UpdateCommunityLinkDto,
} from './dto/content.dto';

@Injectable()
export class ContentService {
  constructor(private prisma: PrismaService) {}

  private parseProductType(raw: string): ProductType {
    const upper = (raw || '').toUpperCase();
    if (upper === 'BOT_EA' || upper === 'BOT') return ProductType.BOT_EA;
    if (upper === 'INDICATOR') return ProductType.INDICATOR;
    if (upper === 'SIGNAL') return ProductType.SIGNAL;
    throw new HttpException(
      { errorCode: 'CNT_001', message: 'Loại sản phẩm không hợp lệ' },
      HttpStatus.BAD_REQUEST,
    );
  }

  private productFilter(productType: ProductType, productId: string) {
    if (productType === ProductType.INDICATOR) return { indicatorId: productId };
    if (productType === ProductType.SIGNAL) return { signalId: productId };
    return { botId: productId };
  }

  async getProductPosts(
    rawType: string,
    productId: string,
    postType?: ProductPostType,
  ) {
    const productType = this.parseProductType(rawType);
    const filter = this.productFilter(productType, productId);

    const posts = await this.prisma.productPost.findMany({
      where: {
        ...filter,
        ...(postType ? { postType } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });

    return { success: true, data: posts };
  }

  async createProductPost(dto: CreateProductPostDto, authorId: string) {
    const filter = this.productFilter(dto.productType, dto.productId);
    const post = await this.prisma.productPost.create({
      data: {
        productType: dto.productType,
        ...filter,
        postType: dto.postType,
        title: dto.title.trim(),
        content: dto.content.trim(),
        version: dto.version?.trim() || null,
        authorId,
      },
    });
    return { success: true, data: post };
  }

  async deleteProductPost(id: string) {
    const existing = await this.prisma.productPost.findUnique({ where: { id } });
    if (!existing) {
      throw new HttpException(
        { errorCode: 'CNT_002', message: 'Không tìm thấy bài đăng' },
        HttpStatus.NOT_FOUND,
      );
    }
    await this.prisma.productPost.delete({ where: { id } });
    return { success: true, data: { id } };
  }

  async getCommunityLinks(includeInactive = false) {
    const links = await this.prisma.communityLink.findMany({
      where: includeInactive ? {} : { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    return { success: true, data: links };
  }

  async createCommunityLink(dto: CreateCommunityLinkDto) {
    const link = await this.prisma.communityLink.create({
      data: {
        platform: dto.platform,
        title: dto.title.trim(),
        subtitle: dto.subtitle.trim(),
        url: dto.url.trim(),
        badge: dto.badge?.trim() || null,
        isActive: dto.isActive ?? true,
        sortOrder: dto.sortOrder ?? 0,
      },
    });
    return { success: true, data: link };
  }

  async updateCommunityLink(id: string, dto: UpdateCommunityLinkDto) {
    const existing = await this.prisma.communityLink.findUnique({ where: { id } });
    if (!existing) {
      throw new HttpException(
        { errorCode: 'CNT_003', message: 'Không tìm thấy liên kết cộng đồng' },
        HttpStatus.NOT_FOUND,
      );
    }
    const updated = await this.prisma.communityLink.update({
      where: { id },
      data: {
        ...(dto.platform !== undefined && { platform: dto.platform }),
        ...(dto.title !== undefined && { title: dto.title.trim() }),
        ...(dto.subtitle !== undefined && { subtitle: dto.subtitle.trim() }),
        ...(dto.url !== undefined && { url: dto.url.trim() }),
        ...(dto.badge !== undefined && { badge: dto.badge.trim() || null }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
      },
    });
    return { success: true, data: updated };
  }

  async deleteCommunityLink(id: string) {
    const existing = await this.prisma.communityLink.findUnique({ where: { id } });
    if (!existing) {
      throw new HttpException(
        { errorCode: 'CNT_003', message: 'Không tìm thấy liên kết cộng đồng' },
        HttpStatus.NOT_FOUND,
      );
    }
    await this.prisma.communityLink.delete({ where: { id } });
    return { success: true, data: { id } };
  }
}
