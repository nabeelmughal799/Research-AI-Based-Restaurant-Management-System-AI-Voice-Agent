import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { VoiceAgentController } from './voice-agent.controller';
import { VoiceAgentService } from './voice-agent.service';
import { Order, OrderSchema } from './entities/order.entity';
import { MenuModule } from '../menu/menu.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Order.name, schema: OrderSchema }]),
    MenuModule,
  ],
  controllers: [OrdersController, VoiceAgentController],
  providers: [OrdersService, VoiceAgentService],
  exports: [OrdersService],
})
export class OrdersModule {}