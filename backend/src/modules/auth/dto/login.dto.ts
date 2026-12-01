import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({
    description: 'Email hoặc tên tài khoản đăng nhập (VD: admin, amdin hoặc admin@oceanea.com)',
    example: 'admin',
  })
  @IsString()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    description: 'Mật khẩu đăng nhập',
    example: '123456',
  })
  @IsString()
  @IsNotEmpty()
  password: string;
}
