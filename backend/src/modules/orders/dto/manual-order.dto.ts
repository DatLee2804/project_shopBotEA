import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { LicensePlan, ProductType } from '@prisma/client';

export class ManualOrderDto {
  @ApiProperty({
    description: 'Email tài khoản khách hàng đã đăng ký trên hệ thống',
    example: 'customer@example.com',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    description: 'Loại sản phẩm (BOT_EA, INDICATOR, SIGNAL)',
    enum: ProductType,
  })
  @IsEnum(ProductType)
  productType: ProductType;

  @ApiProperty({
    description: 'UUID của sản phẩm tương ứng với productType',
  })
  @IsString()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({
    description: 'Gói bản quyền (MONTHLY_1, MONTHLY_3, YEARLY_1, LIFETIME)',
    enum: LicensePlan,
  })
  @IsEnum(LicensePlan)
  plan: LicensePlan;

  @ApiProperty({
    description: 'Số tiền đã thỏa thuận với khách (USD)',
    example: 99,
  })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  amount: number;

  @ApiPropertyOptional({
    description: 'Phương thức thanh toán (mặc định MANUAL)',
    example: 'MANUAL',
  })
  @IsString()
  @IsOptional()
  paymentMethod?: string;
}
