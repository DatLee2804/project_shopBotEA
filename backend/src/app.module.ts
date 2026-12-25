import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { BotsModule } from './modules/bots/bots.module';
import { IndicatorsModule } from './modules/indicators/indicators.module';
import { SignalsModule } from './modules/signals/signals.module';
import { StorageModule } from './modules/storage/storage.module';
import { OrdersModule } from './modules/orders/orders.module';
import { LicensesModule } from './modules/licenses/licenses.module';
import { InquiriesModule } from './modules/inquiries/inquiries.module';
import { ReviewsModule } from './modules/reviews/reviews.module';
import { ContentModule } from './modules/content/content.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { RateLimitGuard } from './common/rate-limit/rate-limit.guard';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    UsersModule,
    BotsModule,
    IndicatorsModule,
    SignalsModule,
    StorageModule,
    OrdersModule,
    LicensesModule,
    InquiriesModule,
    ReviewsModule,
    ContentModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: RateLimitGuard,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
