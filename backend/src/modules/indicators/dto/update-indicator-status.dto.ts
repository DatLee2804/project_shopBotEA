import { IsEnum } from 'class-validator';
import { IndicatorStatus } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateIndicatorStatusDto {
  @ApiProperty({
    description: 'Trạng thái phê duyệt Indicator',
    enum: IndicatorStatus,
    example: IndicatorStatus.APPROVED,
  })
  @IsEnum(IndicatorStatus)
  status: IndicatorStatus;
}
