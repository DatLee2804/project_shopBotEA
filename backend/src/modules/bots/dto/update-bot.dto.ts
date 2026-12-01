import { PartialType, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { BotStatus } from '@prisma/client';
import { CreateBotDto } from './create-bot.dto';

export class UpdateBotDto extends PartialType(CreateBotDto) {
  @ApiPropertyOptional({
    description: 'Trạng thái hiển thị của Bot EA',
    enum: BotStatus,
    example: BotStatus.APPROVED,
  })
  @IsEnum(BotStatus)
  @IsOptional()
  status?: BotStatus;
}

