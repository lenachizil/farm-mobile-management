import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { FarmsModule } from './farms/farms.module';
import { SubdivisionsModule } from './subdivisions/subdivisions.module';
import { AnimalsModule } from './animals/animals.module';
import { ResourcesModule } from './resources/resources.module';
import { CropsModule } from './crops/crops.module';
import { NotificationsModule } from './notifications/notifications.module';
import { TasksModule } from './tasks/tasks.module';
import { ReportsModule } from './reports/reports.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    UsersModule,
    AuthModule,
    FarmsModule,
    SubdivisionsModule,
    AnimalsModule,
    ResourcesModule,
    CropsModule,
    NotificationsModule,
    TasksModule,
    ReportsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}