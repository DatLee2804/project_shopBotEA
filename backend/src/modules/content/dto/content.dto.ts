import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CommunityPlatform, ProductPostType, ProductType } from '@prisma/client';

export class CreateProductPostDto {
  @IsEnum(ProductType)
  productType: ProductType;

  @IsString()
  @IsNotEmpty()
  productId: string;

  @IsEnum(ProductPostType)
  postType: ProductPostType;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(15000)
  content: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  version?: string;
}

export class CreateCommunityLinkDto {
  @IsEnum(CommunityPlatform)
  platform: CommunityPlatform;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  subtitle: string;

  @IsUrl({ protocols: ['https'], require_protocol: true })
  url: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  badge?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;
}

export class UpdateCommunityLinkDto {
  @IsOptional()
  @IsEnum(CommunityPlatform)
  platform?: CommunityPlatform;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  subtitle?: string;

  @IsOptional()
  @IsUrl({ protocols: ['https'], require_protocol: true })
  url?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  badge?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;
}
