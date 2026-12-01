import {
  Controller,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Role } from '@prisma/client';

@ApiTags('6. Users (CRUD Người dùng & Hồ sơ)')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Get()
  @ApiOperation({ summary: '[READ] Lấy danh sách toàn bộ người dùng (Quyền ADMIN)' })
  findAll() {
    return this.usersService.findAll();
  }

  @Get('profile')
  @ApiOperation({ summary: '[READ] Xem hồ sơ cá nhân của tài khoản đang đăng nhập' })
  getProfile(@CurrentUser() user: { id: string }) {
    return this.usersService.getProfile(user.id);
  }

  @Patch('profile')
  @ApiOperation({ summary: '[UPDATE] Cập nhật thông tin hồ sơ cá nhân' })
  updateProfile(
    @CurrentUser() user: { id: string },
    @Body() dto: UpdateProfileDto,
  ) {
    return this.usersService.updateProfile(user.id, dto);
  }

  @Patch('upgrade-to-seller')
  @ApiOperation({ summary: '[UPDATE] Nâng cấp vai trò tài khoản lên SELLER' })
  upgradeToSeller(@CurrentUser() user: { id: string }) {
    return this.usersService.upgradeToSeller(user.id);
  }

  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(':id')
  @ApiOperation({ summary: '[DELETE] Xóa tài khoản người dùng theo ID (Quyền ADMIN)' })
  @ApiParam({ name: 'id', description: 'UUID của người dùng cần xóa' })
  remove(
    @Param('id') id: string,
    @CurrentUser() admin: { id: string },
  ) {
    return this.usersService.remove(id, admin.id);
  }
}
