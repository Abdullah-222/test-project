import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NavigationItem } from './entities/navigation-item.entity';
import { NavigationService } from './navigation.service';
import { NavigationController } from './navigation.controller';
import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../users/user.module';

@Module({
  imports: [TypeOrmModule.forFeature([NavigationItem]), AuthModule, UsersModule],
  controllers: [NavigationController],
  providers: [NavigationService],
  exports: [NavigationService],
})
export class NavigationModule {}

