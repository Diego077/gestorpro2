
import React, { useState, useEffect } from 'react';
import { InventoryItem, Sale, Note, Task, Expense, PersonalTransaction, CompanyTransaction, ShopSettings } from './types';
import Dashboard from './components/Dashboard';
import InventoryList from './components/InventoryList';
import AddItem from './components/AddItem';
import MoreSection from './components/MoreSection';
import { LayoutDashboard, Package, PlusCircle, Menu, LogOut } from 'lucide-react';
import { getArrayData, saveArrayData, getSetting, saveSetting, STORES } from './db';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'inventory' | 'add' | 'more'>('dashboard');
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]); 
  const [personalTransactions, setPersonalTransactions] = useState<PersonalTransaction[]>([]);
  const [companyTransactions, setCompanyTransactions] = useState<CompanyTransaction[]>([]);
  const [shopSettings, setShopSettings] = useState<ShopSettings>({ name: '', address: '', phone: '' });
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const navigate = (tab: typeof activeTab) => {
    window.history.pushState({ tab }, '', '');
    setActiveTab(tab);
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const [it, sl, nt, tk, ex, ps, co, st] = await Promise.all([
          getArrayData(STORES.ITEMS),
          getArrayData(STORES.SALES),
          getArrayData(STORES.NOTES),
          getArrayData(STORES.TASKS),
          getArrayData(STORES.EXPENSES),
          getArrayData(STORES.PERSONAL),
          getArrayData(STORES.COMPANY),
          getSetting('shopSettings')
        ]);
        setItems(it);
        setSales(sl);
        setNotes(nt);
        setTasks(tk);
        setExpenses(ex);
        setPersonalTransactions(ps);
        setCompanyTransactions(co);
        if (st) setShopSettings(st);
        setIsLoaded(true);
      } catch (e) {
        console.error("Erro ao carregar dados", e);
        setIsLoaded(true);
      }
    };
    loadData();
  }, []);

  useEffect(() => { if (isLoaded) saveArrayData(STORES.ITEMS, items); }, [items, isLoaded]);
  useEffect(() => { if (isLoaded) saveArrayData(STORES.SALES, sales); }, [sales, isLoaded]);
  useEffect(() => { if (isLoaded) saveArrayData(STORES.NOTES, notes); }, [notes, isLoaded]);
  useEffect(() => { if (isLoaded) saveArrayData(STORES.TASKS, tasks); }, [tasks, isLoaded]);
  useEffect(() => { if (isLoaded) saveArrayData(STORES.EXPENSES, expenses); }, [expenses, isLoaded]);
  useEffect(() => { if (isLoaded) saveArrayData(STORES.PERSONAL, personalTransactions); }, [personalTransactions, isLoaded]);
  useEffect(() => { if (isLoaded) saveArrayData(STORES.COMPANY, companyTransactions); }, [companyTransactions, isLoaded]);
  useEffect(() => { if (isLoaded) saveSetting('shopSettings', shopSettings); }, [shopSettings, isLoaded]);

  const handleSaveItem = (itemToSave: InventoryItem) => {
    if (editingItem) {
      setItems(prev => prev.map(i => i.id === itemToSave.id ? itemToSave : i));
      setEditingItem(null);
    } else {
      setItems(prev => [itemToSave, ...prev]);
    }
    navigate('inventory');
  };

  const handleSellItem = (newSale: Sale, updatedItem: InventoryItem | null) => {
    setSales(prev => [newSale, ...prev]);
    if (updatedItem) {
        setItems(prev => prev.map(i => i.id === updatedItem.id ? updatedItem : i));
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard items={items} sales={sales} expenses={expenses} onQuickSale={() => navigate('inventory')} />;
      case 'inventory': return (
        <InventoryList 
          items={items} 
          onDelete={(id) => setItems(prev => prev.filter(i => i.id !== id))} 
          onSell={handleSellItem} 
          onEdit={(item) => { setEditingItem(item); navigate('add'); }}
          shopSettings={shopSettings}
          onBack={() => navigate('dashboard')}
        />
      );
      case 'add': return <AddItem onAdd={handleSaveItem} onCancel={() => { setEditingItem(null); navigate('inventory'); }} initialData={editingItem} />;
      case 'more': return (
        <MoreSection 
          sales={sales} items={items} notes={notes} tasks={tasks} expenses={expenses}
          personalTransactions={personalTransactions} companyTransactions={companyTransactions}
          shopSettings={shopSettings} setShopSettings={setShopSettings} 
          onAddNote={(n) => setNotes(p => [n, ...p])} onDeleteNote={(id) => setNotes(p => p.filter(x => x.id !== id))}
          onAddTask={(t) => setTasks(p => [t, ...p])} onToggleTask={(id) => setTasks(p => p.map(x => x.id === id ? {...x, completed: !x.completed} : x))}
          onDeleteTask={(id) => setTasks(p => p.filter(x => x.id !== id))}
          onAddExpense={(e) => setExpenses(p => [e, ...p])} onEditExpense={(e) => setExpenses(p => p.map(x => x.id === e.id ? e : x))}
          onDeleteExpense={(id) => setExpenses(p => p.filter(x => x.id !== id))}
          onDeleteSale={(id) => setSales(p => p.filter(x => x.id !== id))} onEditSale={(s) => setSales(p => p.map(x => x.id === s.id ? s : x))}
          onUpdateItem={(it) => setItems(p => p.map(x => x.id === it.id ? it : x))}
          onAddPersonal={(t) => setPersonalTransactions(p => [t, ...p])} onEditPersonal={(t) => setPersonalTransactions(p => p.map(x => x.id === t.id ? t : x))}
          onDeletePersonal={(id) => setPersonalTransactions(p => p.filter(x => x.id !== id))}
          onAddCompanyTrans={(t) => setCompanyTransactions(p => [t, ...p])} onEditCompanyTrans={(t) => setCompanyTransactions(p => p.map(x => x.id === t.id ? t : x))}
          onDeleteCompanyTrans={(id) => setCompanyTransactions(p => p.filter(x => x.id !== id))}
          onNavigate={navigate}
        />
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center font-sans">
      <div className="w-full max-w-md bg-white shadow-2xl flex flex-col h-screen overflow-hidden">
        <header className="bg-slate-900 text-white p-6 pt-10 flex justify-between items-center rounded-b-[2rem] shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-emerald-500/20 shadow-lg">
              <Package className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-lg font-bold tracking-tight">Gestor <span className="text-emerald-400">PRO</span></h1>
          </div>
          <button className="p-2 bg-slate-800 rounded-full text-slate-400"><LogOut className="w-4 h-4" /></button>
        </header>
        
        <main className="flex-1 overflow-y-auto p-4 scrollbar-hide bg-slate-50">
           {renderContent()}
        </main>

        <nav className="bg-white border-t h-20 flex justify-around items-center px-4 rounded-t-[2rem] shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
            <button onClick={() => navigate('dashboard')} className={`flex flex-col items-center w-12 transition-all ${activeTab === 'dashboard' ? 'text-slate-900 scale-110' : 'text-slate-400'}`}>
              <LayoutDashboard className="w-6 h-6" />
              <span className="text-[10px] font-bold mt-1">Inicio</span>
            </button>
            
            <button onClick={() => navigate('inventory')} className={`flex flex-col items-center w-12 transition-all ${activeTab === 'inventory' ? 'text-slate-900 scale-110' : 'text-slate-400'}`}>
              <Package className="w-6 h-6" />
              <span className="text-[10px] font-bold mt-1">Estoque</span>
            </button>

            <button onClick={() => navigate('add')} className="relative -top-4 w-16 h-16 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center text-white shadow-xl border-4 border-white active:scale-90 transition-transform">
              <PlusCircle className="w-8 h-8" />
            </button>

            <button onClick={() => navigate('more')} className={`flex flex-col items-center w-12 transition-all ${activeTab === 'more' ? 'text-slate-900 scale-110' : 'text-slate-400'}`}>
              <Menu className="w-6 h-6" />
              <span className="text-[10px] font-bold mt-1">Mais</span>
            </button>
        </nav>
      </div>
    </div>
  );
};
export default App;
