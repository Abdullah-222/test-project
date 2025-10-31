import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, HttpException, HttpStatus } from '@nestjs/common';
import { FooterService } from './footer.service';
import { CreateFooterContentDto } from './dto/create-footer-content.dto';
import { UpdateFooterContentDto } from './dto/update-footer-content.dto';
import { AuthGuard } from '../auth/guards/auth.guard';

@Controller('footer')
export class FooterController {
  constructor(private readonly footerService: FooterService) {}

  @Get()
  async findAll() {
    return await this.footerService.findAll();
  }

  @Get('section/:section')
  async findBySection(@Param('section') section: string) {
    return await this.footerService.findBySection(section);
  }

  @UseGuards(AuthGuard)
  @Post()
  async create(@Body() createDto: CreateFooterContentDto) {
    try {
      return await this.footerService.create(createDto);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @UseGuards(AuthGuard)
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.footerService.findOne(id);
  }

  @UseGuards(AuthGuard)
  @Put(':id')
  async update(@Param('id') id: string, @Body() updateDto: UpdateFooterContentDto) {
    try {
      return await this.footerService.update(id, updateDto);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @UseGuards(AuthGuard)
  @Delete(':id')
  async remove(@Param('id') id: string) {
    try {
      await this.footerService.remove(id);
      return { message: 'Footer content deleted successfully' };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}

