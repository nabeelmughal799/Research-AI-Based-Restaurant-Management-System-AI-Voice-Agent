export const MENU_DATA = [
  {
    category: "Biryani",
    image: "/images/biryani.jpg",
    items: [
      { id: "chicken-biryani",  name: "Chicken Biryani",  price: 9,  description: "Spicy rice with tender chicken pieces, caramelized onions, and fresh mint." },
      { id: "beef-biryani",     name: "Beef Biryani",     price: 11, description: "Rich basmati rice, tender beef, spices, yogurt, and fried onion." },
      { id: "mutton-biryani",   name: "Mutton Biryani",   price: 14, description: "Basmati rice cooked dum style with flavorful mutton pieces, saffron, mint, and spices." },
      { id: "special-biryani",  name: "Special Biryani",  price: 13, description: "Chicken & beef combination, basmati rice, saffron, egg, served with raita." },
    ],
  },
  {
    category: "Karahi",
    image: "/images/karahi.jpg",
    items: [
      { id: "chicken-karahi",  name: "Chicken Karahi",  price: 12, description: "Chicken cooked with tomato, green chili, ginger, and traditional karahi spices." },
      { id: "mutton-karahi",   name: "Mutton Karahi",   price: 16, description: "Mutton cooked with traditional karahi masala, tomato, and fresh coriander." },
      { id: "white-karahi",    name: "White Karahi",    price: 14, description: "Creamy white chicken karahi prepared with black pepper, cream, and yogurt." },
    ],
  },
  {
    category: "BBQ",
    image: "/images/BBQ.jpg",
    items: [
      { id: "chicken-tikka",  name: "Chicken Tikka",  price: 8,  description: "Grilled bone-in chicken pieces marinated in spicy tandoori BBQ masala." },
      { id: "seekh-kabab",    name: "Seekh Kabab",    price: 10, description: "Skewered minced beef kabab with onions, garlic, and hot spices." },
      { id: "malai-boti",     name: "Malai Boti",     price: 11, description: "Creamy and tender boneless chicken pieces grilled on charcoal." },
    ],
  },
  {
    category: "Sajji",
    image: "/images/saaji.jpg",
    items: [
      { id: "mutton-sajji",  name: "Lamb/Mutton Sajji",  price: 18, description: "The traditional and authentic choice. The entire lamb is seasoned, skewered, and roasted." },
      { id: "chicken-sajji", name: "Chicken Sajji",      price: 12, description: "The most common urban and commercial variety. More affordable, cooks faster, and absorbs marinades easily." },
      { id: "beef-sajji",    name: "Beef Sajji",         price: 20, description: "Less common but prepared in some areas using large cuts of beef." },
    ],
  },
  {
    category: "Desserts",
    image: "/images/deserts.jpg",
    items: [
      { id: "chocolate-cake",  name: "Chocolate Cake",  price: 7, description: "Soft and rich chocolate sponge layered with ganache and syrup." },
      { id: "gulab-jamun",     name: "Gulab Jamun",     price: 5, description: "Deep-fried milk-solid dumplings soaked in warm cardamom sugar syrup." },
      { id: "ice-cream",       name: "Ice Cream",       price: 4, description: "A scoop of premium vanilla, chocolate, or fresh strawberry ice cream." },
    ],
  },
  {
    category: "Drinks",
    image: "/images/drinks.jpg",
    items: [
      { id: "fresh-lime",    name: "Fresh Lime",   price: 4, description: "Freshly squeezed lime juice, mint leaves, soda, sugar, and ice." },
      { id: "mango-shake",   name: "Mango Shake",  price: 6, description: "Sweet Pakistani mangoes blended with milk, sugar, and cream." },
      { id: "cold-drink",    name: "Cold Drink",   price: 3, description: "Chilled selection of popular carbonated soft drinks served with ice." },
    ],
  },
];

// Flattened list of all menu items for easy search filtering
export const ALL_MENU_ITEMS = MENU_DATA.flatMap(cat => cat.items.map(item => ({
  ...item,
  category: cat.category
})));
