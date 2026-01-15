
export enum Category {
  REPELLENTS = 'Repellents',
  AUTOMOBILE = 'Automobile',
  POULTRY = 'Poultry',
  AGRICULTURE = 'Agriculture',
  HOUSEHOLD = 'Household'
}

export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number;
  description: string;
  image: string;
  amazonUrl: string;
  features: string[];
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Review {
  id: string;
  productId: string;
  user: string;
  rating: number;
  comment: string;
  date: string;
}

export interface OrderStatus {
  id: string;
  status: 'Processing' | 'Shipped' | 'Delivered' | 'In Transit';
  estimatedDelivery: string;
  lastUpdated: string;
}
