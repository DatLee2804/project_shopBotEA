import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateInquiryDto } from './dto/create-inquiry.dto';
import { InquiryStatus } from '@prisma/client';

@Injectable()
export class InquiriesService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateInquiryDto) {
    const inquiry = await this.prisma.contactRequest.create({
      data: {
        fullName: dto.fullName.trim(),
        phone: dto.phone.trim(),
        email: dto.email?.trim() || null,
        telegram: dto.telegram?.trim() || null,
        productType: dto.productType,
        productId: dto.productId || null,
        productTitle: dto.productTitle.trim(),
        rentalPlan: dto.rentalPlan || 'Thuê 1 Tháng',
        capitalRange: dto.capitalRange || null,
        note: dto.note?.trim() || null,
        status: InquiryStatus.NEW,
      },
    });

    return {
      success: true,
      data: inquiry,
      message: 'Đã tiếp nhận yêu cầu liên hệ thành công! Đội ngũ OceanEA sẽ liên hệ lại sớm nhất.',
    };
  }

  async findAll() {
    const items = await this.prisma.contactRequest.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return {
      success: true,
      data: items,
    };
  }

  async updateStatus(id: string, status: InquiryStatus) {
    const existing = await this.prisma.contactRequest.findUnique({ where: { id } });
    if (!existing) {
      throw new HttpException(
        { errorCode: 'INQ_001', message: 'Không tìm thấy yêu cầu liên hệ này' },
        HttpStatus.NOT_FOUND,
      );
    }

    const updated = await this.prisma.contactRequest.update({
      where: { id },
      data: { status },
    });

    return { success: true, data: updated };
  }

  async remove(id: string) {
    const existing = await this.prisma.contactRequest.findUnique({ where: { id } });
    if (!existing) {
      throw new HttpException(
        { errorCode: 'INQ_001', message: 'Không tìm thấy yêu cầu liên hệ này' },
        HttpStatus.NOT_FOUND,
      );
    }

    await this.prisma.contactRequest.delete({ where: { id } });
    return {
      success: true,
      data: { id, message: 'Đã xóa yêu cầu liên hệ thành công' },
    };
  }
}
