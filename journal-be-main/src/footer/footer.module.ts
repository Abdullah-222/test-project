import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FooterContent } from './entities/footer-content.entity';
import { FooterService } from './footer.service';
import { FooterController } from './footer.controller';
import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../users/user.module';

@Module({
  imports: [TypeOrmModule.forFeature([FooterContent]), AuthModule, UsersModule],
  controllers: [FooterController],
  providers: [FooterService],
  exports: [FooterService],
})
export class FooterModule {}

