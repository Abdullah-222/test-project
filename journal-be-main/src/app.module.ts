import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';

import { dataSourceOptions } from './config/typeorm.config';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/user.module';
import { CategoriesModule } from './categories/categories.module';
import { PostModule } from './posts/post.module';
import { FileUploadModule } from './file-upload/file-upload.module';
import { join } from 'path';
import { EditorialMembersModule } from './editorial-members/editorial-members.module';
import { NavigationModule } from './navigation/navigation.module';
import { FooterModule } from './footer/footer.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: join(__dirname, '..', '.env.production'), 
    }),
    TypeOrmModule.forRoot(dataSourceOptions),
    AuthModule,
    UsersModule,
    CategoriesModule,
    PostModule,
    FileUploadModule,
    EditorialMembersModule,
    NavigationModule,
    FooterModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }