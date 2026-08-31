import { Controller, Post, Get, Body, Param, Patch, Delete } from '@nestjs/common';
import { MenuService } from './menu.service';

@Controller('menu')
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  @Post()
  async create(@Body() createMenuDto: any) {
    return this.menuService.create(createMenuDto);
  }

  @Post(':category/items')
  async createItem(@Param('category') category: string, @Body() itemDto: any) {
    return this.menuService.createItem(category, itemDto);
  }

  @Get()
  async findAll() {
    return this.menuService.findAll();
  }

  @Patch(':category/items/:itemName')
  async updateItem(@Param('category') category: string, @Param('itemName') itemName: string, @Body() updateDto: any) {
    return this.menuService.updateItem(category, itemName, updateDto);
  }

  @Delete(':category/items/:itemName')
  async deleteItem(@Param('category') category: string, @Param('itemName') itemName: string) {
    return this.menuService.deleteItem(category, itemName);
  }

  @Patch(':categoryId/items/:itemName/review')
  async addReview(
    @Param('categoryId') categoryId: string,
    @Param('itemName') itemName: string,
    @Body() reviewDto: { userName: string; comment: string; rating: number }
  ) {
    return this.menuService.addReview(categoryId, itemName, reviewDto);
  }
}