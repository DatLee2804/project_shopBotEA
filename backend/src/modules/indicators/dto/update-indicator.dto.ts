import { PartialType, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { IndicatorStatus } from '@prisma/client';
import { CreateIndicatorDto } from './create-indicator.dto';

export class UpdateIndicatorDto extends PartialType(CreateIndicatorDto) {
  @ApiPropertyOptional({
    description: 'Trạng thái hiển thị của Indicator',
    enum: IndicatorStatus,
    example: IndicatorStatus.APPROVED,
  })
  @IsEnum(IndicatorStatus)
  @IsOptional()
  status?: IndicatorStatus;
}

