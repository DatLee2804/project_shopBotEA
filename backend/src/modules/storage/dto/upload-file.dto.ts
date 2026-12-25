import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum UploadFileKind {
  MAIN = 'main',
  DEMO = 'demo',
}

export class RequestUploadUrlDto {
  @ApiProperty({
    description: 'Tên file thực thi (.ex4 hoặc .ex5)',
    example: 'allbothub_gold_v2.ex5',
  })
  @IsString()
  @IsNotEmpty()
  fileName: string;

  @ApiProperty({
    description: 'Dung lượng file theo byte (tối đa 25MB)',
    example: 524288,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(25 * 1024 * 1024)
  fileSize: number;

  @ApiPropertyOptional({
    description: 'Loại file: main (file chính) hoặc demo (file dùng thử)',
    enum: UploadFileKind,
    default: UploadFileKind.MAIN,
  })
  @IsEnum(UploadFileKind)
  @IsOptional()
  kind?: UploadFileKind;
}

export class ConfirmUploadDto {
  @ApiProperty({
    description: 'Key trả về từ bước lấy link ký sẵn',
  })
  @IsString()
  @IsNotEmpty()
  fileKey: string;

  @ApiPropertyOptional({
    description: 'Loại file: main hoặc demo',
    enum: UploadFileKind,
    default: UploadFileKind.MAIN,
  })
  @IsEnum(UploadFileKind)
  @IsOptional()
  kind?: UploadFileKind;
}
