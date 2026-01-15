
import { Category, Product } from './types';

export const PRODUCTS: Product[] = [
  // Repellents
  {
    id: 'rep-01',
    name: 'Snake Repellent',
    category: Category.REPELLENTS,
    price: 450,
    description: 'A powerful, eco-friendly formula to keep snakes away from your perimeter without harming them.',
    image: 'https://images.unsplash.com/photo-1531386151447-fd76ad50012f?auto=format&fit=crop&q=80&w=800',
    amazonUrl: 'https://www.amazon.com/s?k=snake+repellent',
    features: ['Eco-friendly', 'Long-lasting', 'Non-toxic']
  },
  {
    id: 'rep-02',
    name: 'Rat Repellent',
    category: Category.REPELLENTS,
    price: 299,
    description: 'Keep rodents at bay with our natural rat repellent. Safe for homes with pets.',
    image: 'https://images.unsplash.com/photo-1452110842602-09259798e29a?auto=format&fit=crop&q=80&w=800',
    amazonUrl: 'https://www.amazon.com/s?k=rat+repellent',
    features: ['Safe for pets', 'Indoor/Outdoor use', 'No odor']
  },
  {
    id: 'rep-03',
    name: 'Lizard Repellent',
    category: Category.REPELLENTS,
    price: 320,
    description: 'A specialized organic formula to prevent lizards from entering indoor spaces.',
    image: 'https://images.unsplash.com/photo-1548674900-3331899121a8?auto=format&fit=crop&q=80&w=800',
    amazonUrl: 'https://www.amazon.com/s?k=lizard+repellent',
    features: ['Odorless', 'Safe for children']
  },
  // Household
  {
    id: 'home-04',
    name: 'Eco Floor Cleaner',
    category: Category.HOUSEHOLD,
    price: 240,
    description: 'Sparkling clean floors with the scent of fresh pine. Safe for marble and wood.',
    image: 'https://images.unsplash.com/photo-1584622781564-1d9876a13d00?auto=format&fit=crop&q=80&w=800',
    amazonUrl: 'https://www.amazon.com/s?k=floor+cleaner',
    features: ['No chemicals', 'Bio-degradable']
  },
  {
    id: 'home-05',
    name: 'Bathroom Deep Cleaner',
    category: Category.HOUSEHOLD,
    price: 195,
    description: 'Eliminates scale and soap scum with organic citric acids.',
    image: 'https://images.unsplash.com/photo-1620629739639-fb0306306660?auto=format&fit=crop&q=80&w=800',
    amazonUrl: 'https://www.amazon.com/s?k=bathroom+cleaner',
    features: ['Kills 99.9% germs', 'Bleach free']
  },
  {
    id: 'auto-01',
    name: 'Car Shampoo',
    category: Category.AUTOMOBILE,
    price: 350,
    description: 'pH-neutral car shampoo that cleans deeply while protecting your car\'s wax and paint.',
    image: 'https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&q=80&w=800',
    amazonUrl: 'https://www.amazon.com/s?k=car+shampoo',
    features: ['Gloss finish', 'Water-saving', 'Bio-degradable']
  },
  {
    id: 'agri-01',
    name: 'Eco-80% (APSA-80%)',
    category: Category.AGRICULTURE,
    price: 980,
    description: 'Adjuvant that helps agricultural chemicals penetrate more effectively into the crops.',
    image: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&q=80&w=800',
    amazonUrl: 'https://www.amazon.com/s?k=agricultural+adjuvant',
    features: ['Higher yield', 'Cost efficient']
  }
];
