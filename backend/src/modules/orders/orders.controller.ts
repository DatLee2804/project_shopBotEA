import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CheckoutDto } from './dto/checkout.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Role } from '@prisma/client';

@ApiTags('4. Orders (CRUD Đơn hàng & Thanh toán)')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Get()
  @ApiOperation({ summary: '[READ] Xem toàn bộ đơn hàng trên hệ thống (Quyền ADMIN)' })
  findAll() {
    return this.ordersService.findAll();
  }

  @ApiBearerAuth()
  @Get('my-purchases')
  @ApiOperation({ summary: '[READ] Xem danh sách đơn hàng đã mua của tôi' })
  getMyPurchases(@CurrentUser() user: { id: string }) {
    return this.ordersService.getMyPurchases(user.id);
  }

  @ApiBearerAuth()
  @Post('checkout')
  @ApiOperation({
    summary: '[CREATE] Thanh toán mua Bot EA hoặc Indicator (Tự động sinh License Key)',
  })
  checkout(
    @Body() dto: CheckoutDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.ordersService.checkout(dto, user.id);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id/status')
  @ApiOperation({ summary: '[UPDATE] Cập nhật trạng thái đơn hàng theo ID (Quyền ADMIN)' })
  @ApiParam({ name: 'id', description: 'UUID của đơn hàng' })
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateStatus(id, dto.status);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(':id')
  @ApiOperation({ summary: '[DELETE] Xóa đơn hàng theo ID (Quyền ADMIN)' })
  @ApiParam({ name: 'id', description: 'UUID của đơn hàng cần xóa' })
  remove(@Param('id') id: string) {
    return this.ordersService.remove(id);
  }

  @ApiBearerAuth()
  @Get(':botId/download')
  @ApiOperation({ summary: '[READ] Lấy link tải file gốc .ex4/.ex5 cho sản phẩm đã sở hữu' })
  @ApiParam({ name: 'botId', description: 'UUID của Bot EA hoặc Indicator' })
  getDownloadUrl(
    @Param('botId') botId: string,
    @CurrentUser() user: { id: string },
  ) {
    return this.ordersService.getDownloadUrl(botId, user.id);
  }

  @Public()
  @Post('webhook')
  @ApiOperation({ summary: 'Webhook nhận thông báo từ cổng thanh toán' })
  handleWebhook(@Body() body: Record<string, any>) {
    return this.ordersService.handleWebhook(body);
  }
}
