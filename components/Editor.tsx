
import React, { useState, useMemo, useEffect } from 'react';
import { MonthlyData, ProductData, SalespersonPerformance, YEARS } from '../types';
import { Edit2, Save, X, Plus, Trash2, Calendar, Package, Check, Users, User, ChevronRight, ChevronDown } from 'lucide-react';

interface EditorProps {
  data: MonthlyData[];
  onSave: (newData: MonthlyData[]) => void;
  globalProducts: string[];
  onSaveProducts: (products: string[]) => void;
  globalSalespeople: string[];
  onSaveSalespeople: (people: string[]) => void;
}

// Interface for the product entries in the General tab
interface ModalProductEntry {
  name: string;
  valor_unica: number;
  valor_recorrente: number;
}

// Interface for Salesperson entries in the Salesperson tab
interface ModalSalespersonEntry {
  nome_vendedor: string;
  produtos: { nome_produto: string; valor: number }[];
  isExpanded?: boolean;
}

const Editor: React.FC<EditorProps> = ({ 
  data, onSave, 
  globalProducts, onSaveProducts,
  globalSalespeople, onSaveSalespeople
}) => {
  const [localData, setLocalData] = useState<MonthlyData[]>(JSON.parse(JSON.stringify(data)));
  const [localProducts, setLocalProducts] = useState<string[]>([...globalProducts]);
  const [localSalespeople, setLocalSalespeople] = useState<string[]>([...globalSalespeople]);
  
  const [activeTab, setActiveTab] = useState<'data' | 'products' | 'salespeople'>('data');
  const [selectedYear, setSelectedYear] = useState<number>(2025);
  
  const [editingMonthGlobalIndex, setEditingMonthGlobalIndex] = useState<number | null>(null);
  
  // --- Modal State ---
  const [modalTab, setModalTab] = useState<'general' | 'salespeople'>('general');
  const [modalEntries, setModalEntries] = useState<ModalProductEntry[]>([]);
  const [modalSalespeopleEntries, setModalSalespeopleEntries] = useState<ModalSalespersonEntry[]>([]);

  useEffect(() => { setLocalData(JSON.parse(JSON.stringify(data))); }, [data]);
  useEffect(() => { setLocalProducts([...globalProducts]); }, [globalProducts]);
  useEffect(() => { setLocalSalespeople([...globalSalespeople]); }, [globalSalespeople]);

  const yearDataIndices = useMemo(() => {
    return localData
      .map((item, index) => ({ ...item, globalIndex: index }))
      .filter(item => item.ano === selectedYear);
  }, [localData, selectedYear]);

  // --- Handlers: Main Data ---
  const handleMetaChange = (globalIndex: number, val: string) => {
    const updated = [...localData];
    updated[globalIndex].meta_valor = parseFloat(val) || 0;
    setLocalData(updated);
  };

  // --- Handlers: Products Tab ---
  const handleAddGlobalProduct = () => {
    const updated = [...localProducts, `Novo Produto ${localProducts.length + 1}`];
    setLocalProducts(updated);
    onSaveProducts(updated);
  };
  const handleRenameGlobalProduct = (index: number, newName: string) => {
    const updated = [...localProducts];
    updated[index] = newName;
    setLocalProducts(updated);
  };
  const handleDeleteGlobalProduct = (index: number) => {
    if (window.confirm('Remover produto?')) {
      const updated = localProducts.filter((_, i) => i !== index);
      setLocalProducts(updated);
      onSaveProducts(updated);
    }
  };

  // --- Handlers: Salespeople Tab ---
  const handleAddSalesperson = () => {
    const updated = [...localSalespeople, `Vendedor ${localSalespeople.length + 1}`];
    setLocalSalespeople(updated);
    onSaveSalespeople(updated);
  };
  const handleRenameSalesperson = (index: number, newName: string) => {
    const updated = [...localSalespeople];
    updated[index] = newName;
    setLocalSalespeople(updated);
  };
  const handleDeleteSalesperson = (index: number) => {
    if (window.confirm('Remover vendedor?')) {
      const updated = localSalespeople.filter((_, i) => i !== index);
      setLocalSalespeople(updated);
      onSaveSalespeople(updated);
    }
  };

  // --- Handlers: Monthly Edit Modal ---

  const openProductModal = (globalIndex: number) => {
    setEditingMonthGlobalIndex(globalIndex);
    setModalTab('general'); // Reset to general tab
    
    const currentMonthData = localData[globalIndex];
    
    // 1. Prepare General Product Entries
    const entries: ModalProductEntry[] = localProducts.map(prodName => {
      const existing = currentMonthData.segmentacao_produtos.find(p => p.nome_produto === prodName);
      return {
        name: prodName,
        valor_unica: existing ? existing.valor_unica : 0,
        valor_recorrente: existing ? existing.valor_recorrente : 0
      };
    });
    setModalEntries(entries);

    // 2. Prepare Salespeople Entries
    // We match Global Salespeople with existing performance data for this month
    const spEntries: ModalSalespersonEntry[] = localSalespeople.map(spName => {
      const existingPerf = currentMonthData.desempenho_vendedores?.find(p => p.nome_vendedor === spName);
      
      // Map global products to this salesperson's sales
      const prodSales = localProducts.map(prodName => {
        const pSale = existingPerf?.vendas_produtos.find(vp => vp.nome_produto === prodName);
        return { nome_produto: prodName, valor: pSale ? pSale.valor_total : 0 };
      });

      return {
        nome_vendedor: spName,
        produtos: prodSales,
        isExpanded: false
      };
    });
    setModalSalespeopleEntries(spEntries);
  };

  const closeProductModal = () => {
    setEditingMonthGlobalIndex(null);
    setModalEntries([]);
    setModalSalespeopleEntries([]);
  };

  // Update General Product Values
  const updateModalEntry = (idx: number, field: 'valor_unica' | 'valor_recorrente', value: number) => {
    const updated = [...modalEntries];
    updated[idx] = { ...updated[idx], [field]: value };
    setModalEntries(updated);
  };

  // Toggle Accordion for Salesperson
  const toggleSalespersonExpand = (idx: number) => {
    const updated = [...modalSalespeopleEntries];
    updated[idx].isExpanded = !updated[idx].isExpanded;
    setModalSalespeopleEntries(updated);
  };

  // Update Salesperson Product Value
  const updateSalespersonValue = (spIdx: number, prodIdx: number, val: number) => {
    const updated = [...modalSalespeopleEntries];
    updated[spIdx].produtos[prodIdx].valor = val;
    setModalSalespeopleEntries(updated);
  };

  const saveProductModal = () => {
    if (editingMonthGlobalIndex === null) return;
    
    const updated = [...localData];
    const targetMonth = updated[editingMonthGlobalIndex];

    // 1. Save General Data (Financials)
    const newProductsList: ProductData[] = modalEntries.map(entry => ({
      nome_produto: entry.name,
      valor_unica: entry.valor_unica,
      valor_recorrente: entry.valor_recorrente
    }));
    targetMonth.segmentacao_produtos = newProductsList;
    targetMonth.vendas_unicas_total = newProductsList.reduce((acc, p) => acc + (Number(p.valor_unica) || 0), 0);
    targetMonth.pagamentos_recorrentes_total = newProductsList.reduce((acc, p) => acc + (Number(p.valor_recorrente) || 0), 0);

    // 2. Save Salespeople Data (Attribution)
    const newPerformanceList: SalespersonPerformance[] = modalSalespeopleEntries.map(entry => {
      const total = entry.produtos.reduce((acc, p) => acc + (Number(p.valor) || 0), 0);
      return {
        nome_vendedor: entry.nome_vendedor,
        vendas_produtos: entry.produtos.map(p => ({ nome_produto: p.nome_produto, valor_total: p.valor })),
        total_vendido: total
      };
    });
    targetMonth.desempenho_vendedores = newPerformanceList;
    
    setLocalData(updated);
    onSave(updated);
    closeProductModal();
  };

  const handleGlobalSave = () => {
    onSave(localData);
    alert('Metas salvas com sucesso!');
  };

  const fmt = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Top Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100 gap-4">
         <div>
            <h2 className="text-xl font-bold text-gray-800">Editor de Dados</h2>
            <p className="text-sm text-gray-500">Gerencie cadastros e insira valores mensais.</p>
         </div>
         {activeTab === 'data' && (
           <button onClick={handleGlobalSave} className="flex items-center gap-2 bg-[#D42D7D] text-white px-6 py-2 rounded-lg font-medium shadow-md hover:bg-[#b02265] transition-colors">
              <Save className="w-4 h-4" /> Salvar Metas
           </button>
         )}
      </div>

      {/* Main Tabs */}
      <div className="flex flex-wrap gap-2 bg-gray-200 p-1 rounded-lg w-fit">
        {[
          { id: 'data', label: 'Dados Mensais', icon: Calendar },
          { id: 'products', label: 'Produtos', icon: Package },
          { id: 'salespeople', label: 'Vendedores', icon: Users },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center px-4 py-2 text-sm font-medium rounded-md transition-all ${
              activeTab === tab.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <tab.icon className="w-4 h-4 mr-2" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* --- CONTENT: DATA ENTRY --- */}
      {activeTab === 'data' && (
        <>
          <div className="flex border-b border-gray-200 bg-white rounded-t-xl px-4 pt-4 shadow-sm mt-4">
            {YEARS.map(year => (
              <button
                key={year}
                onClick={() => setSelectedYear(year)}
                className={`flex items-center px-6 py-3 border-b-2 font-medium text-sm transition-colors ${
                  selectedYear === year ? 'border-[#D42D7D] text-[#D42D7D]' : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {year}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-b-xl shadow-sm border border-t-0 border-gray-100 overflow-hidden">
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-sm text-left text-gray-500">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 font-bold">Mês ({selectedYear})</th>
                    <th className="px-6 py-4 font-bold">Meta (R$)</th>
                    <th className="px-6 py-4 font-bold">Vendas Totais</th>
                    <th className="px-6 py-4 font-bold text-center">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {yearDataIndices.map((row) => (
                    <tr key={`${row.ano}-${row.mes}`} className="bg-white border-b hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium text-gray-900">{row.mes}</td>
                      <td className="px-6 py-4">
                        <input 
                          type="number" value={row.meta_valor}
                          onChange={(e) => handleMetaChange(row.globalIndex, e.target.value)}
                          className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg w-32 p-2 focus:ring-[#D42D7D]"
                        />
                      </td>
                      <td className="px-6 py-4 text-gray-700 font-medium">
                        {fmt(row.vendas_unicas_total + row.pagamentos_recorrentes_total)}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button 
                          onClick={() => openProductModal(row.globalIndex)}
                          className="text-[#D42D7D] hover:bg-pink-50 font-medium inline-flex items-center gap-1 px-3 py-1.5 rounded-md transition-colors"
                        >
                          <Edit2 className="w-3 h-3" /> Editar Detalhes
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* --- CONTENT: PRODUCTS --- */}
      {activeTab === 'products' && (
        <GenericListEditor 
          title="Produtos" 
          items={localProducts} 
          onAdd={handleAddGlobalProduct} 
          onRename={handleRenameGlobalProduct} 
          onDelete={handleDeleteGlobalProduct} 
          onSaveBlur={() => onSaveProducts(localProducts)}
          icon={Package}
          colorClass="text-[#D42D7D]"
          placeholder="Nome do Produto"
        />
      )}

      {/* --- CONTENT: SALESPEOPLE --- */}
      {activeTab === 'salespeople' && (
        <GenericListEditor 
          title="Vendedores" 
          items={localSalespeople} 
          onAdd={handleAddSalesperson} 
          onRename={handleRenameSalesperson} 
          onDelete={handleDeleteSalesperson} 
          onSaveBlur={() => onSaveSalespeople(localSalespeople)}
          icon={User}
          colorClass="text-[#EA8C2F]"
          placeholder="Nome do Vendedor"
        />
      )}

      {/* --- MODAL --- */}
      {editingMonthGlobalIndex !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col animate-fade-in-up">
            
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  {localData[editingMonthGlobalIndex].mes} {localData[editingMonthGlobalIndex].ano}
                </h3>
                <p className="text-sm text-gray-500">Lançamento de dados financeiros e atribuição.</p>
              </div>
              <button onClick={closeProductModal} className="text-gray-400 hover:text-gray-600"><X className="w-6 h-6" /></button>
            </div>

            {/* Modal Tabs */}
            <div className="flex border-b border-gray-200 px-6">
              <button
                onClick={() => setModalTab('general')}
                className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
                  modalTab === 'general' ? 'border-[#D42D7D] text-[#D42D7D]' : 'border-transparent text-gray-500'
                }`}
              >
                Geral (Financeiro)
              </button>
              <button
                onClick={() => setModalTab('salespeople')}
                className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
                  modalTab === 'salespeople' ? 'border-[#EA8C2F] text-[#EA8C2F]' : 'border-transparent text-gray-500'
                }`}
              >
                Atribuição Vendedores
              </button>
            </div>

            <div className="p-6 overflow-y-auto custom-scrollbar flex-grow bg-gray-50/50">
               
               {/* TAB: GENERAL */}
               {modalTab === 'general' && (
                 modalEntries.length === 0 ? (
                   <EmptyState text="Nenhum produto cadastrado." subtext='Adicione na aba "Produtos".' />
                 ) : (
                   <div className="grid grid-cols-1 gap-3">
                     <div className="grid grid-cols-12 gap-4 px-4 py-1 text-xs font-semibold text-gray-500 uppercase">
                        <div className="col-span-4">Produto</div>
                        <div className="col-span-4">Venda Única</div>
                        <div className="col-span-4">Recorrente</div>
                     </div>
                     {modalEntries.map((entry, idx) => (
                       <div key={idx} className="grid grid-cols-12 gap-4 items-center bg-white p-3 rounded-lg border border-gray-200 shadow-sm">
                          <div className="col-span-12 md:col-span-4 font-medium text-gray-800 flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-[#D42D7D]"></div> {entry.name}
                          </div>
                          <div className="col-span-6 md:col-span-4">
                            <input type="number" value={entry.valor_unica || ''} 
                              onChange={(e) => updateModalEntry(idx, 'valor_unica', parseFloat(e.target.value) || 0)}
                              placeholder="0.00" className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 text-sm focus:ring-[#D42D7D]" />
                          </div>
                          <div className="col-span-6 md:col-span-4">
                            <input type="number" value={entry.valor_recorrente || ''}
                              onChange={(e) => updateModalEntry(idx, 'valor_recorrente', parseFloat(e.target.value) || 0)}
                              placeholder="0.00" className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 text-sm focus:ring-[#D42D7D]" />
                          </div>
                       </div>
                     ))}
                   </div>
                 )
               )}

               {/* TAB: SALESPEOPLE */}
               {modalTab === 'salespeople' && (
                 modalSalespeopleEntries.length === 0 ? (
                    <EmptyState text="Nenhum vendedor cadastrado." subtext='Adicione na aba "Vendedores".' />
                 ) : (
                   <div className="space-y-3">
                     <div className="text-xs font-medium text-gray-500 mb-2">
                       Preencha o valor total vendido por cada vendedor para cada produto (Opcional).
                     </div>
                     {modalSalespeopleEntries.map((spEntry, spIdx) => (
                       <div key={spIdx} className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                         <button 
                            onClick={() => toggleSalespersonExpand(spIdx)}
                            className="w-full flex justify-between items-center p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
                         >
                            <div className="flex items-center gap-3">
                              <User className="w-5 h-5 text-[#EA8C2F]" />
                              <span className="font-semibold text-gray-800">{spEntry.nome_vendedor}</span>
                            </div>
                            <div className="flex items-center gap-4">
                               <span className="text-sm font-medium text-gray-600">
                                 Total: {fmt(spEntry.produtos.reduce((a,b)=>a+b.valor,0))}
                               </span>
                               {spEntry.isExpanded ? <ChevronDown className="w-5 h-5 text-gray-400" /> : <ChevronRight className="w-5 h-5 text-gray-400" />}
                            </div>
                         </button>
                         
                         {spEntry.isExpanded && (
                           <div className="p-4 bg-white border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-4">
                              {spEntry.produtos.length === 0 ? (
                                <p className="text-sm text-gray-400 col-span-2">Sem produtos globais para atribuir.</p>
                              ) : (
                                spEntry.produtos.map((prod, pIdx) => (
                                  <div key={pIdx} className="flex flex-col">
                                    <label className="text-xs text-gray-500 mb-1">{prod.nome_produto}</label>
                                    <div className="relative">
                                      <span className="absolute left-3 top-2 text-gray-400 text-xs">R$</span>
                                      <input 
                                        type="number" 
                                        value={prod.valor || ''}
                                        onChange={(e) => updateSalespersonValue(spIdx, pIdx, parseFloat(e.target.value) || 0)}
                                        className="w-full pl-8 p-2 text-sm bg-gray-50 border border-gray-200 rounded focus:border-[#EA8C2F] focus:ring-[#EA8C2F]"
                                        placeholder="0.00"
                                      />
                                    </div>
                                  </div>
                                ))
                              )}
                           </div>
                         )}
                       </div>
                     ))}
                   </div>
                 )
               )}

            </div>

            <div className="p-6 border-t border-gray-100 flex justify-end gap-3 bg-white rounded-b-xl">
              <button onClick={closeProductModal} className="px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 border border-gray-300 rounded-lg">Cancelar</button>
              <button onClick={saveProductModal} className="flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-[#D42D7D] rounded-lg hover:bg-[#b02265] shadow-lg shadow-pink-200">
                <Check className="w-4 h-4" /> Confirmar
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

// Sub-component for reuse
const GenericListEditor: React.FC<any> = ({ title, items, onAdd, onRename, onDelete, onSaveBlur, icon: Icon, colorClass, placeholder }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mt-4">
    <div className="flex justify-between items-center mb-6">
      <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
        <Icon className={`w-5 h-5 ${colorClass}`} /> {title}
      </h3>
      <button onClick={onAdd} className={`flex items-center gap-2 ${colorClass.replace('text-', 'bg-')} text-white px-4 py-2 rounded-lg font-medium opacity-90 hover:opacity-100`}>
        <Plus className="w-4 h-4" /> Adicionar
      </button>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.map((item: string, idx: number) => (
        <div key={idx} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg bg-gray-50">
          <input 
            type="text" value={item}
            onChange={(e) => onRename(idx, e.target.value)}
            onBlur={onSaveBlur}
            className="flex-grow bg-transparent border-none focus:ring-0 p-0 text-gray-900 font-medium"
            placeholder={placeholder}
          />
          <button onClick={() => onDelete(idx)} className="text-gray-400 hover:text-[#E04F38]"><Trash2 className="w-4 h-4" /></button>
        </div>
      ))}
      {items.length === 0 && <div className="col-span-full py-8 text-center text-gray-400 border-2 border-dashed rounded-lg">Lista vazia.</div>}
    </div>
  </div>
);

const EmptyState: React.FC<{text: string, subtext: string}> = ({text, subtext}) => (
  <div className="text-center py-10">
    <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
      <Package className="w-8 h-8 text-gray-400" />
    </div>
    <p className="text-gray-600 font-medium">{text}</p>
    <p className="text-sm text-gray-400">{subtext}</p>
  </div>
);

export default Editor;
