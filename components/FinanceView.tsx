import React from 'react';
import { TrendingUp, DollarSign, FileText } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

export const FinanceView: React.FC = () => {
  // Mock Data for Finance View
  const profitData = [
    { name: 'Gross Profit', value: 45000000 },
    { name: 'COGS', value: 25000000 },
    { name: 'Platform Fees', value: 5000000 },
  ];

  const payoutStatus = [
    { name: 'Cair', value: 12000000, color: '#10b981' },
    { name: 'Belum Cair', value: 4500000, color: '#f59e0b' },
  ];

  const COLORS = ['#0ea5e9', '#ef4444', '#f59e0b'];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Finance & Payouts</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profit Distribution */}
        <div className="bg-white dark:bg-secondary-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
           <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Financial Overview (This Month)</h3>
           <div className="h-64">
             <ResponsiveContainer width="100%" height="100%">
               <PieChart>
                 <Pie
                   data={profitData}
                   cx="50%"
                   cy="50%"
                   innerRadius={60}
                   outerRadius={80}
                   paddingAngle={5}
                   dataKey="value"
                 >
                   {profitData.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                   ))}
                 </Pie>
                 <Tooltip 
                    formatter={(value: number) => `Rp ${value.toLocaleString('id-ID')}`}
                    contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff' }}
                 />
                 <Legend />
               </PieChart>
             </ResponsiveContainer>
           </div>
        </div>

        {/* Payout Status */}
        <div className="bg-white dark:bg-secondary-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Payout Status</h3>
            <div className="flex flex-col space-y-4">
                {payoutStatus.map((item) => (
                    <div key={item.name} className="flex items-center justify-between p-4 rounded-lg bg-gray-50 dark:bg-secondary-900">
                        <div className="flex items-center">
                             <div className="w-3 h-3 rounded-full mr-3" style={{ backgroundColor: item.color }} />
                             <span className="font-medium text-gray-700 dark:text-gray-300">{item.name}</span>
                        </div>
                        <span className="font-bold text-gray-900 dark:text-white">Rp {item.value.toLocaleString('id-ID')}</span>
                    </div>
                ))}
                
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <button className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-secondary-700 transition-colors">
                        <FileText className="w-4 h-4 mr-2" />
                        Reconcile Settlement CSV
                    </button>
                </div>
            </div>
        </div>
      </div>

      {/* Payout Table */}
      <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-900 dark:text-white">Recent Payouts</h3>
        </div>
        <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
            <thead className="bg-gray-50 dark:bg-secondary-900 text-gray-500 dark:text-gray-400">
                <tr>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Channel</th>
                    <th className="px-6 py-3 text-right">Amount</th>
                    <th className="px-6 py-3 text-center">Status</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                <tr>
                    <td className="px-6 py-4">2023-10-24</td>
                    <td className="px-6 py-4">Shopee</td>
                    <td className="px-6 py-4 text-right font-mono text-gray-900 dark:text-white">Rp 2.450.000</td>
                    <td className="px-6 py-4 text-center">
                        <span className="px-2 py-1 bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-400 rounded-full text-xs font-bold">Processed</span>
                    </td>
                </tr>
                <tr>
                    <td className="px-6 py-4">2023-10-23</td>
                    <td className="px-6 py-4">TikTok Shop</td>
                    <td className="px-6 py-4 text-right font-mono text-gray-900 dark:text-white">Rp 1.100.000</td>
                    <td className="px-6 py-4 text-center">
                         <span className="px-2 py-1 bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-400 rounded-full text-xs font-bold">Pending</span>
                    </td>
                </tr>
            </tbody>
        </table>
      </div>
    </div>
  );
};