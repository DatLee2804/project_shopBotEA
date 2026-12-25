import {
  Controller,
  Get,
  Patch,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { LicensesService } from './licenses.service';
import { VerifyLicenseDto } from './dto/verify-license.dto';
import { UpdateLicenseDto } from './dto/update-license.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { RateLimit } from '../../common/rate-limit/rate-limit.decorator';
import { Role } from '@prisma/client';

@ApiTags('5. Licenses (CRUD & Xác thực License Key)')
@Controller('licenses')
export class LicensesController {
  constructor(private readonly licensesService: LicensesService) {}

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Get()
  @ApiOperation({ summary: '[READ] Xem toàn bộ License Key trên hệ thống (Quyền ADMIN)' })
  findAll() {
    return this.licensesService.findAll();
  }

  @ApiBearerAuth()
  @Get('my-licenses')
  @ApiOperation({ summary: '[READ] Xem kho License Key của tài khoản đang đăng nhập' })
  getMyLicenses(@CurrentUser() user: { id: string }) {
    return this.licensesService.getMyLicenses(user.id);
  }

  @Public()
  @RateLimit('license_verify', 30, 60)
  @Post('verify')
  @ApiOperation({
    summary: 'Xác thực License Key từ MT4/MT5 WebRequest (Không cần JWT)',
  })
  verify(@Body() dto: VerifyLicenseDto) {
    return this.licensesService.verify(dto);
  }

  @ApiBearerAuth()
  @Patch(':id/reset-account')
  @ApiOperation({ summary: '[UPDATE] Gỡ số tài khoản MT4/MT5 gắn với License (tối đa 2 lần/tháng)' })
  @ApiParam({ name: 'id', description: 'UUID của License' })
  resetAccount(
    @Param('id') id: string,
    @CurrentUser() user: { id: string },
  ) {
    return this.licensesService.resetAccount(id, user.id);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id')
  @ApiOperation({ summary: '[UPDATE] Chỉnh sửa / Khóa / Mở khóa License Key (Quyền ADMIN)' })
  @ApiParam({ name: 'id', description: 'UUID của License cần cập nhật' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateLicenseDto,
  ) {
    return this.licensesService.update(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(':id')
  @ApiOperation({ summary: '[DELETE] Xóa License Key theo ID (Quyền ADMIN)' })
  @ApiParam({ name: 'id', description: 'UUID của License cần xóa' })
  remove(@Param('id') id: string) {
    return this.licensesService.remove(id);
  }
}
