import React, { useCallback, useState } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { dbService } from '../services/mockDb';

export const SalesImporter: React.FC = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [result, setResult] = useState<{ count: number } | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const processFile = async () => {
    if (!file) return;

    setStatus('processing');
    
    // Simulating CSV parsing using FileReader
    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      // Very basic CSV parser for demo purposes
      // In production, use 'papaparse' library
      const lines = text.split('\n');
      const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
      
      const data = lines.slice(1).map(line => {
        const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
        const obj: any = {};
        headers.forEach((h, i) => {
          obj[h] = values[i];
        });
        return obj;
      });

      try {
        const res = await dbService.importDestyCSV(data);
        setResult({ count: res.count });
        setStatus('success');
      } catch (err) {
        setStatus('error');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Import Desty Sales</h2>
        <p className="text-gray-500 dark:text-gray-400 mt-2">Upload your daily CSV export from Desty to automatically sync orders and update stock.</p>
      </div>

      <div 
        className={`
          relative border-2 border-dashed rounded-xl p-12 text-center transition-colors cursor-pointer
          ${isDragging 
            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10' 
            : 'border-gray-300 dark:border-gray-600 hover:border-primary-400 dark:hover:border-primary-600'}
        `}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
      >
        <input 
          type="file" 
          accept=".csv"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          onChange={handleFileChange}
        />
        
        <div className="flex flex-col items-center pointer-events-none">
          {status === 'success' ? (
             <CheckCircle className="w-16 h-16 text-green-500 mb-4" />
          ) : (
             <Upload className="w-16 h-16 text-gray-400 mb-4" />
          )}
          
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            {file ? file.name : "Drag & Drop CSV file here"}
          </h3>
          <p className="text-sm text-gray-500 mt-2">or click to browse from your computer</p>
        </div>
      </div>

      {file && status !== 'success' && (
        <div className="flex justify-center">
          <button 
            onClick={processFile}
            disabled={status === 'processing'}
            className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {status === 'processing' ? 'Processing...' : 'Upload & Process'}
          </button>
        </div>
      )}

      {status === 'success' && result && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 flex items-start">
          <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5 mr-3" />
          <div>
            <h4 className="font-medium text-green-900 dark:text-green-100">Import Successful</h4>
            <p className="text-sm text-green-700 dark:text-green-300 mt-1">
              Successfully imported and mapped {result.count} orders. Stock levels have been updated automatically.
            </p>
            <button 
              onClick={() => {
                setFile(null);
                setStatus('idle');
                setResult(null);
              }}
              className="mt-3 text-sm font-medium text-green-700 dark:text-green-300 underline"
            >
              Import another file
            </button>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-start">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 mr-3" />
          <div>
            <h4 className="font-medium text-red-900 dark:text-red-100">Import Failed</h4>
            <p className="text-sm text-red-700 dark:text-red-300 mt-1">
              There was an error parsing the CSV file. Please ensure columns "Order No", "SKU Reference No" and "Quantity" exist.
            </p>
          </div>
        </div>
      )}

      <div className="mt-8 border-t border-gray-200 dark:border-gray-700 pt-6">
         <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
           <FileText className="w-4 h-4 mr-2" />
           CSV Format Requirements
         </h4>
         <div className="bg-gray-50 dark:bg-secondary-900 rounded-lg p-4 text-xs font-mono text-gray-600 dark:text-gray-400 overflow-x-auto">
            Order No, SKU Reference No, Quantity, Total Price, Channel<br/>
            ORD-001, DRS001-RED-S, 2, 240000, Shopee
         </div>
      </div>
    </div>
  );
};