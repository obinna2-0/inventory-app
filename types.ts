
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

export interface Sale {
  id: string;
  timestamp: string;
  items: SaleItem[];
  totalAmount: number;
  totalProfit: number;
  sellerName: string;
  paymentStatus: PaymentStatus;
  customerInfo?: CustomerInfo;
  amountPaid: number; // Tracks how much has been paid so far (for credit sales)
}

export type View = 'inventory' | 'sales' | 'history' | 'analysis' | 'staff' | 'debtors';
