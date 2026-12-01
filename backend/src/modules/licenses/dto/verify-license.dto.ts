import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class VerifyLicenseDto {
  @ApiProperty({
    description: 'Mã License Key cấp cho Bot EA, Indicator hoặc Signal',
    example: 'EA-DEMO-2026-8888',
  })
  @IsString()
  @IsNotEmpty()
  licenseKey: string;

  @ApiPropertyOptional({
    description: 'Số tài khoản MT4/MT5 gửi từ hàm OnInit() qua WebRequest',
    example: '88990011',
  })
  @IsString()
  @IsOptional()
  accountNumber?: string;

  @ApiPropertyOptional({
    description: 'Tên trường thay thế cho số tài khoản MT4/MT5',
    example: '88990011',
  })
  @IsString()
  @IsOptional()
  mtAccountNo?: string;

  @ApiPropertyOptional({
    description: 'UUID của Bot EA (nếu kiểm tra khớp sản phẩm Bot)',
  })
  @IsString()
  @IsOptional()
  botId?: string;

  @ApiPropertyOptional({
    description: 'UUID của Indicator (nếu kiểm tra khớp sản phẩm Indicator)',
  })
  @IsString()
  @IsOptional()
  indicatorId?: string;

  @ApiPropertyOptional({
    description: 'UUID của Signal (nếu kiểm tra khớp kênh Tín hiệu)',
  })
  @IsString()
  @IsOptional()
  signalId?: string;
}
