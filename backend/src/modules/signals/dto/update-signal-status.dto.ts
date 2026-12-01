import { IsEnum } from 'class-validator';
import { SignalStatus } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateSignalStatusDto {
  @ApiProperty({
    description: 'Trạng thái phê duyệt Signal',
    enum: SignalStatus,
    example: SignalStatus.APPROVED,
  })
  @IsEnum(SignalStatus)
  status: SignalStatus;
}
