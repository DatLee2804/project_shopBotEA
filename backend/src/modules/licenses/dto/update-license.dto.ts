import { IsBoolean, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class UpdateLicenseDto {
  @ApiPropertyOptional({
    description: 'Kích hoạt hoặc khóa License Key (true = hoạt động, false = khóa)',
    example: true,
  })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'Số tài khoản MT4/MT5 gắn cứng với License',
    example: '88990011',
  })
  @IsString()
  @IsOptional()
  mtAccountNo?: string;

  @ApiPropertyOptional({
    description: 'Số lần đã Reset tài khoản trong tháng',
    example: 0,
    minimum: 0,
  })
  @IsInt()
  @Min(0)
  @Type(() => Number)
  @IsOptional()
  resetCount?: number;
}

