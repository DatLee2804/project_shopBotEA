import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ProductPostType, Role } from '@prisma/client';
import { ContentService } from './content.service';
import {
  CreateCommunityLinkDto,
  CreateProductPostDto,
  UpdateCommunityLinkDto,
} from './dto/content.dto';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';

@ApiTags('9. Content (Hướng dẫn, Cập nhật & Liên kết Cộng đồng)')
@Controller('content')
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @Public()
  @Get('posts/:productType/:productId')
  @ApiOperation({ summary: '[READ] Lấy bài Hướng dẫn & What\'s new của sản phẩm' })
  getProductPosts(
    @Param('productType') productType: string,
    @Param('productId') productId: string,
    @Query('postType') postType?: ProductPostType,
  ) {
    return this.contentService.getProductPosts(productType, productId, postType);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Post('posts')
  @ApiOperation({ summary: '[CREATE] Admin đăng bài Hướng dẫn hoặc What\'s new' })
  createProductPost(
    @Body() dto: CreateProductPostDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.contentService.createProductPost(dto, user.id);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Delete('posts/:id')
  @ApiOperation({ summary: '[DELETE] Admin xóa bài đăng sản phẩm' })
  deleteProductPost(@Param('id') id: string) {
    return this.contentService.deleteProductPost(id);
  }

  @Public()
  @Get('community')
  @ApiOperation({ summary: '[READ] Lấy danh sách liên kết cộng đồng đang hoạt động' })
  getCommunityLinks() {
    return this.contentService.getCommunityLinks(false);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Get('community/admin')
  @ApiOperation({ summary: '[READ] Admin xem toàn bộ liên kết cộng đồng (gồm cả ẩn)' })
  getAllCommunityLinks() {
    return this.contentService.getCommunityLinks(true);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Post('community')
  @ApiOperation({ summary: '[CREATE] Admin thêm liên kết cộng đồng mới' })
  createCommunityLink(@Body() dto: CreateCommunityLinkDto) {
    return this.contentService.createCommunityLink(dto);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Patch('community/:id')
  @ApiOperation({ summary: '[UPDATE] Admin cập nhật liên kết cộng đồng' })
  updateCommunityLink(
    @Param('id') id: string,
    @Body() dto: UpdateCommunityLinkDto,
  ) {
    return this.contentService.updateCommunityLink(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Delete('community/:id')
  @ApiOperation({ summary: '[DELETE] Admin xóa liên kết cộng đồng' })
  deleteCommunityLink(@Param('id') id: string) {
    return this.contentService.deleteCommunityLink(id);
  }
}
