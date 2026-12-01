import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiPropertyOptional({
    description: 'Họ và tên mới của người dùng',
    example: 'OceanEA Admin Updated',
  })
  @IsString()
  @IsOptional()
  fullName?: string;
}

