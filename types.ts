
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
  stock: number;
}

export interface CartItem extends Product {
  quantity: number;
}

// --- B2B / Vendor Types ---

export interface Vendor {
  id: string;
  name: string;
  city: string;
  area: string;
  mobile: string; // Added field
  contact?: string; // Additional contact info (email/alt)
  balance: number;
  createdAt: string;
}

export interface VendorOrderItem {
  productId: string;
  productName: string;
  quantity: number;
  mrp: number;
  rate: number;
  gstPercent: number;
}

export interface VendorOrder {
  id: string;
  vendorId: string;
  date: string;
  items: VendorOrderItem[];
  subTotal: number;
  gstTotal: number;
  grandTotal: number;
  followUpDate?: string;
}

export interface VendorPayment {
  id: string;
  vendorId: string;
  date: string;
  amount: number;
  method: 'Cheque' | 'Cash' | 'Transfer';
  reference: string; // Cheque number etc
  followUpDate?: string;
}

export interface Location {
  city: string;
  areas: string[];
}
