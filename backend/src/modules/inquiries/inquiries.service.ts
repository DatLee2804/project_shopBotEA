import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateInquiryDto } from './dto/create-inquiry.dto';
import { InquiryStatus } from '@prisma/client';

@Injectable()
export class InquiriesService {
  private readonly logger = new Logger(InquiriesService.name);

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

    // Chờ gửi xong thông báo Telegram (có timeout ngắn) vì chạy serverless; nếu lỗi vẫn trả thành công
    await this.notifyTelegram(inquiry);

    return {
      success: true,
      data: inquiry,
      message: 'Đã tiếp nhận yêu cầu liên hệ thành công! Đội ngũ AllBotHub sẽ liên hệ lại sớm nhất.',
    };
  }

  private async notifyTelegram(inquiry: {
    id: string;
    fullName: string;
    phone: string;
    email: string | null;
    telegram: string | null;
    productType: string;
    productTitle: string;
    rentalPlan: string;
    capitalRange: string | null;
    note: string | null;
  }) {
    const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
    const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
    if (!botToken || !chatId) {
      return;
    }

    const lines = [
      '📩 Yêu cầu tư vấn mới - AllBotHub',
      `• Khách: ${inquiry.fullName}`,
      `• SĐT/Zalo: ${inquiry.phone}`,
      inquiry.email ? `• Email: ${inquiry.email}` : null,
      inquiry.telegram ? `• Telegram: ${inquiry.telegram}` : null,
      `• Sản phẩm: [${inquiry.productType}] ${inquiry.productTitle}`,
      `• Gói: ${inquiry.rentalPlan}`,
      inquiry.capitalRange ? `• Vốn dự kiến: ${inquiry.capitalRange}` : null,
      inquiry.note ? `• Ghi chú: ${inquiry.note}` : null,
    ].filter(Boolean);

    try {
      const response = await fetch(
        `https://api.telegram.org/bot${botToken}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: lines.join('\n'),
            disable_web_page_preview: true,
          }),
          signal: AbortSignal.timeout(3500),
        },
      );

      if (!response.ok) {
        this.logger.warn(`Telegram alert returned HTTP ${response.status} for inquiry ${inquiry.id}`);
      }
    } catch (err) {
      this.logger.warn(
        `Telegram alert failed for inquiry ${inquiry.id}: ${err instanceof Error ? err.message : 'unknown error'}`,
      );
    }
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
