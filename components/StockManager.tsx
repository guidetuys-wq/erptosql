import React, { useState, useEffect } from 'react';
import { dbService } from '../services/mockDb';
import { VariantStockSummary, StockLocation } from '../types';
import { Search, Filter, Plus, Save } from 'lucide-react';

export const StockManager: React.FC = () => {
  const [variants, setVariants] = useState<VariantStockSummary[]>([]);
  const [locations, setLocations] = useState<StockLocation[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal State for "Screening Supplier" or Mutations
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [quantity, setQuantity] = useState(0);
  const [movementType, setMovementType] = useState('supplier_screening');

  const fetchData = async () => {
    const [v, l] = await Promise.all([
      dbService.getStockSummary(),
      dbService.getLocations()
    ]);
    setVariants(v);
    setLocations(l);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveMovement = async () => {
    if (!selectedVariant || !selectedLocation || quantity === 0) return;

    await dbService.addMovement({
      variant_id: selectedVariant,
      location_id: selectedLocation,
      movement_date: new Date().toISOString(),
      source: movementType as any,
      quantity: quantity
    });

    setIsModalOpen(false);
    fetchData(); // Refresh data
    // Reset form
    setQuantity(0);
    setSelectedVariant('');
  };

  const filteredVariants = variants.filter(v => 
    v.sku.toLowerCase().includes(searchTerm.toLowerCase()) || 
    v.productName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Stock Manager</h2>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5 mr-2" />
          Input Mutasi / Screening
        </button>
      </div>

      <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input 
              type="text"
              placeholder="Search SKU or Product Name..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-secondary-900 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none text-gray-900 dark:text-white placeholder-gray-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="flex items-center px-4 py-2 bg-gray-100 dark:bg-secondary-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-secondary-600 transition-colors">
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
            <thead className="bg-gray-50 dark:bg-secondary-900 text-gray-500 dark:text-gray-400 uppercase tracking-wider font-medium">
              <tr>
                <th className="px-6 py-3">SKU</th>
                <th className="px-6 py-3">Product Name</th>
                <th className="px-6 py-3 text-center">Color/Size</th>
                <th className="px-6 py-3 text-center">Gudang Pribadi</th>
                <th className="px-6 py-3 text-center">Supplier Virtual</th>
                <th className="px-6 py-3 text-center">Total</th>
                <th className="px-6 py-3 text-center">Turnover (30d)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredVariants.map((variant) => (
                <tr key={variant.sku} className="hover:bg-gray-50 dark:hover:bg-secondary-700/30 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{variant.sku}</td>
                  <td className="px-6 py-4">{variant.productName}</td>
                  <td className="px-6 py-4 text-center">{variant.color} / {variant.size}</td>
                  <td className="px-6 py-4 text-center font-mono">{variant.stockPribadi}</td>
                  <td className="px-6 py-4 text-center font-mono">{variant.stockVirtual}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      variant.totalStock < 5 
                        ? 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-400' 
                        : 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-400'
                    }`}>
                      {variant.totalStock}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">{variant.turnoverRate.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Input Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Input Daily Movement</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Type</label>
                <select 
                  className="w-full p-2 rounded-lg bg-gray-50 dark:bg-secondary-900 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
                  value={movementType}
                  onChange={(e) => setMovementType(e.target.value)}
                >
                  <option value="supplier_screening">Screening Supplier (Add Stock)</option>
                  <option value="adjustment">Manual Adjustment</option>
                  <option value="return">Customer Return</option>
                  <option value="sale">Manual Sale</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Variant (SKU)</label>
                <select 
                  className="w-full p-2 rounded-lg bg-gray-50 dark:bg-secondary-900 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
                  value={selectedVariant}
                  onChange={(e) => setSelectedVariant(e.target.value)}
                >
                  <option value="">Select Variant</option>
                  {variants.map(v => (
                    <option key={v.sku} value={v.sku}>{v.sku} - {v.productName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Location</label>
                <select 
                  className="w-full p-2 rounded-lg bg-gray-50 dark:bg-secondary-900 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                >
                  <option value="">Select Location</option>
                  {locations.map(l => (
                    <option key={l.id} value={l.id}>{l.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Quantity</label>
                <input 
                  type="number"
                  className="w-full p-2 rounded-lg bg-gray-50 dark:bg-secondary-900 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
                  placeholder="0"
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value))}
                />
                <p className="text-xs text-gray-500 mt-1">Use negative numbers to reduce stock.</p>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-secondary-700 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleSaveMovement}
                className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg flex items-center transition-colors"
              >
                <Save className="w-4 h-4 mr-2" />
                Save Movement
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};