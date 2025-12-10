import { 
  Product, ProductVariant, StockLocation, StockMovement, 
  Channel, SalesOrder, SalesOrderItem, VariantStockSummary 
} from '../types';

/**
 * MOCK DATABASE SERVICE
 * 
 * In a real production environment, this file would be replaced by API calls 
 * to a Node.js/Go/Python backend which connects to the MySQL database:
 * Host: galaggara.iixcp.rumahweb.net
 * DB: sinp2445_bobing_erp_db
 * 
 * SECURITY NOTE: Never embed actual database credentials in frontend code.
 */

// Initial Seed Data
const MOCK_PRODUCTS: Product[] = [
  { parent_sku: 'DRS001', name: 'Summer Floral Dress', category: 'Dress', brand: 'Bobing' },
  { parent_sku: 'TP002', name: 'Basic Cotton Tee', category: 'Top', brand: 'Bobing' },
];

const MOCK_VARIANTS: ProductVariant[] = [
  { product_id: 'DRS001', sku: 'DRS001-RED-S', color: 'Red', size: 'S', cost_base: 50000, price_retail: 120000 },
  { product_id: 'DRS001', sku: 'DRS001-RED-M', color: 'Red', size: 'M', cost_base: 50000, price_retail: 120000 },
  { product_id: 'TP002', sku: 'TP002-WHT-L', color: 'White', size: 'L', cost_base: 35000, price_retail: 75000 },
];

const MOCK_LOCATIONS: StockLocation[] = [
  { id: 'LOC-1', name: 'Gudang Utama (Pribadi)', type: 'pribadi' },
  { id: 'LOC-2', name: 'Supplier A (Virtual)', type: 'supplier_virtual' },
];

const MOCK_CHANNELS: Channel[] = [
  { id: 'CH-1', name: 'Shopee' },
  { id: 'CH-2', name: 'TikTok Shop' },
  { id: 'CH-3', name: 'Tokopedia' },
];

// In-memory state
let movements: StockMovement[] = [
  { id: 'MV-1', variant_id: 'DRS001-RED-S', location_id: 'LOC-1', movement_date: '2023-10-01', source: 'adjustment', quantity: 10 },
  { id: 'MV-2', variant_id: 'DRS001-RED-S', location_id: 'LOC-2', movement_date: '2023-10-02', source: 'supplier_screening', quantity: 50 },
  { id: 'MV-3', variant_id: 'TP002-WHT-L', location_id: 'LOC-1', movement_date: '2023-10-05', source: 'adjustment', quantity: 2 }, // Low stock example
];

let orders: SalesOrder[] = [
  { id: 'ORD-1', channel_id: 'CH-1', channel_order_no: 'SHP-223344', order_date: '2023-10-25', status: 'completed', total_amount: 120000 },
];

let orderItems: SalesOrderItem[] = [
  { id: 'ITM-1', order_id: 'ORD-1', variant_id: 'DRS001-RED-S', quantity: 1, price_selling: 120000, cost_at_sale: 50000 },
];

// Helper to simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const dbService = {
  getProducts: async () => {
    await delay(300);
    return MOCK_PRODUCTS;
  },

  getVariants: async () => {
    await delay(300);
    return MOCK_VARIANTS;
  },

  getStockSummary: async (): Promise<VariantStockSummary[]> => {
    await delay(500);
    return MOCK_VARIANTS.map(variant => {
      const product = MOCK_PRODUCTS.find(p => p.parent_sku === variant.product_id);
      
      const variantMovements = movements.filter(m => m.variant_id === variant.sku);
      
      const stockPribadi = variantMovements
        .filter(m => m.location_id === 'LOC-1')
        .reduce((sum, m) => sum + m.quantity, 0);
        
      const stockVirtual = variantMovements
        .filter(m => m.location_id === 'LOC-2')
        .reduce((sum, m) => sum + m.quantity, 0);

      // Simple mock turnover calculation (randomized for demo if 0)
      const salesLast30Days = Math.abs(variantMovements
        .filter(m => m.source === 'sale' && m.quantity < 0)
        .reduce((sum, m) => sum + m.quantity, 0));
        
      const avgStock = (stockPribadi + stockVirtual) || 1;
      const turnover = (salesLast30Days / avgStock) * 100;

      return {
        ...variant,
        productName: product?.name || 'Unknown',
        totalStock: stockPribadi + stockVirtual,
        stockPribadi,
        stockVirtual,
        turnoverRate: turnover
      };
    });
  },

  addMovement: async (movement: Omit<StockMovement, 'id'>) => {
    await delay(300);
    const newMovement: StockMovement = {
      ...movement,
      id: `MV-${Math.floor(Math.random() * 10000)}`
    };
    movements.push(newMovement);
    return newMovement;
  },

  getSalesStats: async () => {
    await delay(400);
    // Group by Channel
    const stats = MOCK_CHANNELS.map(ch => {
      const chOrders = orders.filter(o => o.channel_id === ch.id);
      const revenue = chOrders.reduce((sum, o) => sum + o.total_amount, 0);
      
      // Calculate COGS (HPP)
      let cogs = 0;
      chOrders.forEach(o => {
        const items = orderItems.filter(i => i.order_id === o.id);
        cogs += items.reduce((sum, i) => sum + (i.cost_at_sale * i.quantity), 0);
      });

      return {
        name: ch.name,
        revenue,
        profit: revenue - cogs,
        margin: revenue > 0 ? ((revenue - cogs) / revenue) * 100 : 0
      };
    });
    return stats;
  },

  importDestyCSV: async (csvData: any[]) => {
    await delay(1000);
    // Mock processing logic
    // Expects CSV array of objects
    let importedCount = 0;

    csvData.forEach(row => {
      // Basic Auto-Mapping logic
      const orderNo = row['Order No'] || row['No Pesanan'];
      const sku = row['SKU Reference No'] || row['Nomor Referensi SKU'];
      const qty = parseInt(row['Quantity'] || row['Jumlah'] || '1');
      const price = parseFloat(row['Total Price'] || row['Harga'] || '0');
      const channelName = row['Channel'] || 'Shopee'; // Default if missing

      if (orderNo && sku) {
        // Find or create Channel
        let channel = MOCK_CHANNELS.find(c => c.name.toLowerCase().includes(channelName.toLowerCase()));
        if (!channel) channel = MOCK_CHANNELS[0];

        // Check if order exists
        let order = orders.find(o => o.channel_order_no === orderNo);
        if (!order) {
          order = {
            id: `ORD-${Date.now()}-${Math.random()}`,
            channel_id: channel.id,
            channel_order_no: orderNo,
            order_date: new Date().toISOString(),
            status: 'completed', // Default imported as completed
            total_amount: 0
          };
          orders.push(order);
        }

        // Find Variant
        const variant = MOCK_VARIANTS.find(v => v.sku === sku);
        if (variant) {
          orderItems.push({
            id: `ITM-${Date.now()}-${Math.random()}`,
            order_id: order.id,
            variant_id: variant.sku,
            quantity: qty,
            price_selling: price / qty,
            cost_at_sale: variant.cost_base
          });

          // Update Order Total
          order.total_amount += price;

          // DEDUCT STOCK (Movement)
          movements.push({
            id: `MV-AUTO-${Date.now()}`,
            variant_id: variant.sku,
            location_id: 'LOC-1', // Assume deduction from Pribadi
            movement_date: new Date().toISOString(),
            source: 'sale',
            quantity: -qty
          });
          
          importedCount++;
        }
      }
    });

    return { success: true, count: importedCount };
  },
  
  getLocations: async () => MOCK_LOCATIONS,
  
  getRecentSales: async () => {
      return orders.slice(0, 10).map(o => {
          const channel = MOCK_CHANNELS.find(c => c.id === o.channel_id);
          return {
              ...o,
              channel_name: channel?.name || 'Unknown'
          }
      });
  }
};