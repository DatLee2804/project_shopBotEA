import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { SignalsService } from './signals.service';
import { CreateSignalDto } from './dto/create-signal.dto';
import { UpdateSignalDto } from './dto/update-signal.dto';
import { UpdateSignalStatusDto } from './dto/update-signal-status.dto';
import { QuerySignalsDto } from './dto/query-signals.dto';
import {
  ConfirmUploadDto,
  RequestUploadUrlDto,
} from '../storage/dto/upload-file.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Role } from '@prisma/client';

@ApiTags('3.5. Signals (CRUD Tín hiệu Copy Trade)')
@Controller('signals')
export class SignalsController {
  constructor(private readonly signalsService: SignalsService) {}

  @Public()
  @Get()
  @ApiOperation({
    summary: '[READ] Lấy danh sách Tín hiệu Copy Trade (lọc category, rủi ro, nền tảng, phân trang)',
  })
  findAll(@Query() query: QuerySignalsDto) {
    return this.signalsService.findAll(query);
  }

  @Public()
  @Get('id/:id')
  @ApiOperation({ summary: '[READ] Lấy chi tiết Signal theo UUID' })
  @ApiParam({ name: 'id', description: 'UUID của Signal' })
  findById(@Param('id') id: string) {
    return this.signalsService.findById(id);
  }

  @Public()
  @Get(':slug')
  @ApiOperation({
    summary: '[READ] Lấy chi tiết Signal theo đường dẫn Slug',
    description: 'Ví dụ slug: `oceanalpha-gold-institutional-live`',
  })
  @ApiParam({ name: 'slug', example: 'oceanalpha-gold-institutional-live' })
  findBySlug(@Param('slug') slug: string) {
    return this.signalsService.findBySlug(slug);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Post()
  @ApiOperation({ summary: '[CREATE] Tạo kênh Tín hiệu Giao dịch (Signal) mới (Yêu cầu quyền ADMIN)' })
  create(
    @Body() dto: CreateSignalDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.signalsService.create(dto, user.id);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id')
  @ApiOperation({ summary: '[UPDATE] Cập nhật thông tin Signal theo ID (Yêu cầu quyền ADMIN)' })
  @ApiParam({ name: 'id', description: 'UUID của Signal cần chỉnh sửa' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateSignalDto,
  ) {
    return this.signalsService.update(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id/status')
  @ApiOperation({ summary: '[UPDATE] Cập nhật nhanh trạng thái duyệt Signal (APPROVED / PENDING / REJECTED)' })
  @ApiParam({ name: 'id', description: 'UUID của Signal' })
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateSignalStatusDto,
  ) {
    return this.signalsService.updateStatus(id, dto);
  }

  @Public()
  @Get(':id/demo-download')
  @ApiOperation({ summary: '[READ] Lấy link tải file dùng thử Demo của Signal (nếu có)' })
  getDemoDownloadUrl(@Param('id') id: string) {
    return this.signalsService.getDemoDownloadUrl(id);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Post(':id/upload')
  @ApiOperation({ summary: 'Tạo link ký sẵn upload file EA Copier lên Cloudflare R2 cho Signal' })
  upload(@Param('id') id: string, @Body() dto: RequestUploadUrlDto) {
    return this.signalsService.requestUploadUrl(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Post(':id/upload/confirm')
  @ApiOperation({ summary: 'Xác nhận file đã upload lên R2 và cập nhật fileKey/demoFileKey cho Signal' })
  confirmUpload(@Param('id') id: string, @Body() dto: ConfirmUploadDto) {
    return this.signalsService.confirmUpload(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(':id')
  @ApiOperation({ summary: '[DELETE] Xóa kênh Tín hiệu Signal theo ID (Yêu cầu quyền ADMIN)' })
  @ApiParam({ name: 'id', description: 'UUID của Signal cần xóa' })
  remove(@Param('id') id: string) {
    return this.signalsService.remove(id);
  }
}
