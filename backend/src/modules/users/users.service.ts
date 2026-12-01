import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    const users = await this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        balance: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return { success: true, data: users };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        balance: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new HttpException(
        { errorCode: 'AUTH_001', message: 'User not found' },
        HttpStatus.UNAUTHORIZED,
      );
    }

    return { success: true, data: user };
  }

  async upgradeToSeller(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new HttpException(
        { errorCode: 'AUTH_001', message: 'User not found' },
        HttpStatus.UNAUTHORIZED,
      );
    }

    if (user.role === Role.SELLER || user.role === Role.ADMIN) {
      throw new HttpException(
        { errorCode: 'AUTH_003', message: 'User is already a seller or admin' },
        HttpStatus.FORBIDDEN,
      );
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { role: Role.SELLER },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        balance: true,
      },
    });

    return { success: true, data: updatedUser };
  }

  async updateProfile(userId: string, dto: { fullName?: string }) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new HttpException(
        { errorCode: 'AUTH_001', message: 'Không tìm thấy tài khoản người dùng' },
        HttpStatus.NOT_FOUND,
      );
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(dto.fullName !== undefined && { fullName: dto.fullName }),
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        balance: true,
        updatedAt: true,
      },
    });

    return { success: true, data: updated };
  }

  async remove(userId: string, currentAdminId: string) {
    if (userId === currentAdminId) {
      throw new HttpException(
        { errorCode: 'AUTH_003', message: 'Không thể tự xóa tài khoản Admin đang đăng nhập' },
        HttpStatus.BAD_REQUEST,
      );
    }

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new HttpException(
        { errorCode: 'AUTH_001', message: 'Không tìm thấy tài khoản người dùng' },
        HttpStatus.NOT_FOUND,
      );
    }

    await this.prisma.$transaction([
      this.prisma.review.deleteMany({ where: { userId } }),
      this.prisma.license.deleteMany({ where: { userId } }),
      this.prisma.order.deleteMany({ where: { userId } }),
      this.prisma.user.delete({ where: { id: userId } }),
    ]);

    return {
      success: true,
      data: { id: userId, message: 'Đã xóa người dùng thành công' },
    };
  }
}
