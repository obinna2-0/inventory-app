
export enum UserRole {
  ADMIN = 'ADMIN',
  EMPLOYEE = 'EMPLOYEE'
}

export interface Permission {
  view: View;
  enabled: boolean;
}

export interface StaffMember {
  id: string;
  name: string;
  password: string;
  role: UserRole;
  permissions: View[];
}

export interface Company {
  name: string;
  adminPassword: string;
  isRegistered: boolean;
}

export interface Product {
  id: string;
  name: string;
  quantity: number;
  costPrice: number;
  sellingPrice: number;
  lowStockAlertLevel: number;
}

export interface SaleItem {
  productId: string;
  name: string;
  quantity: number;
  sellingPrice: number;
  costPrice: number;
}

export type PaymentStatus = 'PAID' | 'CREDIT';

export interface CustomerInfo {
  name: string;
  phone?: string;
}

export interface PaymentEvent {
  id: string;
  amount: number;
  timestamp: string;
}

export interface Sale {
  id: string;
  timestamp: string; // Original transaction date
  items: SaleItem[];
  totalAmount: number;
  totalProfit: number;
  sellerName: string;
  paymentStatus: PaymentStatus;
  customerInfo?: CustomerInfo;
  amountPaid: number; // Current sum of payments (cached for convenience)
  payments: PaymentEvent[];
  isManual?: boolean;
}

export type View = 'inventory' | 'sales' | 'history' | 'analysis' | 'staff' | 'debtors';
