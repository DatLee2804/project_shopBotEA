import { IsEnum } from 'class-validator';
import { InquiryStatus } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateInquiryStatusDto {
  @ApiProperty({
    description: 'Trạng thái xử lý yêu cầu liên hệ (NEW, CONTACTED, CLOSED)',
    enum: InquiryStatus,
    example: InquiryStatus.CONTACTED,
  })
  @IsEnum(InquiryStatus)
  status: InquiryStatus;
}
