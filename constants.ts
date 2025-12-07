
import { MonthlyData, YEARS, MONTHS, DashboardConfig } from './types';

export const INITIAL_PRODUCTS = [
  { nome_produto: "Produto A", valor_unica: 0, valor_recorrente: 0 },
  { nome_produto: "Produto B", valor_unica: 0, valor_recorrente: 0 },
  { nome_produto: "Produto C", valor_unica: 0, valor_recorrente: 0 },
];

export const INITIAL_DASHBOARD_CONFIG: DashboardConfig = {
  showOverviewCards: true,
  showMonthlyChart: true,
  showCompositionChart: true,
  showTopProducts: true,
  showProductGrowth: true,
  showSalespeopleRanking: true,
};

// Generate 36 entries (12 months * 3 years)
export const INITIAL_DATA: MonthlyData[] = YEARS.flatMap(year => {
  return MONTHS.map(month => ({
    ano: year,
    mes: month,
    meta_valor: getInitialMetaForMonth(month),
    vendas_unicas_total: 0,
    pagamentos_recorrentes_total: 0,
    segmentacao_produtos: JSON.parse(JSON.stringify(INITIAL_PRODUCTS)),
    desempenho_vendedores: [] // Inicialmente vazio
  }));
});

function getInitialMetaForMonth(month: string): number {
  switch (month) {
    case 'Janeiro': return 131499.00;
    case 'Fevereiro': return 69300.00;
    case 'Março': return 108000.00;
    case 'Abril': return 54000.00;
    case 'Maio': return 69300.00;
    case 'Junho': return 131400.00;
    case 'Julho': return 92400.00;
    case 'Agosto': return 75000.00;
    case 'Setembro': return 100000.00;
    case 'Outubro': return 75000.00;
    case 'Novembro': return 100000.00;
    case 'Dezembro': return 75000.00;
    default: return 0;
  }
}
