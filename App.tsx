
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Editor from './components/Editor';
import { 
  getStoredData, saveStoredData, 
  getGlobalProducts, saveGlobalProducts,
  getGlobalSalespeople, saveGlobalSalespeople,
  getDashboardConfig, saveDashboardConfig
} from './services/storageService';
import { MonthlyData, DashboardConfig } from './types';

const App: React.FC = () => {
  const [data, setData] = useState<MonthlyData[]>([]);
  const [products, setProducts] = useState<string[]>([]);
  const [salespeople, setSalespeople] = useState<string[]>([]);
  const [config, setConfig] = useState<DashboardConfig>(getDashboardConfig());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setData(getStoredData());
    setProducts(getGlobalProducts());
    setSalespeople(getGlobalSalespeople());
    setConfig(getDashboardConfig());
    setIsLoading(false);
  }, []);

  const handleSaveData = (newData: MonthlyData[]) => {
    setData(newData);
    saveStoredData(newData);
  };

  const handleSaveProducts = (newProducts: string[]) => {
    setProducts(newProducts);
    saveGlobalProducts(newProducts);
  };

  const handleSaveSalespeople = (newPeople: string[]) => {
    setSalespeople(newPeople);
    saveGlobalSalespeople(newPeople);
  };

  const handleSaveConfig = (newConfig: DashboardConfig) => {
    setConfig(newConfig);
    saveDashboardConfig(newConfig);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#D42D7D]"></div>
      </div>
    );
  }

  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route 
            path="/" 
            element={
              <Dashboard 
                data={data} 
                config={config} 
                onUpdateConfig={handleSaveConfig} 
              />
            } 
          />
          <Route 
            path="/editor" 
            element={
              <Editor 
                data={data} 
                onSave={handleSaveData} 
                globalProducts={products}
                onSaveProducts={handleSaveProducts}
                globalSalespeople={salespeople}
                onSaveSalespeople={handleSaveSalespeople}
              />
            } 
          />
        </Routes>
      </Layout>
    </HashRouter>
  );
};

export default App;
