import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({
    description: 'Email đăng nhập (mặc định điền sẵn tài khoản Admin mẫu)',
    example: 'admin@oceanea.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Mật khẩu đăng nhập',
    example: 'Password@123',
  })
  @IsString()
  @IsNotEmpty()
  password: string;
}
