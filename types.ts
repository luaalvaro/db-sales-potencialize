
export interface ProductData {
  nome_produto: string;
  valor_unica: number;
  valor_recorrente: number;
}

export interface SalespersonProductData {
  nome_produto: string;
  valor_total: number; // Soma de única + recorrente para simplificar a visão do vendedor
}

export interface SalespersonPerformance {
  nome_vendedor: string;
  vendas_produtos: SalespersonProductData[];
  total_vendido: number; // Cache
}

export interface MonthlyData {
  ano: number;
  mes: string;
  meta_valor: number;
  vendas_unicas_total: number;
  pagamentos_recorrentes_total: number;
  segmentacao_produtos: ProductData[];
  desempenho_vendedores: SalespersonPerformance[]; // Novo campo
}

export interface DashboardConfig {
  showOverviewCards: boolean;
  showMonthlyChart: boolean;
  showCompositionChart: boolean;
  showTopProducts: boolean;
  showProductGrowth: boolean;
  showSalespeopleRanking: boolean; // Novo
}

export enum PaymentFilter {
  ALL = 'Todos',
  ONE_TIME = 'Venda Única',
  RECURRING = 'Recorrente',
}

export const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

export const YEARS = [2024, 2025, 2026];
