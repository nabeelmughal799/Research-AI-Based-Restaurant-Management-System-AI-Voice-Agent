import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as express from 'express';
import { MenuService } from './menu/menu.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(express.json({ limit: '10mb' }));

  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  const menuService = app.get(MenuService);
  const existingMenus = await menuService.findAll();

  if (existingMenus.length === 0) {
    const REAL_MENU_DATA = [
      {
        category: 'Biryani & Rice',
        image: '/images/biryani.jpg',
        items: [
          {
            name: 'Chicken Biryani',
            price: 649,
            description: 'Fragrant long-grain basmati rice layered with spiced chicken, fresh herbs, and aromatic flavors.',
          },
          {
            name: 'Mutton Biryani',
            price: 899,
            description: 'Traditional dum-cooked basmati rice with tender mutton pieces and spices.',
          },
        ],
      },
      {
        category: 'Karahi Special',
        image: '/images/karahi.jpg',
        items: [
          {
            name: 'Chicken Koila Karahi (1 KG)',
            price: 1650,
            description: 'Smoky chicken cooked in a traditional wok with fresh tomatoes, green chilies, and ginger.',
          },
          {
            name: 'Mutton Shinwari Karahi (Half KG)',
            price: 1450,
            description: 'Authentic Shinwari style mutton cooked with minimal spices and rich animal fat.',
          },
        ],
      },
      {
        category: 'Bar BQ',
        image: '/images/BBQ.jpg',
        items: [
          {
            name: 'Chicken Tikka Leg',
            price: 449,
            description: 'Traditional style chicken leg piece marinated in spicy red tandoori masala and grilled over charcoal.',
          },
          {
            name: 'Chicken Malai Boti',
            price: 499,
            description: 'Tender boneless chicken cubes marinated in cream, mild spices, and grilled to silky perfection.',
          },
          {
            name: 'Beef Seekh Kabab',
            price: 550,
            description: 'Spiced minced beef skewers grilled to perfection over open charcoal.',
          },
        ],
      },
      {
    category: "Drinks",
    image: "/images/drinks.jpg",
    items: [
      { name: "Soft Drink (345ml)", price: 120, description: "Chilled selection of popular carbonated soft drinks.", rating: 4.7, totalReviews: 12 },
      { name: "Fresh Lime with Soda", price: 180, description: "Refreshing fizzy drink with fresh squeezed lime juice and mint.", rating: 4.6, totalReviews: 8 }
    ]
  },
  {
    category: "Desserts",
    image: "/images/desserts.jpg", // Make sure you have a dessert image or use any fallback
    items: [
      { name: "Gulab Jamun (2 Pcs)", price: 150, description: "Deep-fried milk-solid dumplings soaked in warm cardamom sugar syrup.", rating: 4.9, totalReviews: 25 },
      { name: "Shahi Kheer", price: 220, description: "Traditional slow-cooked rice pudding enriched with nuts and saffron.", rating: 4.8, totalReviews: 19 }
    ]
  },
    ];

    for (const menu of REAL_MENU_DATA) {
      await menuService.create(menu);
    }
  }

  await app.listen(3001);
  console.log('Backend is running successfully on: http://localhost:3001');
}
bootstrap();