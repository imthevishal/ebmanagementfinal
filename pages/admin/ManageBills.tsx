
import React, { useState, useMemo, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { MockDB } from '../../services/mockData';
import { User, Bill, BillStatus } from '../../types';
import { Plus, Search, Filter, Receipt, Edit3, Trash2, ArrowLeft, X } from 'lucide-react';

const ManageBills: React.FC = () => {
  const location = useLocation();
  const [bills, setBills] = useState<Bill[]>(MockDB.getBills());
  const [users] = useState<User[]>(MockDB.getUsers().filter(u => u.role === 'USER'));
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBill, setEditingBill] = useState<Bill | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const statusParam = params.get('status');
    if (statusParam === 'pending') {
      setSearchTerm('unpaid');
    }
  }, [location.search]);

  const filteredBills = useMemo(() => {
    return bills.filter(b => {
      const u = users.find(usr => usr.id === b.userId);
      const searchLower = searchTerm.toLowerCase();
      return b.month.toLowerCase().includes(searchLower) || 
             u?.name.toLowerCase().includes(searchLower) ||
             b.id.toLowerCase().includes(searchLower) ||
             b.status.toLowerCase().includes(searchLower);
    });
  }, [bills, searchTerm, users]);

  const [selectedUserId, setSelectedUserId] = useState('');
  const [month, setMonth] = useState('December 2024');
  const [prevReading, setPrevReading] = useState(0);
  const [currReading, setCurrReading] = useState(0);
  const [dueDate, setDueDate] = useState('');

  const units = Math.max(0, currReading - prevReading);
  const amount = units * 7.5 + 150; 

  const handleSaveBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBill) {
      MockDB.updateBill(editingBill.id, {
        userId: selectedUserId,
        month,
        prevReading,
        currReading,
        units,
        amount,
        dueDate
      });
      setBills(MockDB.getBills());
    } else {
      const newBill = MockDB.addBill({
        userId: selectedUserId,
        month,
        prevReading,
        currReading,
        units,
        amount,
        status: BillStatus.UNPAID,
        dueDate
      });
      setBills([newBill, ...bills]);
    }
    resetForm();
  };

  const resetForm = () => {
    setIsModalOpen(false);
    setEditingBill(null);
    setSelectedUserId('');
    setMonth('December 2024');
    setPrevReading(0);
    setCurrReading(0);
    setDueDate('');
  };

  const openEdit = (bill: Bill) => {
    setEditingBill(bill);
    setSelectedUserId(bill.userId);
    setMonth(bill.month);
    setPrevReading(bill.prevReading);
    setCurrReading(bill.currReading);
    setDueDate(bill.dueDate);
    setIsModalOpen(true);
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <Link to="/admin" className="inline-flex items-center space-x-2 text-indigo-600 font-black mb-6 hover:text-indigo-800 transition-colors uppercase tracking-widest text-[10px]">
        <ArrowLeft size={16} strokeWidth={3} />
        <span>Back to Admin Dashboard</span>
      </Link>

      <header className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <div className="bg-indigo-600 p-3 rounded-2xl shadow-lg">
             <Receipt className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">Billing Center</h1>
            <p className="text-gray-500 font-medium">Issue and regulate utility invoices</p>
          </div>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="mt-4 md:mt-0 bg-indigo-600 text-white font-black py-4 px-8 rounded-2xl shadow-xl hover:bg-indigo-700 flex items-center space-x-2 transition-all hover:scale-105 active:scale-95"
        >
          <Plus size={22} strokeWidth={3} />
          <span>Issue New Bill</span>
        </button>
      </header>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={20} />
            <input 
              type="text" 
              placeholder="Search by ID, Customer name or Billing month..." 
              className="w-full pl-12 pr-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="flex items-center space-x-2 bg-gray-50 px-6 py-4 rounded-2xl text-gray-600 font-black border border-gray-100 hover:bg-gray-100 transition-all">
            <Filter size={18} />
            <span>Advanced Filters</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 text-gray-400 text-[10px] font-black uppercase tracking-widest">
              <tr>
                <th className="px-8 py-5">Bill Ref</th>
                <th className="px-8 py-5">Customer</th>
                <th className="px-8 py-5">Month</th>
                <th className="px-8 py-5">Units / readings</th>
                <th className="px-8 py-5">Amount</th>
                <th className="px-8 py-5">Status</th>
                <th className="px-8 py-5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredBills.map(bill => {
                const customer = users.find(u => u.id === bill.userId);
                return (
                  <tr key={bill.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-8 py-6">
                      <span className="font-mono text-sm font-bold text-gray-400">#{bill.id}</span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center font-black text-indigo-600 text-xs">
                          {customer?.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-gray-800 text-sm">{customer?.name}</p>
                          <p className="text-[10px] text-gray-400 font-black uppercase">{customer?.meterNo}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-sm font-bold text-gray-700">{bill.month}</span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center space-x-2">
                        <span className="font-black text-indigo-950">{bill.units} kWh</span>
                        <span className="text-[10px] text-gray-300 font-mono italic">({bill.prevReading} → {bill.currReading})</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="font-black text-gray-900 text-lg">₹{bill.amount}</span>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${
                        bill.status === BillStatus.PAID ? 'bg-green-50 text-green-700 border-green-100' : 'bg-amber-50 text-amber-700 border-amber-100'
                      }`}>
                        {bill.status}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center justify-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => openEdit(bill)}
                          className="p-2.5 bg-white border border-gray-100 text-indigo-600 rounded-xl hover:shadow-lg transition-all shadow-sm"
                        >
                          <Edit3 size={18} />
                        </button>
                        <button className="p-2.5 bg-white border border-gray-100 text-red-600 rounded-xl hover:shadow-lg transition-all shadow-sm">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div 
          className="fixed inset-0 bg-indigo-950/40 backdrop-blur-md z-[100] flex items-center justify-center p-4 cursor-pointer"
          onClick={resetForm}
        >
          <div 
            className="bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 cursor-default flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-10 overflow-y-auto">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-black text-gray-900 flex items-center space-x-3 italic uppercase tracking-tighter">
                <div className="p-2 bg-indigo-100 rounded-xl text-indigo-600">
                  <Receipt size={24} />
                </div>
                <span>{editingBill ? 'Modify Bill' : 'Generate Invoice'}</span>
              </h2>
              <button onClick={resetForm} className="p-2 text-gray-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                <X size={28} strokeWidth={3} />
              </button>
            </div>
            
            <form onSubmit={handleSaveBill} className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                    Customer Entity <span className="text-red-500">*</span>
                  </label>
                  <select 
                    required
                    className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-bold appearance-none cursor-pointer"
                    value={selectedUserId}
                    onChange={(e) => setSelectedUserId(e.target.value)}
                  >
                    <option value="">Select User...</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.meterNo})</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                    Cycle Month <span className="text-red-500">*</span>
                  </label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. December 2024"
                    className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-bold"
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                    Prev Meter Reading <span className="text-red-500">*</span>
                  </label>
                  <input 
                    type="number" 
                    required
                    className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-mono font-bold"
                    value={prevReading}
                    onChange={(e) => setPrevReading(parseInt(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                    Current Reading <span className="text-red-500">*</span>
                  </label>
                  <input 
                    type="number" 
                    required
                    className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-mono font-bold"
                    value={currReading}
                    onChange={(e) => setCurrReading(parseInt(e.target.value) || 0)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                  Settlement Due Date <span className="text-red-500">*</span>
                </label>
                <input 
                  type="date" 
                  required
                  className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-bold"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>

              <div className="p-8 bg-indigo-950 rounded-[2rem] flex justify-between items-center shadow-inner relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-900/50 to-transparent pointer-events-none"></div>
                <div className="relative z-10">
                  <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Consumption Data</p>
                  <p className="text-2xl font-black text-white">{units} <span className="text-sm font-medium opacity-60">kWh Net</span></p>
                </div>
                <div className="text-right relative z-10">
                  <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Estimated Charge</p>
                  <p className="text-4xl font-black text-yellow-400">₹{amount.toFixed(0)}</p>
                </div>
              </div>
              
              <div className="flex space-x-4 pt-4">
                <button 
                  type="button"
                  onClick={resetForm}
                  className="flex-1 py-4 px-4 bg-gray-50 text-gray-400 font-black rounded-2xl hover:bg-gray-100 transition-colors"
                >
                  Discard
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-4 px-4 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  {editingBill ? 'Save Changes' : 'Generate & Issue'}
                </button>
              </div>
            </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageBills;
