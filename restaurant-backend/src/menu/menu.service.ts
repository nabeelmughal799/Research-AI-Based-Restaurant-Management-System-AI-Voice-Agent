import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Menu, MenuDocument } from './entities/menu.entity';

@Injectable()
export class MenuService {
  constructor(@InjectModel(Menu.name) private menuModel: Model<MenuDocument>) {}

  async create(createMenuDto: any): Promise<Menu> {
    const newItem = new this.menuModel(createMenuDto);
    return newItem.save();
  }

  async findAll(): Promise<Menu[]> {
    return this.menuModel.find().exec();
  }

  async createItem(categoryName: string, itemDto: any): Promise<Menu> {
    const normalizedCategory = categoryName.trim();
    const normalizedItem = {
      name: itemDto?.name || 'New Item',
      price: Number(itemDto?.price ?? 0),
      description: itemDto?.description || 'Freshly prepared item.',
      rating: Number(itemDto?.rating ?? 4.5),
      totalReviews: Number(itemDto?.totalReviews ?? 0),
      reviews: Array.isArray(itemDto?.reviews) ? itemDto.reviews : [],
    };

    const existingCategory = await this.menuModel.findOne({ category: normalizedCategory }).exec();
    if (existingCategory) {
      existingCategory.items = existingCategory.items || [];
      existingCategory.items.push(normalizedItem);
      return existingCategory.save();
    }

    const newCategory = new this.menuModel({
      category: normalizedCategory,
      image: itemDto?.image || '/images/default.jpg',
      items: [normalizedItem],
    });

    return newCategory.save();
  }

  async updateItem(categoryName: string, itemName: string, updateDto: any): Promise<Menu> {
    const category = await this.menuModel.findOne({ category: categoryName }).exec();
    if (!category) throw new Error('Category not found');

    const item = category.items.find((entry) => entry.name === itemName);
    if (!item) throw new Error('Item not found');

    Object.assign(item, {
      ...item,
      ...updateDto,
      price: Number(updateDto?.price ?? item.price),
      rating: Number(updateDto?.rating ?? item.rating ?? 4.5),
      totalReviews: Number(updateDto?.totalReviews ?? item.totalReviews ?? 0),
    });

    return category.save();
  }

  async deleteItem(categoryName: string, itemName: string): Promise<Menu> {
    const category = await this.menuModel.findOne({ category: categoryName }).exec();
    if (!category) throw new Error('Category not found');

    category.items = category.items.filter((entry) => entry.name !== itemName);
    return category.save();
  }

  async addReview(categoryId: string, itemName: string, reviewDto: { userName: string; comment: string; rating: number }) {
    const menu = await this.menuModel.findById(categoryId);
    if (!menu) throw new Error('Category not found');

    const item = menu.items.find((i) => i.name === itemName);
    if (!item) throw new Error('Item not found');

    if (!item.reviews) {
      item.reviews = [];
    }

    item.reviews.push(reviewDto);
    item.totalReviews = item.reviews.length;
    const totalRatingSum = item.reviews.reduce((sum, r) => sum + r.rating, 0);
    item.rating = parseFloat((totalRatingSum / item.totalReviews).toFixed(1));

    return menu.save();
  }
}