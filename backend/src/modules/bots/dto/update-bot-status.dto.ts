import { IsEnum } from 'class-validator';
import { BotStatus } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateBotStatusDto {
  @ApiProperty({
    description: 'Trạng thái phê duyệt Bot EA',
    enum: BotStatus,
    example: BotStatus.APPROVED,
  })
  @IsEnum(BotStatus)
  status: BotStatus;
}
