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
import { IndicatorsService } from './indicators.service';
import { CreateIndicatorDto } from './dto/create-indicator.dto';
import { UpdateIndicatorDto } from './dto/update-indicator.dto';
import { UpdateIndicatorStatusDto } from './dto/update-indicator-status.dto';
import { QueryIndicatorsDto } from './dto/query-indicators.dto';
import {
  ConfirmUploadDto,
  RequestUploadUrlDto,
} from '../storage/dto/upload-file.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Role } from '@prisma/client';

@ApiTags('3. Indicators (CRUD Chỉ báo kỹ thuật)')
@Controller('indicators')
export class IndicatorsController {
  constructor(private readonly indicatorsService: IndicatorsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: '[READ] Lấy danh sách Indicator (lọc category, nền tảng, non-repaint, phân trang)' })
  findAll(@Query() query: QueryIndicatorsDto) {
    return this.indicatorsService.findAll(query);
  }

  @Public()
  @Get('id/:id')
  @ApiOperation({ summary: '[READ] Lấy chi tiết Indicator theo UUID' })
  @ApiParam({ name: 'id', description: 'UUID của Indicator' })
  findById(@Param('id') id: string) {
    return this.indicatorsService.findById(id);
  }

  @Public()
  @Get(':slug')
  @ApiOperation({
    summary: '[READ] Lấy chi tiết Indicator theo đường dẫn Slug',
    description: 'Ví dụ slug: `ocean-smc-orderblock-liquidity-pro`',
  })
  @ApiParam({ name: 'slug', example: 'ocean-smc-orderblock-liquidity-pro' })
  findBySlug(@Param('slug') slug: string) {
    return this.indicatorsService.findBySlug(slug);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Post()
  @ApiOperation({ summary: '[CREATE] Tạo sản phẩm Indicator mới (Yêu cầu quyền ADMIN)' })
  create(
    @Body() dto: CreateIndicatorDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.indicatorsService.create(dto, user.id);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id')
  @ApiOperation({ summary: '[UPDATE] Cập nhật thông tin Indicator theo ID (Yêu cầu quyền ADMIN)' })
  @ApiParam({ name: 'id', description: 'UUID của Indicator cần chỉnh sửa' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateIndicatorDto,
  ) {
    return this.indicatorsService.update(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id/status')
  @ApiOperation({ summary: '[UPDATE] Cập nhật nhanh trạng thái duyệt Indicator (APPROVED / PENDING / REJECTED)' })
  @ApiParam({ name: 'id', description: 'UUID của Indicator' })
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateIndicatorStatusDto,
  ) {
    return this.indicatorsService.updateStatus(id, dto);
  }

  @Public()
  @Get(':id/demo-download')
  @ApiOperation({ summary: '[READ] Lấy link tải file dùng thử Demo của Indicator (nếu có)' })
  getDemoDownloadUrl(@Param('id') id: string) {
    return this.indicatorsService.getDemoDownloadUrl(id);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Post(':id/upload')
  @ApiOperation({ summary: 'Tạo link ký sẵn upload file .ex4/.ex5 lên Cloudflare R2 cho Indicator' })
  upload(@Param('id') id: string, @Body() dto: RequestUploadUrlDto) {
    return this.indicatorsService.requestUploadUrl(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Post(':id/upload/confirm')
  @ApiOperation({ summary: 'Xác nhận file đã upload lên R2 và cập nhật fileKey/demoFileKey cho Indicator' })
  confirmUpload(@Param('id') id: string, @Body() dto: ConfirmUploadDto) {
    return this.indicatorsService.confirmUpload(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(':id')
  @ApiOperation({ summary: '[DELETE] Xóa sản phẩm Indicator theo ID (Yêu cầu quyền ADMIN)' })
  @ApiParam({ name: 'id', description: 'UUID của Indicator cần xóa' })
  remove(@Param('id') id: string) {
    return this.indicatorsService.remove(id);
  }
}
