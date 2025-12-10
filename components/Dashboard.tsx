import React, { useEffect, useState } from 'react';
import { dbService } from '../services/mockDb';
import { VariantStockSummary } from '../types';
import { 
  AlertTriangle, 
  TrendingUp, 
  Package, 
  DollarSign,
  Activity
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';

export const Dashboard: React.FC = () => {
  const [stockSummary, setStockSummary] = useState<VariantStockSummary[]>([]);
  const [salesStats, setSalesStats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const [stocks, sales] = await Promise.all([
        dbService.getStockSummary(),
        dbService.getSalesStats()
      ]);
      setStockSummary(stocks);
      setSalesStats(sales);
      setLoading(false);
    };
    loadData();
  }, []);

  const lowStockItems = stockSummary.filter(item => item.totalStock < 5);
  const totalRevenue = salesStats.reduce((acc, curr) => acc + curr.revenue, 0);
  const totalProfit = salesStats.reduce((acc, curr) => acc + curr.profit, 0);

  const COLORS = ['#0ea5e9', '#8b5cf6', '#f59e0b', '#10b981'];

  if (loading) {
    return <div className="flex items-center justify-center h-full text-gray-500">Loading Dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stat Cards */}
        <div className="bg-white dark:bg-secondary-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Revenue</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                Rp {totalRevenue.toLocaleString('id-ID')}
              </h3>
            </div>
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-secondary-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Net Profit</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                Rp {totalProfit.toLocaleString('id-ID')}
              </h3>
            </div>
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-secondary-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Low Stock Alerts</p>
              <h3 className="text-2xl font-bold text-red-500 mt-1">
                {lowStockItems.length} SKUs
              </h3>
            </div>
            <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-secondary-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Active SKUs</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {stockSummary.length}
              </h3>
            </div>
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <Package className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales by Channel Chart */}
        <div className="bg-white dark:bg-secondary-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Profit per Channel</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                <XAxis dataKey="name" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff' }}
                />
                <Bar dataKey="profit" fill="#0ea5e9" radius={[4, 4, 0, 0]} name="Profit" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Low Stock Table */}
        <div className="bg-white dark:bg-secondary-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Low Stock Alerts</h3>
            <button className="text-sm text-primary-500 hover:text-primary-600">View All</button>
          </div>
          <div className="overflow-auto max-h-72">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 dark:bg-secondary-900 text-gray-500">
                <tr>
                  <th className="px-3 py-2">SKU</th>
                  <th className="px-3 py-2">Product</th>
                  <th className="px-3 py-2 text-right">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {lowStockItems.map((item) => (
                  <tr key={item.sku} className="hover:bg-gray-50 dark:hover:bg-secondary-900/50">
                    <td className="px-3 py-2 font-medium text-gray-900 dark:text-white">{item.sku}</td>
                    <td className="px-3 py-2 text-gray-600 dark:text-gray-300">{item.productName} - {item.color}</td>
                    <td className="px-3 py-2 text-right">
                      <span className="px-2 py-1 rounded-full text-xs font-bold bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-400">
                        {item.totalStock}
                      </span>
                    </td>
                  </tr>
                ))}
                {lowStockItems.length === 0 && (
                   <tr>
                     <td colSpan={3} className="px-3 py-4 text-center text-gray-500">All stocks are healthy!</td>
                   </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      
      {/* Smart Insight Placeholder */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-6 text-white shadow-lg">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-white/10 rounded-lg">
             <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold mb-1">AI Business Insight</h3>
            <p className="text-indigo-100 text-sm leading-relaxed">
              Based on your recent Desty imports, <strong>Summer Floral Dress</strong> has a 30% higher turnover rate on Shopee compared to TikTok Shop. Consider increasing stock allocation to your personal warehouse for faster fulfillment on Shopee orders.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};