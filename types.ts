// Database Schema Types

export interface Product {
  parent_sku: string;
  name: string;
  category: string;
  brand: string;
}

export interface ProductVariant {
  product_id: string; // parent_sku in our mock link
  sku: string;
  color: string;
  size: string;
  cost_base: number;
  price_retail: number;
}

export interface StockLocation {
  id: string;
  name: string;
  type: 'pribadi' | 'supplier_virtual';
}

export interface StockMovement {
  id: string;
  variant_id: string;
  location_id: string;
  movement_date: string; // ISO Date
  source: 'purchase' | 'sale' | 'supplier_screening' | 'adjustment' | 'return';
  quantity: number; // positive for add, negative for remove
}

export interface Channel {
  id: string;
  name: string;
}

export interface SalesOrder {
  id: string;
  channel_id: string;
  channel_order_no: string;
  order_date: string;
  status: 'pending' | 'paid' | 'shipped' | 'completed' | 'cancelled';
  total_amount: number; // Calculated helper
}

export interface SalesOrderItem {
  id: string;
  order_id: string;
  variant_id: string;
  quantity: number;
  price_selling: number;
  cost_at_sale: number;
}

// Helper types for Dashboard Views
export interface DashboardStats {
  totalRevenue: number;
  totalProfit: number;
  totalOrders: number;
  lowStockCount: number;
}

export interface VariantStockSummary extends ProductVariant {
  productName: string;
  totalStock: number;
  stockPribadi: number;
  stockVirtual: number;
  turnoverRate: number; // Mock metric
}
