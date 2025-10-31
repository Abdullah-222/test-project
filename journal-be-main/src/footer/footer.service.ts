import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FooterContent } from './entities/footer-content.entity';
import { CreateFooterContentDto } from './dto/create-footer-content.dto';
import { UpdateFooterContentDto } from './dto/update-footer-content.dto';

@Injectable()
export class FooterService {
  constructor(
    @InjectRepository(FooterContent)
    private readonly footerRepository: Repository<FooterContent>,
  ) {}

  async create(createDto: CreateFooterContentDto): Promise<FooterContent> {
    const footer = this.footerRepository.create(createDto);
    return await this.footerRepository.save(footer);
  }

  async findAll(): Promise<FooterContent[]> {
    return await this.footerRepository.find({
      order: { order: 'ASC' },
    });
  }

  async findOne(id: string): Promise<FooterContent> {
    const footer = await this.footerRepository.findOne({ where: { id } });
    if (!footer) {
      throw new NotFoundException(`Footer content with ID ${id} not found`);
    }
    return footer;
  }

  async findBySection(section: string): Promise<FooterContent | null> {
    return await this.footerRepository.findOne({ where: { section } });
  }

  async update(id: string, updateDto: UpdateFooterContentDto): Promise<FooterContent> {
    const footer = await this.findOne(id);
    Object.assign(footer, updateDto);
    return await this.footerRepository.save(footer);
  }

  async remove(id: string): Promise<void> {
    const result = await this.footerRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Footer content with ID ${id} not found`);
    }
  }
}


