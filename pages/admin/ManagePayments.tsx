
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { MockDB } from '../../services/mockData';
import { DollarSign, Search, Filter, Download, CreditCard, Wallet, Smartphone, X, Calendar, CheckCircle, RefreshCcw, ArrowLeft } from 'lucide-react';

const ManagePayments: React.FC = () => {
  const [payments, setPayments] = useState(MockDB.getPayments());
  const [users] = useState(MockDB.getUsers());
  const [bills] = useState(MockDB.getBills());
  
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filterMode, setFilterMode] = useState('All');
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadPayments = useCallback(() => {
    setIsRefreshing(true);
    setTimeout(() => {
        setPayments(MockDB.getPayments());
        setIsRefreshing(false);
    }, 400);
  }, []);

  useEffect(() => {
    loadPayments();
    window.addEventListener('voltflow_data_update', loadPayments);
    return () => window.removeEventListener('voltflow_data_update', loadPayments);
  }, [loadPayments]);

  const filteredPayments = useMemo(() => {
    return payments.filter(p => {
      const user = users.find(u => u.id === p.userId);
      const bill = bills.find(b => b.id === p.billId);
      const matchesSearch = user?.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.id.toLowerCase().includes(searchTerm.toLowerCase()) || user?.meterNo.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesMode = filterMode === 'All' || p.mode === filterMode;
      const pDate = new Date(p.date);
      const matchesStart = !dateStart || pDate >= new Date(dateStart);
      const matchesEnd = !dateEnd || pDate <= new Date(dateEnd);
      return matchesSearch && matchesMode && matchesStart && matchesEnd;
    });
  }, [payments, users, bills, searchTerm, filterMode, dateStart, dateEnd]);

  const handleExportCSV = () => {
    setIsExporting(true);
    setTimeout(() => {
      const headers = ['Transaction ID', 'Customer Name', 'Meter No', 'Bill Month', 'Payment Mode', 'Amount (INR)', 'Date', 'Time'];
      const rows = filteredPayments.map(p => {
        const user = users.find(u => u.id === p.userId);
        const bill = bills.find(b => b.id === p.billId);
        const dateObj = new Date(p.date);
        return [p.id, user?.name || 'Unknown', user?.meterNo || 'N/A', bill?.month || 'N/A', p.mode, p.amount, dateObj.toLocaleDateString(), dateObj.toLocaleTimeString()].map(val => `"${val}"`).join(',');
      });
      const csvContent = [headers.join(','), ...rows].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `VoltFlow_Ledger_Export_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setIsExporting(false);
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    }, 800);
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <Link to="/admin" className="inline-flex items-center space-x-2 text-indigo-600 font-black mb-6 hover:text-indigo-800 transition-colors uppercase tracking-widest text-[10px]">
        <ArrowLeft size={16} strokeWidth={3} />
        <span>Back to Admin Dashboard</span>
      </Link>

      <header className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <div className="bg-green-600 p-3 rounded-2xl shadow-lg shadow-green-500/20">
            <DollarSign className="text-white" size={24} />
          </div>
          <div>
            <div className="flex items-center space-x-2">
                <h1 className="text-3xl font-black text-gray-900 tracking-tight">Transaction Ledger</h1>
                <button onClick={loadPayments} disabled={isRefreshing} className={`p-2 rounded-xl text-gray-400 hover:text-green-600 hover:bg-green-50 transition-all ${isRefreshing ? 'animate-spin text-green-600' : ''}`}>
                    <RefreshCcw size={18} />
                </button>
            </div>
            <p className="text-gray-500 font-medium">Real-time payment monitoring</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          {exportSuccess && (
            <div className="flex items-center space-x-2 bg-green-50 text-green-600 px-4 py-2 rounded-xl border border-green-100 animate-in fade-in slide-in-from-right-4">
              <CheckCircle size={18} />
              <span className="text-xs font-bold">Export Ready</span>
            </div>
          )}
          <button onClick={handleExportCSV} disabled={isExporting || filteredPayments.length === 0} className="bg-white border border-gray-100 text-gray-600 font-bold py-3 px-6 rounded-2xl shadow-sm hover:bg-gray-50 flex items-center space-x-2 transition-all active:scale-95 disabled:opacity-50">
            {isExporting ? <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div> : <Download size={20} />}
            <span>Export CSV</span>
          </button>
        </div>
      </header>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden mb-8">
        <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={20} />
            <input type="text" placeholder="Search transactions..." className="w-full pl-12 pr-6 py-4 bg-gray-50/50 border border-gray-100 rounded-[1.25rem] outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium text-gray-900" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <button onClick={() => setShowFilters(!showFilters)} className={`flex items-center space-x-2 px-6 py-4 rounded-[1.25rem] font-bold border transition-all ${showFilters ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-gray-50 text-gray-600 border-gray-100 hover:bg-gray-100'}`}>
            <Filter size={18} />
            <span>Filter</span>
          </button>
        </div>

        {showFilters && (
          <div className="p-8 bg-gray-50/50 border-b border-gray-100 animate-in slide-in-from-top-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase mb-3">Payment Method</label>
                <div className="flex flex-wrap gap-2">
                  {['All', 'Credit Card', 'UPI Payment', 'Initial Seeding'].map(m => (
                    <button key={m} onClick={() => setFilterMode(m)} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${filterMode === m ? 'bg-white text-indigo-600 shadow-sm border border-indigo-100' : 'text-gray-400 hover:text-gray-600'}`}>{m}</button>
                  ))}
                </div>
              </div>
              <div className="col-span-2">
                <label className="block text-[10px] font-black text-gray-400 uppercase mb-3">Date Range</label>
                <div className="flex items-center space-x-4">
                  <input type="date" className="flex-1 px-4 py-3 bg-white border border-gray-100 rounded-xl text-xs font-bold" value={dateStart} onChange={(e) => setDateStart(e.target.value)} />
                  <span className="text-gray-300">to</span>
                  <input type="date" className="flex-1 px-4 py-3 bg-white border border-gray-100 rounded-xl text-xs font-bold" value={dateEnd} onChange={(e) => setDateEnd(e.target.value)} />
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 text-gray-400 text-[10px] font-black uppercase tracking-widest">
              <tr>
                <th className="px-8 py-5">ID</th>
                <th className="px-8 py-5">Customer</th>
                <th className="px-8 py-5">Bill</th>
                <th className="px-8 py-5 text-right">Amount</th>
                <th className="px-8 py-5">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredPayments.map(p => {
                const user = users.find(u => u.id === p.userId);
                const bill = bills.find(b => b.id === p.billId);
                return (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-8 py-6 font-mono text-sm text-indigo-600">#{p.id}</td>
                    <td className="px-8 py-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center font-black text-indigo-600 text-xs">{user?.name.charAt(0)}</div>
                        <p className="font-bold text-gray-800 text-sm">{user?.name}</p>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-xs text-gray-500 font-bold">{bill?.month}</td>
                    <td className="px-8 py-6 text-right font-black text-green-600 text-lg">₹{p.amount}</td>
                    <td className="px-8 py-6 text-xs text-gray-400">{new Date(p.date).toLocaleDateString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManagePayments;
