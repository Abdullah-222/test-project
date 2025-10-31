import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { NavigationItem } from './entities/navigation-item.entity';
import { CreateNavigationItemDto } from './dto/create-navigation-item.dto';
import { UpdateNavigationItemDto } from './dto/update-navigation-item.dto';

@Injectable()
export class NavigationService implements OnModuleInit {
  constructor(
    @InjectRepository(NavigationItem)
    private readonly navRepository: Repository<NavigationItem>,
  ) {}

  async onModuleInit(): Promise<void> {
    const defaults: CreateNavigationItemDto[] = [
      { label: 'Home', url: '/home', order: 1, isActive: true },
      { label: 'All Articles', url: '/blog', order: 2, isActive: true },
      { label: 'About', url: '/about', order: 3, isActive: true },
    ];

    const existing = await this.navRepository.find({
      where: { url: In(defaults.map((item) => item.url)) },
    });

    const existingUrls = new Set(existing.map((item) => item.url));
    const toCreate = defaults.filter((item) => !existingUrls.has(item.url));

    if (toCreate.length > 0) {
      await this.navRepository.save(
        toCreate.map((item, index) =>
          this.navRepository.create({
            ...item,
            order: item.order ?? index + 1,
            isActive: item.isActive ?? true,
          }),
        ),
      );
    }
  }

  async create(createDto: CreateNavigationItemDto): Promise<NavigationItem> {
    const nav = this.navRepository.create(createDto);
    return await this.navRepository.save(nav);
  }

  async findAll(): Promise<NavigationItem[]> {
    return await this.navRepository.find({
      where: { isActive: true },
      order: { order: 'ASC' },
    });
  }

  async findAllForAdmin(): Promise<NavigationItem[]> {
    return await this.navRepository.find({
      order: { order: 'ASC' },
    });
  }

  async findOne(id: string): Promise<NavigationItem> {
    const nav = await this.navRepository.findOne({ where: { id } });
    if (!nav) {
      throw new NotFoundException(`Navigation item with ID ${id} not found`);
    }
    return nav;
  }

  async update(id: string, updateDto: UpdateNavigationItemDto): Promise<NavigationItem> {
    const nav = await this.findOne(id);
    Object.assign(nav, updateDto);
    return await this.navRepository.save(nav);
  }

  async remove(id: string): Promise<void> {
    const result = await this.navRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Navigation item with ID ${id} not found`);
    }
  }
}

