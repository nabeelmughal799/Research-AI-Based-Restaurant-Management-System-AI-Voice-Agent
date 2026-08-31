import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type OrderDocument = Order & Document;

@Schema()
class OrderItem {
  @Prop({ required: true })
  name!: string;

  @Prop({ required: true })
  price!: number;

  @Prop({ required: true })
  quantity!: number;
}

@Schema({ timestamps: true })
export class Order {
  @Prop({ required: true })
  userEmail!: string;

  @Prop({ default: 'Guest' })
  customerName!: string;

  @Prop({ default: '' })
  customerPhone!: string;

  @Prop({ default: '' })
  address!: string;

  @Prop({ type: [OrderItem], required: true })
  items: OrderItem[];

  @Prop({ required: true })
  totalAmount!: number;

  @Prop({ required: true })
  deliveryAddress!: string;

  @Prop({ default: 'Standard Delivery' })
  deliveryMethod!: string;

  @Prop({ default: 'cash' })
  paymentMethod!: string;

  @Prop({ default: '' })
  notes!: string;

  @Prop({ default: 'Pending' }) // Pending, Preparing, Out for Delivery, Delivered
  status!: string;

  @Prop({ default: 'queued' })
  dispatchStatus!: string;

  @Prop({ default: '' })
  dispatchReference!: string;
}

export const OrderSchema = SchemaFactory.createForClass(Order);