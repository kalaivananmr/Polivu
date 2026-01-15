
import { Category, Product, Location } from './types';

export const LOCATIONS: Location[] = [
  { city: 'Chennai', areas: ['T.nagar', 'Velachery', 'Adyar', 'Anna Nagar'] },
  { city: 'Trichy', areas: ['Srirangam', 'T V Kovil', 'Thillai Nagar', 'Cantonment'] }
];

export const PRODUCTS: Product[] = [
  {
    id: 'rep-01',
    name: 'Snake Repellent',
    category: Category.REPELLENTS,
    price: 450,
    description: 'A powerful, eco-friendly formula to keep snakes away from your perimeter without harming them.',
    image: 'https://images.unsplash.com/photo-1531386151447-fd76ad50012f?auto=format&fit=crop&q=80&w=800',
    amazonUrl: 'https://www.amazon.com/s?k=snake+repellent',
    features: ['Eco-friendly', 'Long-lasting', 'Non-toxic'],
    stock: 25
  },
  {
    id: 'rep-02',
    name: 'Rat Repellent',
    category: Category.REPELLENTS,
    price: 299,
    description: 'Keep rodents at bay with our natural rat repellent. Safe for homes with pets.',
    image: 'https://images.unsplash.com/photo-1452110842602-09259798e29a?auto=format&fit=crop&q=80&w=800',
    amazonUrl: 'https://www.amazon.com/s?k=rat+repellent',
    features: ['Safe for pets', 'Indoor/Outdoor use', 'No odor'],
    stock: 12
  },
  {
    id: 'rep-03',
    name: 'Lizard Repellent',
    category: Category.REPELLENTS,
    price: 320,
    description: 'A specialized organic formula to prevent lizards from entering indoor spaces.',
    image: 'https://images.unsplash.com/photo-1548674900-3331899121a8?auto=format&fit=crop&q=80&w=800',
    amazonUrl: 'https://www.amazon.com/s?k=lizard+repellent',
    features: ['Odorless', 'Safe for children'],
    stock: 4
  },
  {
    id: 'home-04',
    name: 'Eco Floor Cleaner',
    category: Category.HOUSEHOLD,
    price: 240,
    description: 'Sparkling clean floors with the scent of fresh pine. Safe for marble and wood.',
    image: 'https://images.unsplash.com/photo-1584622781564-1d9876a13d00?auto=format&fit=crop&q=80&w=800',
    amazonUrl: 'https://www.amazon.com/s?k=floor+cleaner',
    features: ['No chemicals', 'Bio-degradable'],
    stock: 50
  }
];
