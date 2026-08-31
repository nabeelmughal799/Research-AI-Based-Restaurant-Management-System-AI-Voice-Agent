import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type MenuDocument = Menu & Document;

@Schema()
export class Review {
  @Prop({ required: true })
  userName!: string;

  @Prop({ required: true })
  comment!: string;

  @Prop({ required: true, min: 1, max: 5 })
  rating!: number;
}

@Schema()
export class MenuItem {
  @Prop({ required: true })
  name!: string;

  @Prop({ required: true })
  price!: number;

  @Prop({ required: true })
  description!: string;

  @Prop({ default: 4.5 })
  rating!: number;

  @Prop({ default: 0 })
  totalReviews: number;

  @Prop({ type: [Review], default: [] })
  reviews!: Review[];
}

@Schema({ collection: 'menus' })
export class Menu {
  @Prop({ required: true })
  category!: string;

  @Prop({ required: true })
  image!: string;
  @Prop({ type: [MenuItem], default: [] })
  items!: MenuItem[];
}

export const MenuSchema = SchemaFactory.createForClass(Menu);