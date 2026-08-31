import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order, OrderDocument } from './entities/order.entity';

@Injectable()
export class OrdersService {
  constructor(@InjectModel(Order.name) private orderModel: Model<OrderDocument>) {}

  private normalizeOrderData(orderData: any) {
    const items = Array.isArray(orderData?.items)
      ? orderData.items.map((item: any) => ({
          name: item?.name || 'Dish',
          price: Number(item?.price ?? 0),
          quantity: Number(item?.quantity ?? item?.qty ?? 1),
        }))
      : [];

    return {
      userEmail: orderData?.userEmail || orderData?.email || 'guest@baithak.com',
      customerName: orderData?.customerName || orderData?.customer_name || 'Guest',
      customerPhone: orderData?.customerPhone || orderData?.phone || '',
      address: orderData?.address || orderData?.deliveryAddress || '',
      deliveryAddress: orderData?.deliveryAddress || orderData?.address || '',
      deliveryMethod: orderData?.deliveryMethod || 'Standard Delivery',
      paymentMethod: orderData?.paymentMethod || orderData?.payment || 'cash',
      notes: orderData?.notes || '',
      items,
      totalAmount: Number(orderData?.totalAmount ?? orderData?.total_price ?? 0),
      status: orderData?.status || 'Pending',
      dispatchStatus: 'queued',
      dispatchReference: '',
    };
  }

  private async dispatchToYango(order: OrderDocument) {
    const endpoint = process.env.YANGO_API_URL;
    const payload = {
      orderId: order._id?.toString?.() || '',
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      address: order.deliveryAddress,
      items: order.items,
      totalAmount: order.totalAmount,
      deliveryMethod: order.deliveryMethod,
      paymentMethod: order.paymentMethod,
    };

    if (!endpoint) {
      return {
        status: 'queued',
        reference: `local-${order._id?.toString?.() || 'order'}`,
        message: 'Yango endpoint not configured; dispatch queued locally.',
      };
    }

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Yango dispatch failed with ${response.status}`);
      }

      const data = await response.json().catch(() => ({}));
      return {
        status: 'dispatched',
        reference: data.reference || `yango-${order._id?.toString?.() || 'order'}`,
        message: data.message || 'Order dispatched to Yango successfully.',
      };
    } catch (error) {
      return {
        status: 'queued',
        reference: `retry-${order._id?.toString?.() || 'order'}`,
        message: error instanceof Error ? error.message : 'Dispatch queued for retry.',
      };
    }
  }

  async createOrder(orderData: any): Promise<any> {
    const normalized = this.normalizeOrderData(orderData);
    const newOrder = new this.orderModel(normalized);
    const savedOrder = await newOrder.save();
    const dispatchResult = await this.dispatchToYango(savedOrder as OrderDocument);

    savedOrder.dispatchStatus = dispatchResult.status;
    savedOrder.dispatchReference = dispatchResult.reference;
    savedOrder.notes = savedOrder.notes || dispatchResult.message;
    await savedOrder.save();

    return {
      ...(savedOrder.toObject ? savedOrder.toObject() : savedOrder),
      dispatchStatus: dispatchResult.status,
      dispatchReference: dispatchResult.reference,
      dispatchMessage: dispatchResult.message,
    };
  }

  async findAllOrders(): Promise<Order[]> {
    return this.orderModel.find().sort({ createdAt: -1 }).exec();
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | null> {
    return this.orderModel.findByIdAndUpdate(id, { status }, { new: true }).exec();
  }

  async getOrderStats() {
    const orders = await this.orderModel.find().exec();
    const totalRevenue = orders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);
    const pending = orders.filter((order) => order.status === 'Pending').length;
    const delivered = orders.filter((order) => order.status === 'Delivered').length;

    return {
      totalOrders: orders.length,
      pending,
      delivered,
      totalRevenue,
    };
  }
}