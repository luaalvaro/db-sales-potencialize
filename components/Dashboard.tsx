
import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  Line, ComposedChart, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { MonthlyData, PaymentFilter, MONTHS, YEARS, DashboardConfig } from '../types';
import { ArrowUpRight, ArrowDownRight, Target, DollarSign, Filter, Package, TrendingUp, Calendar, Settings, Users, X } from 'lucide-react';
import { Link } from 'react-router-dom';

interface DashboardProps {
  data: MonthlyData[];
  config: DashboardConfig;
  onUpdateConfig: (newConfig: DashboardConfig) => void;
}

const COLORS = ['#EA8C2F', '#E04F38', '#D42D7D', '#9D1B5B', '#F59E0B', '#FCD34D', '#BE185D', '#9F1239'];
const PIE_COLORS = ['#EA8C2F', '#D42D7D']; 

const Dashboard: React.FC<DashboardProps> = ({ data, config, onUpdateConfig }) => {
  const [selectedYear, setSelectedYear] = useState<number>(2025);
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>(PaymentFilter.ALL);
  const [showConfigModal, setShowConfigModal] = useState(false);

  // --- Process Data ---
  const yearData = useMemo(() => data.filter(d => d.ano === selectedYear), [data, selectedYear]);
  const filteredData = useMemo(() => selectedMonth === 'all' ? yearData : yearData.filter(d => d.mes === selectedMonth), [yearData, selectedMonth]);

  // KPI Calculations
  const totalSales = useMemo(() => filteredData.reduce((acc, curr) => {
    let val = 0;
    if (paymentFilter === PaymentFilter.ALL || paymentFilter === PaymentFilter.ONE_TIME) val += curr.vendas_unicas_total;
    if (paymentFilter === PaymentFilter.ALL || paymentFilter === PaymentFilter.RECURRING) val += curr.pagamentos_recorrentes_total;
    return acc + val;
  }, 0), [filteredData, paymentFilter]);

  const totalTarget = useMemo(() => filteredData.reduce((acc, curr) => acc + curr.meta_valor, 0), [filteredData]);
  const percentToTarget = totalTarget > 0 ? (totalSales / totalTarget) * 100 : 0;
  
  const growthRate = useMemo(() => {
    if (yearData.length < 2) return 0;
    let growthSum = 0, count = 0;
    for (let i = 1; i < yearData.length; i++) {
      const prev = yearData[i-1].vendas_unicas_total + yearData[i-1].pagamentos_recorrentes_total;
      const curr = yearData[i].vendas_unicas_total + yearData[i].pagamentos_recorrentes_total;
      if (prev > 0) { growthSum += ((curr - prev) / prev); count++; }
    }
    return count > 0 ? (growthSum / count) * 100 : 0;
  }, [yearData]);

  // Chart Data: Monthly
  const monthlyChartData = useMemo(() => yearData.map(d => ({
    name: d.mes.substring(0, 3),
    Meta: d.meta_valor,
    Vendas: (paymentFilter === PaymentFilter.ALL || paymentFilter === PaymentFilter.ONE_TIME ? d.vendas_unicas_total : 0) +
            (paymentFilter === PaymentFilter.ALL || paymentFilter === PaymentFilter.RECURRING ? d.pagamentos_recorrentes_total : 0)
  })), [yearData, paymentFilter]);

  // Chart Data: Composition
  const compositionData = useMemo(() => [
    { name: 'Venda Única', value: filteredData.reduce((acc, d) => acc + d.vendas_unicas_total, 0) },
    { name: 'Recorrente', value: filteredData.reduce((acc, d) => acc + d.pagamentos_recorrentes_total, 0) }
  ], [filteredData]);

  // Chart Data: Top Products
  const topProductsData = useMemo(() => {
    const productMap = new Map<string, number>();
    filteredData.forEach(month => {
      if (!month.segmentacao_produtos) return;
      month.segmentacao_produtos.forEach(prod => {
        let val = 0;
        if (paymentFilter === PaymentFilter.ALL || paymentFilter === PaymentFilter.ONE_TIME) val += prod.valor_unica;
        if (paymentFilter === PaymentFilter.ALL || paymentFilter === PaymentFilter.RECURRING) val += prod.valor_recorrente;
        productMap.set(prod.nome_produto, (productMap.get(prod.nome_produto) || 0) + val);
      });
    });
    return Array.from(productMap.entries()).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 5);
  }, [filteredData, paymentFilter]);

  // Chart Data: Growth
  const growthChartData = useMemo(() => yearData.map(month => {
    const entry: any = { name: month.mes.substring(0, 3) };
    month.segmentacao_produtos?.forEach(prod => {
       let val = 0;
       if (paymentFilter === PaymentFilter.ALL || paymentFilter === PaymentFilter.ONE_TIME) val += prod.valor_unica;
       if (paymentFilter === PaymentFilter.ALL || paymentFilter === PaymentFilter.RECURRING) val += prod.valor_recorrente;
       entry[prod.nome_produto] = val;
    });
    return entry;
  }), [yearData, paymentFilter]);

  const allProductNames = useMemo(() => {
    const names = new Set<string>();
    yearData.forEach(m => m.segmentacao_produtos?.forEach(p => names.add(p.nome_produto)));
    return Array.from(names);
  }, [yearData]);

  // Chart Data: Salespeople Ranking
  const salespeopleRankingData = useMemo(() => {
    const spMap = new Map<string, number>();
    // Need to aggregate across months and products for each salesperson
    filteredData.forEach(month => {
      if (!month.desempenho_vendedores) return;
      month.desempenho_vendedores.forEach(sp => {
        // Use total_vendido from the object directly
        spMap.set(sp.nome_vendedor, (spMap.get(sp.nome_vendedor) || 0) + sp.total_vendido);
      });
    });
    return Array.from(spMap.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredData]);

  const fmtCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      
      {/* Controls Bar */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100 gap-4">
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full xl:w-auto">
          <div className="flex items-center gap-2 text-gray-700">
            <Filter className="w-5 h-5" />
            <span className="font-semibold">Filtros:</span>
          </div>
          
          <div className="flex gap-2 w-full sm:w-auto">
             <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <Calendar className="w-4 h-4 text-gray-500" />
                </div>
                <select 
                  className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-[#D42D7D] focus:border-[#D42D7D] block w-full pl-10 p-2.5 font-medium"
                  value={selectedYear} onChange={(e) => setSelectedYear(Number(e.target.value))}
                >
                  {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
             </div>

             <select 
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-[#D42D7D] focus:border-[#D42D7D] block w-full sm:w-auto p-2.5"
              value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)}
            >
              <option value="all">Ano Completo ({selectedYear})</option>
              {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          <div className="flex rounded-md shadow-sm w-full sm:w-auto" role="group">
            <button onClick={() => setPaymentFilter(PaymentFilter.ALL)} className={`flex-1 sm:flex-none px-4 py-2 text-sm font-medium border border-gray-200 rounded-l-lg transition-colors ${paymentFilter === PaymentFilter.ALL ? 'bg-[#D42D7D] text-white' : 'bg-white text-gray-900'}`}>Todos</button>
            <button onClick={() => setPaymentFilter(PaymentFilter.ONE_TIME)} className={`flex-1 sm:flex-none px-4 py-2 text-sm font-medium border-t border-b border-gray-200 transition-colors ${paymentFilter === PaymentFilter.ONE_TIME ? 'bg-[#D42D7D] text-white' : 'bg-white text-gray-900'}`}>Única</button>
            <button onClick={() => setPaymentFilter(PaymentFilter.RECURRING)} className={`flex-1 sm:flex-none px-4 py-2 text-sm font-medium border border-gray-200 rounded-r-lg transition-colors ${paymentFilter === PaymentFilter.RECURRING ? 'bg-[#D42D7D] text-white' : 'bg-white text-gray-900'}`}>Recorrente</button>
          </div>
        </div>

        <div className="ml-auto w-full sm:w-auto flex gap-2">
          <button 
            onClick={() => setShowConfigModal(true)}
            className="flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Settings className="w-4 h-4" />
            Configurar
          </button>
          <Link to="/editor" className="flex items-center justify-center bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            Editar Dados
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      {config.showOverviewCards && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#D42D7D]/5 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
            <div className="flex justify-between items-start relative z-10">
              <div>
                <p className="text-sm font-medium text-gray-500">Faturamento {selectedYear}</p>
                <h3 className="text-3xl font-bold text-gray-900 mt-2">{fmtCurrency(totalSales)}</h3>
              </div>
              <div className="p-2 bg-[#D42D7D]/10 rounded-lg"><DollarSign className="w-6 h-6 text-[#D42D7D]" /></div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#EA8C2F]/5 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
            <div className="flex justify-between items-start relative z-10">
              <div>
                <p className="text-sm font-medium text-gray-500">Crescimento Mensal</p>
                <h3 className={`text-3xl font-bold mt-2 ${growthRate >= 0 ? 'text-gray-900' : 'text-[#E04F38]'}`}>{growthRate.toFixed(1)}%</h3>
              </div>
              <div className={`p-2 rounded-lg ${growthRate >= 0 ? 'bg-[#EA8C2F]/10' : 'bg-[#E04F38]/10'}`}>
                {growthRate >= 0 ? <ArrowUpRight className="w-6 h-6 text-[#EA8C2F]" /> : <ArrowDownRight className="w-6 h-6 text-[#E04F38]" />}
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#E04F38]/5 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
            <div className="flex justify-between items-start relative z-10">
              <div>
                <p className="text-sm font-medium text-gray-500">Atingimento de Meta</p>
                <h3 className={`text-3xl font-bold mt-2 ${percentToTarget >= 100 ? 'text-[#10b981]' : 'text-[#E04F38]'}`}>{percentToTarget.toFixed(1)}%</h3>
              </div>
              <div className="p-2 bg-[#E04F38]/10 rounded-lg"><Target className="w-6 h-6 text-[#E04F38]" /></div>
            </div>
          </div>
        </div>
      )}

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {config.showMonthlyChart && (
          <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Performance vs Metas</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={monthlyChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} tickFormatter={(val) => `R$${val/1000}k`} />
                  <Tooltip formatter={(value: number) => fmtCurrency(value)} contentStyle={{backgroundColor: '#fff', borderRadius: '8px'}} />
                  <Legend />
                  <Bar dataKey="Vendas" fill="#EA8C2F" radius={[4, 4, 0, 0]} barSize={32} />
                  <Line type="monotone" dataKey="Meta" stroke="#D42D7D" strokeWidth={3} dot={{r: 4, fill: '#D42D7D'}} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
        
        {config.showCompositionChart && (
          <div className={`bg-white p-6 rounded-xl shadow-sm border border-gray-100 ${!config.showMonthlyChart ? 'lg:col-span-3' : ''}`}>
            <h3 className="text-lg font-bold text-gray-800 mb-4">Composição de Receita</h3>
            <div className="h-64 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={compositionData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {compositionData.map((entry, index) => <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(value: number) => fmtCurrency(value)} />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-8">
                <span className="text-xs text-gray-500 font-medium">Total</span>
                <span className="text-sm font-bold text-gray-800">{fmtCurrency(totalSales)}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Secondary Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {config.showTopProducts && (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-4">
              <Package className="w-5 h-5 text-[#D42D7D]" />
              <h3 className="text-lg font-bold text-gray-800">Top 5 Produtos</h3>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topProductsData} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e5e7eb" />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12}} />
                  <Tooltip cursor={{fill: 'transparent'}} formatter={(value: number) => fmtCurrency(value)} />
                  <Bar dataKey="value" fill="#E04F38" radius={[0, 4, 4, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {config.showProductGrowth && (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-[#EA8C2F]" />
              <h3 className="text-lg font-bold text-gray-800">Crescimento por Produto</h3>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={growthChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="name" tick={{fontSize: 12}} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(val) => `R$${val/1000}k`} tick={{fontSize: 12}} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(value: number) => fmtCurrency(value)} />
                  <Legend />
                  {allProductNames.map((product, index) => (
                    <Area key={product} type="monotone" dataKey={product} stackId="1" stroke={COLORS[index % COLORS.length]} fill={COLORS[index % COLORS.length]} fillOpacity={0.7} />
                  ))}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* SALESPEOPLE SECTION (CONDITIONAL) */}
      {config.showSalespeopleRanking && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
           <div className="flex items-center gap-2 mb-4">
              <Users className="w-5 h-5 text-[#D42D7D]" />
              <h3 className="text-lg font-bold text-gray-800">Ranking de Vendedores</h3>
           </div>
           {salespeopleRankingData.length === 0 ? (
             <div className="h-48 flex items-center justify-center text-gray-400 border border-dashed rounded-lg">
               Nenhum dado de vendedor atribuído para este período.
             </div>
           ) : (
             <div className="h-80">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={salespeopleRankingData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `R$${val/1000}k`} />
                    <Tooltip formatter={(value: number) => fmtCurrency(value)} cursor={{fill: 'transparent'}} />
                    <Bar dataKey="value" name="Vendas Totais" fill="#EA8C2F" radius={[4, 4, 0, 0]} barSize={40} />
                 </BarChart>
               </ResponsiveContainer>
             </div>
           )}
        </div>
      )}

      {/* Configuration Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md animate-fade-in-up">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">Configurar Relatório</h3>
              <button onClick={() => setShowConfigModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-gray-500 mb-4">Selecione quais seções deseja exibir no dashboard.</p>
              
              <ToggleOption label="Cartões de Visão Geral" checked={config.showOverviewCards} onChange={(v) => onUpdateConfig({...config, showOverviewCards: v})} />
              <ToggleOption label="Gráfico Mensal vs Metas" checked={config.showMonthlyChart} onChange={(v) => onUpdateConfig({...config, showMonthlyChart: v})} />
              <ToggleOption label="Composição de Receita" checked={config.showCompositionChart} onChange={(v) => onUpdateConfig({...config, showCompositionChart: v})} />
              <ToggleOption label="Top Produtos" checked={config.showTopProducts} onChange={(v) => onUpdateConfig({...config, showTopProducts: v})} />
              <ToggleOption label="Crescimento por Produto" checked={config.showProductGrowth} onChange={(v) => onUpdateConfig({...config, showProductGrowth: v})} />
              <div className="pt-4 border-t border-gray-100">
                <ToggleOption label="Ranking de Vendedores" checked={config.showSalespeopleRanking} onChange={(v) => onUpdateConfig({...config, showSalespeopleRanking: v})} highlight />
              </div>
            </div>
            <div className="p-6 border-t border-gray-100 bg-gray-50 rounded-b-xl flex justify-end">
              <button onClick={() => setShowConfigModal(false)} className="px-4 py-2 bg-[#D42D7D] text-white rounded-lg text-sm font-medium hover:bg-[#b02265] transition-colors">Concluído</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ToggleOption: React.FC<{label: string, checked: boolean, onChange: (v: boolean) => void, highlight?: boolean}> = ({ label, checked, onChange, highlight }) => (
  <label className={`flex items-center justify-between cursor-pointer p-2 rounded-lg transition-colors ${highlight ? 'bg-orange-50' : 'hover:bg-gray-50'}`}>
    <span className={`text-sm font-medium ${highlight ? 'text-[#EA8C2F]' : 'text-gray-700'}`}>{label}</span>
    <div className="relative inline-flex items-center cursor-pointer">
      <input type="checkbox" className="sr-only peer" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#D42D7D]"></div>
    </div>
  </label>
);

export default Dashboard;
