import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { InquiriesService } from './inquiries.service';
import { CreateInquiryDto } from './dto/create-inquiry.dto';
import { UpdateInquiryStatusDto } from './dto/update-inquiry-status.dto';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { RateLimit } from '../../common/rate-limit/rate-limit.decorator';
import { Role } from '@prisma/client';

@ApiTags('7. Inquiries (Form Liên hệ Thuê Bot / Indicator / Signal)')
@Controller('inquiries')
export class InquiriesController {
  constructor(private readonly inquiriesService: InquiriesService) {}

  @Public()
  @RateLimit('inquiries_create', 5, 60)
  @Post()
  @ApiOperation({
    summary: '[CREATE] Khách hàng gửi yêu cầu liên hệ thuê Bot EA / Indicator / Signal (Không cần đăng nhập)',
  })
  create(@Body() dto: CreateInquiryDto) {
    return this.inquiriesService.create(dto);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Get()
  @ApiOperation({ summary: '[READ] Xem danh sách toàn bộ yêu cầu liên hệ từ khách hàng (Quyền ADMIN)' })
  findAll() {
    return this.inquiriesService.findAll();
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id/status')
  @ApiOperation({ summary: '[UPDATE] Cập nhật trạng thái chăm sóc yêu cầu (NEW / CONTACTED / CLOSED)' })
  @ApiParam({ name: 'id', description: 'UUID của yêu cầu liên hệ' })
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateInquiryStatusDto,
  ) {
    return this.inquiriesService.updateStatus(id, dto.status);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(':id')
  @ApiOperation({ summary: '[DELETE] Xóa yêu cầu liên hệ theo ID (Quyền ADMIN)' })
  @ApiParam({ name: 'id', description: 'UUID của yêu cầu liên hệ' })
  remove(@Param('id') id: string) {
    return this.inquiriesService.remove(id);
  }
}
