import { PartialType, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { SignalStatus } from '@prisma/client';
import { CreateSignalDto } from './create-signal.dto';

export class UpdateSignalDto extends PartialType(CreateSignalDto) {
  @ApiPropertyOptional({
    description: 'Trạng thái hiển thị của Signal',
    enum: SignalStatus,
    example: SignalStatus.APPROVED,
  })
  @IsEnum(SignalStatus)
  @IsOptional()
  status?: SignalStatus;
}
