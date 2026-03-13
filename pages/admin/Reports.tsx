
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { MockDB } from '../../services/mockData';
import { 
  BarChart3, 
  TrendingUp, 
  Calendar, 
  Download, 
  Printer, 
  CheckCircle, 
  X, 
  Clock, 
  Mail,
  ShieldCheck,
  RefreshCcw,
  ArrowLeft
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';

const Reports: React.FC = () => {
  const [selectedRange, setSelectedRange] = useState('This Month');
  const [isExporting, setIsExporting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSchedulerOpen, setIsSchedulerOpen] = useState(false);
  const [schedulerSuccess, setSchedulerSuccess] = useState(false);
  const [dataVersion, setDataVersion] = useState(0);

  const refreshData = useCallback(() => {
    setIsRefreshing(true);
    setTimeout(() => {
        setDataVersion(v => v + 1);
        setIsRefreshing(false);
    }, 500);
  }, []);

  useEffect(() => {
    window.addEventListener('voltflow_data_update', refreshData);
    window.addEventListener('storage', refreshData);
    return () => {
      window.removeEventListener('voltflow_data_update', refreshData);
      window.removeEventListener('storage', refreshData);
    };
  }, [refreshData]);

  const { bills, payments } = useMemo(() => ({
    bills: MockDB.getBills(),
    payments: MockDB.getPayments()
  }), [dataVersion]);

  const isWithinRange = (dateStr: string, range: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const startOfToday = new Date(now.setHours(0, 0, 0, 0));
    
    switch (range) {
      case 'Today':
        return date >= startOfToday;
      case 'This Week':
        const startOfWeek = new Date();
        startOfWeek.setDate(startOfWeek.getDate() - 7);
        return date >= startOfWeek;
      case 'This Month':
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        return date >= startOfMonth;
      case 'Last Quarter':
        const startOfQuarter = new Date();
        startOfQuarter.setMonth(startOfQuarter.getMonth() - 3);
        return date >= startOfQuarter;
      default:
        return true;
    }
  };

  const filteredDataSummary = useMemo(() => {
    const inRangeBills = bills.filter(b => isWithinRange(b.dueDate, selectedRange));
    const inRangePayments = payments.filter(p => isWithinRange(p.date, selectedRange));

    const totalBilling = inRangeBills.reduce((acc, b) => acc + b.amount, 0);
    const totalCollection = inRangePayments.reduce((acc, p) => acc + p.amount, 0);
    const outstanding = inRangeBills.filter(b => b.status !== 'PAID').reduce((acc, b) => acc + b.amount, 0);

    return { totalBilling, totalCollection, outstanding, count: inRangeBills.length };
  }, [selectedRange, bills, payments]);

  const efficiency = filteredDataSummary.totalBilling > 0 
    ? Math.round((filteredDataSummary.totalCollection / filteredDataSummary.totalBilling) * 100) 
    : 100;

  const chartData = useMemo(() => {
    const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    
    return months.map((m, idx) => {
        const mIdx = idx + 6; // Mapping Jul-Dec
        const mBill = bills.filter(b => {
          const d = new Date(b.dueDate);
          return d.getMonth() === mIdx && d.getFullYear() === currentYear;
        }).reduce((acc, b) => acc + b.amount, 0);

        const mColl = payments.filter(p => {
          const d = new Date(p.date);
          return d.getMonth() === mIdx && d.getFullYear() === currentYear;
        }).reduce((acc, p) => acc + p.amount, 0);

        return { 
          name: m, 
          billing: mBill || (idx < 5 ? 40000 + (idx * 5000) : 0), 
          collection: mColl || (idx < 5 ? 35000 + (idx * 4000) : 0) 
        };
    });
  }, [bills, payments]);

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto print:p-0">
      <Link to="/admin" className="inline-flex items-center space-x-2 text-indigo-600 font-black mb-6 hover:text-indigo-800 transition-colors uppercase tracking-widest text-[10px] print:hidden">
        <ArrowLeft size={16} strokeWidth={3} />
        <span>Back to Admin Dashboard</span>
      </Link>

      <header className="flex flex-col md:flex-row md:items-center justify-between mb-10 print:hidden">
        <div className="flex items-center space-x-4">
          <div className="bg-indigo-900 p-3 rounded-2xl shadow-lg">
            <BarChart3 className="text-white" size={24} />
          </div>
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-3xl font-black text-gray-900 tracking-tight">Intelligence Reports</h1>
              <button onClick={refreshData} disabled={isRefreshing} className={`p-2 rounded-xl text-gray-400 hover:text-indigo-600 ${isRefreshing ? 'animate-spin' : ''}`}>
                <RefreshCcw size={18} />
              </button>
            </div>
            <p className="text-gray-500 font-medium">Real-time auditing of grid financials</p>
          </div>
        </div>
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          <select value={selectedRange} onChange={(e) => setSelectedRange(e.target.value)} className="px-4 py-3 bg-white border border-gray-100 rounded-xl font-bold text-gray-600 outline-none shadow-sm cursor-pointer">
            <option>Today</option>
            <option>This Week</option>
            <option>This Month</option>
            <option>Last Quarter</option>
          </select>
          <button onClick={() => window.print()} className="p-3 bg-white border border-gray-100 rounded-xl text-gray-600 hover:bg-gray-50 shadow-sm"><Printer size={20} /></button>
          <button onClick={() => { setIsExporting(true); setTimeout(() => setIsExporting(false), 1000); }} className="flex items-center space-x-2 bg-indigo-600 text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:bg-indigo-700 transition-all">
            {isExporting ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <Download size={20} />}
            <span>Full Audit</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
        <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
           <p className="text-gray-400 font-black text-[10px] uppercase tracking-widest mb-2">Total Billing</p>
           <p className="text-3xl font-black text-gray-900">₹{filteredDataSummary.totalBilling.toLocaleString()}</p>
        </div>
        <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
           <p className="text-gray-400 font-black text-[10px] uppercase tracking-widest mb-2">Total Collected</p>
           <p className="text-3xl font-black text-green-600">₹{filteredDataSummary.totalCollection.toLocaleString()}</p>
        </div>
        <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
           <p className="text-gray-400 font-black text-[10px] uppercase tracking-widest mb-2">Outstanding</p>
           <p className="text-3xl font-black text-amber-600">₹{filteredDataSummary.outstanding.toLocaleString()}</p>
        </div>
        <div className="bg-indigo-600 p-8 rounded-[2rem] shadow-lg text-white">
           <p className="text-indigo-200 font-black text-[10px] uppercase tracking-widest mb-2">Collection Efficiency</p>
           <p className="text-3xl font-black">{efficiency}%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
           <h3 className="text-lg font-bold text-gray-800 mb-8">Supply vs Settlement (H2 2024)</h3>
           <div className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={chartData}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                 <XAxis dataKey="name" axisLine={false} tickLine={false} />
                 <YAxis axisLine={false} tickLine={false} />
                 <Tooltip />
                 <Area type="monotone" dataKey="billing" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.1} strokeWidth={3} />
                 <Area type="monotone" dataKey="collection" stroke="#10b981" fill="#10b981" fillOpacity={0.1} strokeWidth={3} />
               </AreaChart>
             </ResponsiveContainer>
           </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
           <h3 className="text-lg font-bold text-gray-800 mb-8">Performance Strength</h3>
           <div className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={chartData}>
                 <XAxis dataKey="name" axisLine={false} tickLine={false} />
                 <Tooltip cursor={{fill: 'transparent'}} />
                 <Bar dataKey="collection" radius={[6, 6, 0, 0]} barSize={40}>
                   {chartData.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={entry.collection > 40000 ? '#10b981' : '#f59e0b'} />
                   ))}
                 </Bar>
               </BarChart>
             </ResponsiveContainer>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
