
import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Bill, Work, BillStatus, WorkStatus } from '../../types';
import { MockDB } from '../../services/mockData';
import { 
  Zap, 
  Clock, 
  TrendingUp, 
  AlertCircle,
  CheckCircle2,
  ArrowUpRight,
  Tv,
  Wind,
  Waves,
  Refrigerator,
  Lightbulb,
  Info
} from 'lucide-react';
import { ResponsiveContainer, Tooltip, AreaChart, Area, XAxis, YAxis, CartesianGrid, PieChart, Pie, Cell } from 'recharts';

interface UserDashboardProps {
  user: User;
}

const UserDashboard: React.FC<UserDashboardProps> = ({ user }) => {
  const navigate = useNavigate();
  const [data, setData] = useState({
    bills: MockDB.getUserBills(user.id),
    works: MockDB.getWorks()
  });

  const loadData = () => {
    setData({
      bills: MockDB.getUserBills(user.id),
      works: MockDB.getWorks()
    });
  };

  useEffect(() => {
    loadData();
    window.addEventListener('voltflow_data_update', loadData);
    return () => window.removeEventListener('voltflow_data_update', loadData);
  }, [user.id]);

  const sortedBills = useMemo(() => {
    return [...data.bills].sort((a, b) => {
      const dateA = new Date(a.dueDate).getTime();
      const dateB = new Date(b.dueDate).getTime();
      return dateB - dateA;
    });
  }, [data.bills]);

  const currentBill = sortedBills.find(b => b.status === BillStatus.UNPAID) || sortedBills[0];
  const lastPaidBill = sortedBills.find(b => b.status === BillStatus.PAID);
  
  const chartData = useMemo(() => {
    // Mapping of months for chronological sorting
    const monthMap: Record<string, number> = {
      'January': 1, 'February': 2, 'March': 3, 'April': 4, 'May': 5, 'June': 6,
      'July': 7, 'August': 8, 'September': 9, 'October': 10, 'November': 11, 'December': 12
    };

    return [...data.bills]
      .sort((a, b) => {
        const [monthA, yearA] = a.month.split(' ');
        const [monthB, yearB] = b.month.split(' ');
        const valA = parseInt(yearA) * 100 + monthMap[monthA];
        const valB = parseInt(yearB) * 100 + monthMap[monthB];
        return valA - valB;
      })
      .map(b => ({
        month: b.month.split(' ')[0],
        units: b.units,
        amount: b.amount
      }));
  }, [data.bills]);

  const userStats = [
    { label: 'Current Month Bill', value: `₹${currentBill?.amount || 0}`, icon: <Zap size={24} />, color: 'bg-indigo-50 text-indigo-600', status: currentBill?.status === BillStatus.UNPAID ? 'Pending' : 'Settled' },
    { label: 'Units Consumed', value: `${currentBill?.units || 0} kWh`, icon: <TrendingUp size={24} />, color: 'bg-blue-50 text-blue-600', status: 'Live Meter' },
    { label: 'Last Payment', value: lastPaidBill ? 'SUCCESS' : 'N/A', icon: <CheckCircle2 size={24} />, color: 'bg-green-50 text-green-600', status: lastPaidBill ? lastPaidBill.month : 'None' },
    { label: 'Settlement Due', value: currentBill?.dueDate || 'N/A', icon: <Clock size={24} />, color: 'bg-red-50 text-red-600', status: 'Deadline' },
  ];

  const applianceIcons: Record<string, React.ReactNode> = {
    'Air Conditioner': <Wind size={18} />,
    'Television': <Tv size={18} />,
    'Washing Machine': <Waves size={18} />,
    'Refrigerator': <Refrigerator size={18} />,
    'Others': <Lightbulb size={18} />
  };

  const suggestions = useMemo(() => {
    if (!currentBill?.applianceUsage) return [
      { 
        title: 'General Saving', 
        text: 'Switch to LED bulbs and unplug unused electronics to save up to 10% on your next bill.',
        icon: <Lightbulb className="text-amber-500" />
      }
    ];
    
    const ac = currentBill.applianceUsage.find(a => a.name === 'Air Conditioner');
    const wm = currentBill.applianceUsage.find(a => a.name === 'Washing Machine');
    const tv = currentBill.applianceUsage.find(a => a.name === 'Television');
    
    const list = [];
    if (ac && ac.percentage >= 30) {
      list.push({ 
        title: 'AC Optimization', 
        text: `AC consumes ${ac.percentage}% of your energy. Set it to 24°C to save up to 15% on your bill.`,
        icon: <Wind className="text-blue-500" />
      });
    }
    if (wm && wm.percentage >= 10) {
      list.push({ 
        title: 'Laundry Efficiency', 
        text: `Washing machine usage is at ${wm.percentage}%. Use full loads and cold water settings to reduce units.`,
        icon: <Waves className="text-indigo-500" />
      });
    }
    if (tv && tv.percentage >= 15) {
      list.push({ 
        title: 'Standby Power', 
        text: `TV and standby devices are using ${tv.percentage}%. Unplug devices when not in use for long periods.`,
        icon: <Tv className="text-purple-500" />
      });
    }

    if (list.length === 0) {
      list.push({ 
        title: 'Great Job!', 
        text: 'Your energy distribution is well-balanced. Keep maintaining your efficient habits.',
        icon: <CheckCircle2 className="text-green-500" />
      });
    }

    return list;
  }, [currentBill]);

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between">
        <div>
            <h1 className="text-4xl font-black text-indigo-900 tracking-tighter italic uppercase">Welcome, {user.name}</h1>
            <p className="text-gray-500 font-medium">Consumer ID: <span className="font-mono text-indigo-600 font-bold">{user.meterNo}</span> • Grid Status: Online</p>
        </div>
        <div className="mt-4 md:mt-0 px-4 py-2 bg-green-50 border border-green-100 rounded-2xl flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-[10px] font-black text-green-600 uppercase tracking-widest">Active Connection</span>
        </div>
      </header>

      {/* Interactive Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {userStats.map((stat, i) => {
          const isCurrentBill = stat.label === 'Current Month Bill';
          const isUnpaid = isCurrentBill && currentBill?.status === BillStatus.UNPAID;
          
          return (
            <div 
              key={i}
              className="group bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 transition-all hover:shadow-xl hover:border-indigo-200 text-left relative overflow-hidden"
            >
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-2xl transition-all duration-300 ${stat.color} group-hover:bg-indigo-600 group-hover:text-white`}>
                  {stat.icon}
                </div>
                <div className="flex flex-col items-end">
                    <button onClick={() => navigate('/bills')} className="p-1 hover:bg-gray-100 rounded-full transition-colors">
                      <ArrowUpRight size={16} className="text-gray-400 group-hover:text-indigo-400 transition-colors" />
                    </button>
                    <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-lg border mt-2 ${stat.status === 'Pending' ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-indigo-50 text-indigo-600 border-indigo-100'}`}>
                      {stat.status}
                    </span>
                </div>
              </div>
              <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] mb-1">{stat.label}</p>
              <div className="flex items-end justify-between">
                <p className="text-2xl font-black text-gray-900">{stat.value}</p>
                {isUnpaid && (
                  <button 
                    onClick={() => navigate(`/pay/${currentBill.id}`)}
                    className="px-4 py-2 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 active:scale-95"
                  >
                    Pay Now
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-8 flex items-center space-x-3">
            <div className="w-1.5 h-6 bg-indigo-600 rounded-full"></div>
            <span>Consumption History (kWh)</span>
          </h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorUnits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}} />
                <Tooltip 
                  contentStyle={{borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.1)'}}
                  itemStyle={{ fontWeight: 'black', color: '#4f46e5' }}
                />
                <Area type="monotone" dataKey="units" stroke="#4f46e5" strokeWidth={4} fillOpacity={1} fill="url(#colorUnits)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-8 flex items-center space-x-3">
            <TrendingUp size={20} className="text-indigo-600" />
            <span>Appliance Usage</span>
          </h2>
          <div className="space-y-6">
            {currentBill?.applianceUsage ? currentBill.applianceUsage.map((app, i) => (
              <div key={i} className="group">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-gray-50 rounded-xl text-gray-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                      {applianceIcons[app.name] || <Lightbulb size={18} />}
                    </div>
                    <span className="text-sm font-bold text-gray-700">{app.name}</span>
                  </div>
                  <span className="text-xs font-black text-indigo-600">{app.percentage}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-600 rounded-full transition-all duration-1000"
                    style={{ width: `${app.percentage}%` }}
                  ></div>
                </div>
                <p className="text-[10px] text-gray-400 mt-1 font-medium">{app.units} kWh consumed</p>
              </div>
            )) : (
              <div className="text-center py-10">
                <p className="text-gray-400 text-sm italic">Usage data unavailable</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-indigo-900 p-10 rounded-[3rem] shadow-xl text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
          <h2 className="text-xl font-bold mb-8 flex items-center space-x-3 relative z-10">
            <Info size={20} className="text-indigo-300" />
            <span>Smart Energy Suggestions</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
            {suggestions.map((s, i) => (
              <div key={i} className="bg-white/10 backdrop-blur-md p-6 rounded-[2rem] border border-white/10 hover:bg-white/20 transition-all">
                <div className="bg-white p-3 rounded-2xl w-fit mb-4 shadow-lg">
                  {s.icon}
                </div>
                <h3 className="font-black text-sm mb-2 italic uppercase tracking-tighter">{s.title}</h3>
                <p className="text-xs text-indigo-100 leading-relaxed font-medium">{s.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-8 flex items-center space-x-3">
            <AlertCircle size={20} className="text-amber-500" />
            <span>Grid Bulletins</span>
          </h2>
          <div className="space-y-4">
            {data.works.length > 0 ? data.works.map(work => (
              <div key={work.id} className="p-6 border border-gray-50 rounded-[2rem] bg-gray-50/50 hover:bg-white hover:shadow-lg transition-all">
                <div className="flex items-start space-x-4">
                  <div className={`mt-1 p-3 rounded-2xl ${
                    work.status === WorkStatus.IN_PROGRESS ? 'bg-amber-50 text-amber-600' : 'bg-indigo-50 text-indigo-600'
                  }`}>
                    <AlertCircle size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm leading-tight mb-1">{work.title}</h3>
                    <p className="text-xs text-gray-500 mb-3 leading-relaxed line-clamp-2">{work.description}</p>
                    <div className="inline-block px-3 py-1 bg-white border border-gray-100 rounded-xl text-[9px] font-black text-gray-500 uppercase tracking-widest">
                      {work.status.replace('_', ' ')}
                    </div>
                  </div>
                </div>
              </div>
            )) : (
              <div className="text-center py-20">
                <div className="text-indigo-100 mb-6">
                  <CheckCircle2 size={64} className="mx-auto" strokeWidth={1} />
                </div>
                <p className="text-gray-400 font-black uppercase tracking-widest text-[10px]">Optimal Network Flow</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
