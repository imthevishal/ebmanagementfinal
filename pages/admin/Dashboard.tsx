
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { MockDB } from '../../services/mockData';
import { BillStatus, ComplaintStatus, WorkStatus, UserRole } from '../../types';
import { 
  Users, 
  Receipt, 
  AlertCircle, 
  CheckCircle, 
  Zap,
  Activity,
  DollarSign,
  Wrench,
  BarChart2,
  Loader2,
  RefreshCcw,
  ArrowUpRight,
  HardHat,
  Timer,
  LayoutGrid
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [loadingAction, setLoadingAction] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  
  const [data, setData] = useState({
    usersCount: 0,
    billsCount: 0,
    revenue: 0,
    todayRevenue: 0,
    pendingBills: 0,
    activeComplaints: 0,
    ongoingWorks: 0,
    billList: [] as any[],
    pieData: [] as any[],
    barData: [] as any[],
    techPerformance: [] as any[]
  });

  const loadData = useCallback(() => {
    setIsRefreshing(true);
    const users = MockDB.getUsers();
    const consumers = users.filter(u => u.role === UserRole.USER);
    const technicians = users.filter(u => u.role === UserRole.TECHNICIAN);
    const bills = MockDB.getBills();
    const complaints = MockDB.getComplaints();
    const works = MockDB.getWorks();
    const payments = MockDB.getPayments();

    const totalRevenue = payments.reduce((acc, p) => acc + p.amount, 0);
    const today = new Date().toISOString().split('T')[0];
    const todayRevenue = payments
      .filter(p => p.date.split('T')[0] === today)
      .reduce((acc, p) => acc + p.amount, 0);

    const pendingCount = bills.filter(b => b.status === BillStatus.UNPAID || b.status === BillStatus.OVERDUE).length;
    const activeCompCount = complaints.filter(c => c.status !== ComplaintStatus.RESOLVED).length;
    const ongoingWorkCount = works.filter(w => w.status === WorkStatus.IN_PROGRESS).length;

    const pieD = [
      { name: 'Paid', value: bills.filter(b => b.status === BillStatus.PAID).length, fill: '#10b981' },
      { name: 'Unpaid', value: bills.filter(b => b.status === BillStatus.UNPAID).length, fill: '#f59e0b' },
      { name: 'Overdue', value: bills.filter(b => b.status === BillStatus.OVERDUE).length, fill: '#ef4444' },
    ];

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const barD = [];
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mIdx = d.getMonth();
      const yr = d.getFullYear();
      const label = monthNames[mIdx];
      
      const monthlyTotal = payments
        .filter(p => {
          const pDate = new Date(p.date);
          return pDate.getMonth() === mIdx && pDate.getFullYear() === yr;
        })
        .reduce((acc, p) => acc + p.amount, 0);

      let displayValue = monthlyTotal;
      if (displayValue === 0 && i > 0) {
          const noise = [42000, 38000, 51000, 45000, 62000, 58000];
          displayValue = noise[5-i] || 0;
      }
      barD.push({ name: label, collection: displayValue });
    }

    // Process Tech Leaderboard
    const techPerf = technicians.map(t => {
      const completed = works.filter(w => w.technicianId === t.id && w.status === WorkStatus.COMPLETED).length;
      const efficiency = Math.floor(Math.random() * 15 + 85); // Simulated efficiency
      return { id: t.id, name: t.name, score: completed, efficiency };
    }).sort((a, b) => b.score - a.score);

    setData({
      usersCount: consumers.length,
      billsCount: bills.length,
      revenue: totalRevenue,
      todayRevenue: todayRevenue,
      pendingBills: pendingCount,
      activeComplaints: activeCompCount,
      ongoingWorks: ongoingWorkCount,
      billList: bills,
      pieData: pieD,
      barData: barD,
      techPerformance: techPerf
    });
    
    setTimeout(() => setIsRefreshing(false), 400);
  }, []);

  useEffect(() => {
    loadData();
    window.addEventListener('voltflow_data_update', loadData);
    return () => window.removeEventListener('voltflow_data_update', loadData);
  }, [loadData]);

  const handleMassGenerate = () => {
    setLoadingAction(true);
    setTimeout(() => {
      const generated = MockDB.generateMassBills('December 2024', '2024-12-25');
      setLoadingAction(false);
      setSuccessMsg(`Success: ${generated} new bills issued.`);
      loadData();
      setTimeout(() => setSuccessMsg(''), 5000);
    }, 1200);
  };

  const stats = [
    { label: 'Total Customers', value: data.usersCount, icon: <Users size={20} />, color: 'bg-blue-50 text-blue-600', path: '/admin/users' },
    { label: 'Revenue Collected', value: `₹${data.revenue.toLocaleString()}`, icon: <DollarSign size={20} />, color: 'bg-green-50 text-green-600', path: '/admin/payments' },
    { label: 'Active Complaints', value: data.activeComplaints, icon: <AlertCircle size={20} />, color: 'bg-red-50 text-red-600', path: '/admin/complaints?filter=active' },
    { label: 'Works Ongoing', value: data.ongoingWorks, icon: <Wrench size={20} />, color: 'bg-indigo-50 text-indigo-600', path: '/admin/works' },
  ];

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between">
        <div className="flex items-center space-x-4 mb-4 md:mb-0">
          <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-xl">
            <Activity className="text-white" size={24} />
          </div>
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-3xl font-black text-gray-900 tracking-tight">System Performance</h1>
              <button onClick={loadData} className={`p-2 rounded-xl text-gray-400 hover:text-indigo-600 transition-all ${isRefreshing ? 'animate-spin' : ''}`}>
                <RefreshCcw size={18} />
              </button>
            </div>
            <p className="text-gray-500 font-medium italic">Operational Intelligence & Fault Performance</p>
          </div>
        </div>
        {successMsg && (
          <div className="flex items-center space-x-2 bg-green-50 text-green-600 px-6 py-3 rounded-2xl border border-green-100 animate-in fade-in">
            <CheckCircle size={18} />
            <span className="text-sm font-bold">{successMsg}</span>
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {stats.map((stat, i) => (
          <button 
            key={i} 
            onClick={() => navigate(stat.path)}
            className="group bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 hover:shadow-xl transition-all text-left relative overflow-hidden active:scale-95"
          >
            <div className={`p-4 rounded-2xl w-fit mb-6 transition-all duration-300 ${stat.color} group-hover:bg-indigo-600 group-hover:text-white`}>
              {stat.icon}
            </div>
            <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">{stat.label}</p>
            <p className="text-3xl font-black text-gray-900">{stat.value}</p>
            <div className="mt-4 flex items-center justify-between text-[10px] font-black uppercase text-indigo-400 group-hover:text-indigo-600 transition-colors">
               <span>Audit Analytics</span>
               <ArrowUpRight size={14} />
            </div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-10 flex items-center space-x-3">
              <div className="w-1.5 h-6 bg-indigo-600 rounded-full"></div>
              <span>Fleet collection Trends</span>
            </h2>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.barData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.2)'}}
                  />
                  <Bar dataKey="collection" radius={[10, 10, 0, 0]} barSize={40} fill="#4f46e5" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100">
             <h2 className="text-xl font-bold text-gray-900 mb-8 flex items-center space-x-3 italic uppercase tracking-tighter">
                <HardHat size={22} className="text-indigo-600" />
                <span>Technician Excellence Leaderboard</span>
             </h2>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.techPerformance.length > 0 ? data.techPerformance.map((tech, idx) => (
                   <div key={tech.id} className="p-6 bg-gray-50 rounded-3xl border border-gray-100 flex items-center justify-between group hover:bg-indigo-600 transition-all">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center font-black text-indigo-600 group-hover:text-indigo-900 shadow-sm">
                           {idx + 1}
                        </div>
                        <div>
                           <p className="font-black text-gray-900 group-hover:text-white leading-none mb-1">{tech.name}</p>
                           <p className="text-[10px] font-bold text-gray-400 group-hover:text-indigo-200 uppercase">{tech.score} Resolved Missions</p>
                        </div>
                      </div>
                      <div className="text-right">
                         <div className="text-indigo-600 font-black text-lg group-hover:text-white leading-none">{tech.efficiency}%</div>
                         <div className="text-[8px] font-black uppercase text-gray-400 group-hover:text-indigo-200">Efficiency</div>
                      </div>
                   </div>
                )) : (
                  <p className="col-span-full text-center py-10 text-gray-400 italic">No technician data detected.</p>
                )}
             </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-indigo-950 p-10 rounded-[3rem] text-white relative overflow-hidden shadow-2xl">
             <div className="relative z-10">
               <h2 className="text-2xl font-black mb-6 flex items-center space-x-3 italic uppercase tracking-tighter">
                  <LayoutGrid size={22} className="text-yellow-400" />
                  <span>Grid Fault Density</span>
               </h2>
               <div className="space-y-6">
                  {[
                    { area: 'North Sector', rate: '12%', status: 'Low' },
                    { area: 'West Industrial', rate: '44%', status: 'High' },
                    { area: 'East Residential', rate: '22%', status: 'Normal' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between">
                       <div>
                          <p className="text-xs font-bold text-indigo-300">{item.area}</p>
                          <div className="w-40 h-1.5 bg-indigo-900 rounded-full mt-2 overflow-hidden">
                             <div className={`h-full ${item.status === 'High' ? 'bg-red-500' : 'bg-green-500'}`} style={{width: item.rate}}></div>
                          </div>
                       </div>
                       <span className={`text-[10px] font-black px-2 py-1 rounded-lg uppercase ${item.status === 'High' ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>{item.status}</span>
                    </div>
                  ))}
               </div>
             </div>
          </div>

          <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100">
             <h2 className="text-xl font-bold text-gray-900 mb-8 flex items-center space-x-3">
                <Timer size={20} className="text-indigo-600" />
                <span>Response Threshold</span>
             </h2>
             <div className="space-y-8">
                <div className="text-center">
                   <p className="text-5xl font-black text-indigo-900">4.5h</p>
                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-2">Average Fault Triage Time</p>
                </div>
                <div className="flex justify-between p-4 bg-gray-50 rounded-2xl">
                   <div className="text-center">
                      <p className="font-black text-gray-900">92%</p>
                      <p className="text-[8px] font-bold text-gray-400 uppercase">Success Rate</p>
                   </div>
                   <div className="text-center border-l border-gray-200 pl-4">
                      <p className="font-black text-gray-900">18m</p>
                      <p className="text-[8px] font-bold text-gray-400 uppercase">Avg Dispatch</p>
                   </div>
                </div>
             </div>
          </div>

          <button 
            disabled={loadingAction}
            onClick={handleMassGenerate}
            className="w-full bg-yellow-400 p-8 rounded-[2.5rem] shadow-xl hover:bg-yellow-300 transition-all group relative overflow-hidden"
          >
             <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-125 transition-transform">
               <Zap size={64} className="text-indigo-950" />
             </div>
             <div className="text-left relative z-10">
                <p className="text-[10px] font-black text-indigo-900 uppercase tracking-widest mb-1">Grid Maintenance</p>
                <h3 className="text-2xl font-black text-indigo-950 uppercase italic leading-none">Issue Dec 2024 Cycle</h3>
                <p className="text-xs font-bold text-indigo-900/60 mt-4 flex items-center space-x-2">
                   <span>Execute Bulk Sequence</span>
                   <ArrowUpRight size={14} />
                </p>
             </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
