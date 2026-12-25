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
import { BotsService } from './bots.service';
import { CreateBotDto } from './dto/create-bot.dto';
import { UpdateBotDto } from './dto/update-bot.dto';
import { UpdateBotStatusDto } from './dto/update-bot-status.dto';
import { QueryBotsDto } from './dto/query-bots.dto';
import {
  ConfirmUploadDto,
  RequestUploadUrlDto,
} from '../storage/dto/upload-file.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Role } from '@prisma/client';

@ApiTags('2. Bots EA (CRUD Bot giao dịch tự động)')
@Controller('bots')
export class BotsController {
  constructor(private readonly botsService: BotsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: '[READ] Lấy danh sách Bot EA (có tìm kiếm, lọc nền tảng, phân trang)' })
  findAll(@Query() query: QueryBotsDto) {
    return this.botsService.findAll(query);
  }

  @Public()
  @Get('id/:id')
  @ApiOperation({ summary: '[READ] Lấy chi tiết Bot EA theo UUID' })
  @ApiParam({ name: 'id', description: 'UUID của Bot EA' })
  findById(@Param('id') id: string) {
    return this.botsService.findById(id);
  }

  @Public()
  @Get(':slug')
  @ApiOperation({
    summary: '[READ] Lấy chi tiết Bot EA theo đường dẫn Slug',
    description: 'Ví dụ slug: `oceangold-scalper-pro-xauusd`',
  })
  @ApiParam({ name: 'slug', example: 'oceangold-scalper-pro-xauusd' })
  findBySlug(@Param('slug') slug: string) {
    return this.botsService.findBySlug(slug);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Post()
  @ApiOperation({ summary: '[CREATE] Tạo sản phẩm Bot EA mới (Yêu cầu quyền ADMIN)' })
  create(
    @Body() dto: CreateBotDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.botsService.create(dto, user.id);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id')
  @ApiOperation({ summary: '[UPDATE] Cập nhật toàn bộ thông tin Bot EA theo ID (Yêu cầu quyền ADMIN)' })
  @ApiParam({ name: 'id', description: 'UUID của Bot EA cần chỉnh sửa' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateBotDto,
  ) {
    return this.botsService.update(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id/status')
  @ApiOperation({ summary: '[UPDATE] Cập nhật nhanh trạng thái duyệt Bot EA (APPROVED / PENDING / REJECTED)' })
  @ApiParam({ name: 'id', description: 'UUID của Bot EA' })
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateBotStatusDto,
  ) {
    return this.botsService.updateStatus(id, dto);
  }

  @Public()
  @Get(':id/demo-download')
  @ApiOperation({ summary: '[READ] Lấy link tải file dùng thử Demo của Bot EA (nếu có)' })
  getDemoDownloadUrl(@Param('id') id: string) {
    return this.botsService.getDemoDownloadUrl(id);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Post(':id/upload')
  @ApiOperation({ summary: 'Tạo link ký sẵn upload file .ex4/.ex5 lên Cloudflare R2 cho Bot EA' })
  upload(
    @Param('id') id: string,
    @Body() dto: RequestUploadUrlDto,
  ) {
    return this.botsService.requestUploadUrl(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Post(':id/upload/confirm')
  @ApiOperation({ summary: 'Xác nhận file đã upload lên R2 và cập nhật fileKey/demoFileKey cho Bot EA' })
  confirmUpload(
    @Param('id') id: string,
    @Body() dto: ConfirmUploadDto,
  ) {
    return this.botsService.confirmUpload(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(':id')
  @ApiOperation({ summary: '[DELETE] Xóa sản phẩm Bot EA theo ID (Yêu cầu quyền ADMIN)' })
  @ApiParam({ name: 'id', description: 'UUID của Bot EA cần xóa' })
  remove(@Param('id') id: string) {
    return this.botsService.remove(id);
  }
}
