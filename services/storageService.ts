
import { MonthlyData, DashboardConfig } from '../types';
import { INITIAL_DATA, INITIAL_PRODUCTS, INITIAL_DASHBOARD_CONFIG } from '../constants';

const STORAGE_KEY = 'potencialize_dashboard_data_v2'; 
const PRODUCTS_KEY = 'potencialize_global_products';
const SALESPEOPLE_KEY = 'potencialize_global_salespeople';
const CONFIG_KEY = 'potencialize_dashboard_config';

// --- Main Data ---

export const getStoredData = (): MonthlyData[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Migration check: ensure new fields exist if loading old v2 data
        return parsed.map(item => ({
          ...item,
          desempenho_vendedores: item.desempenho_vendedores || []
        }));
      }
    }
  } catch (error) {
    console.error("Error loading data from local storage", error);
  }
  return JSON.parse(JSON.stringify(INITIAL_DATA)); 
};

export const saveStoredData = (data: MonthlyData[]) => {
  try {
    const consistentData = data.map(month => {
      const totalUnique = month.segmentacao_produtos.reduce((acc, p) => acc + (Number(p.valor_unica) || 0), 0);
      const totalRecurring = month.segmentacao_produtos.reduce((acc, p) => acc + (Number(p.valor_recorrente) || 0), 0);
      return {
        ...month,
        vendas_unicas_total: totalUnique,
        pagamentos_recorrentes_total: totalRecurring
      };
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(consistentData));
  } catch (error) {
    console.error("Error saving data to local storage", error);
  }
};

// --- Global Product Management ---

export const getGlobalProducts = (): string[] => {
  try {
    const stored = localStorage.getItem(PRODUCTS_KEY);
    if (stored) return JSON.parse(stored);
  } catch (error) { console.error(error); }
  return INITIAL_PRODUCTS.map(p => p.nome_produto);
};

export const saveGlobalProducts = (products: string[]) => {
  try { localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products)); } 
  catch (error) { console.error(error); }
};

// --- Global Salespeople Management ---

export const getGlobalSalespeople = (): string[] => {
  try {
    const stored = localStorage.getItem(SALESPEOPLE_KEY);
    if (stored) return JSON.parse(stored);
  } catch (error) { console.error(error); }
  return []; // Start empty
};

export const saveGlobalSalespeople = (people: string[]) => {
  try { localStorage.setItem(SALESPEOPLE_KEY, JSON.stringify(people)); } 
  catch (error) { console.error(error); }
};

// --- Dashboard Config ---

export const getDashboardConfig = (): DashboardConfig => {
  try {
    const stored = localStorage.getItem(CONFIG_KEY);
    if (stored) return JSON.parse(stored);
  } catch (error) { console.error(error); }
  return { ...INITIAL_DASHBOARD_CONFIG };
};

export const saveDashboardConfig = (config: DashboardConfig) => {
  try { localStorage.setItem(CONFIG_KEY, JSON.stringify(config)); } 
  catch (error) { console.error(error); }
};
