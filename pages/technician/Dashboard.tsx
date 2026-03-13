
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { User, Work, WorkStatus, TaskCategory, WorkPriority } from '../../types';
import { MockDB } from '../../services/mockData';
import { 
  Zap, 
  Clock, 
  CheckCircle, 
  Wrench, 
  AlertCircle, 
  HardHat, 
  ShieldCheck, 
  ChevronRight, 
  ArrowDown,
  BarChart3,
  Timer,
  Trophy,
  Activity,
  RefreshCcw,
  X
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, Tooltip, Cell, YAxis, CartesianGrid } from 'recharts';

interface TechnicianDashboardProps {
  user: User;
}

const TechnicianDashboard: React.FC<TechnicianDashboardProps> = ({ user }) => {
  const [works, setWorks] = useState<Work[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedWorkForBlueprint, setSelectedWorkForBlueprint] = useState<Work | null>(null);
  const [showImpactModal, setShowImpactModal] = useState(false);
  const [showGraphModal, setShowGraphModal] = useState(false);
  const [showPerformanceModal, setShowPerformanceModal] = useState(false);
  const missionsRef = useRef<HTMLDivElement>(null);

  const loadData = useCallback(() => {
    setIsRefreshing(true);
    const allWorks = MockDB.getWorks();
    const myWorks = allWorks.filter(w => w.technicianId === user.id);
    setWorks(myWorks);
    setTimeout(() => setIsRefreshing(false), 500);
  }, [user.id]);

  useEffect(() => {
    loadData();
    window.addEventListener('voltflow_data_update', loadData);
    return () => window.removeEventListener('voltflow_data_update', loadData);
  }, [loadData]);

  const scrollToMissions = () => {
    missionsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const updateWorkStatus = (id: string, status: WorkStatus) => {
    MockDB.updateWork(id, status);
    loadData();
  };

  const pendingWorks = useMemo(() => 
    works.filter(w => w.status !== WorkStatus.COMPLETED)
    .sort((a, b) => b.priority === WorkPriority.HIGH ? 1 : -1),
  [works]);

  const completedWorks = useMemo(() => 
    works.filter(w => w.status === WorkStatus.COMPLETED)
    .sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime()),
  [works]);

  // Dynamic Chart Data based on last 7 days of completed works
  const chartData = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const results = days.map(d => ({ day: d, count: 0 }));
    
    // Filter works completed in the last 7 days for accuracy
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    completedWorks.forEach(w => {
      const date = new Date(w.createdDate);
      if (date >= sevenDaysAgo) {
        const dayIdx = date.getDay();
        results[dayIdx].count += 1;
      }
    });

    // Reorder so current day is last in sequence
    const today = new Date().getDay();
    const ordered = [];
    for (let i = 1; i <= 7; i++) {
      ordered.push(results[(today + i) % 7]);
    }
    return ordered;
  }, [completedWorks]);

  const performanceStats = [
    { label: 'Avg Resolution', value: '3.8h', icon: <Timer size={20} />, color: 'text-blue-600' },
    { label: 'Completed Jobs', value: completedWorks.length, icon: <CheckCircle size={20} />, color: 'text-green-600' },
    { label: 'Safety Index', value: '100%', icon: <ShieldCheck size={20} />, color: 'text-indigo-600' },
    { label: 'Field Standing', value: '#1', icon: <Trophy size={20} />, color: 'text-amber-600' },
  ];

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic uppercase">Engineer Command</h1>
          <p className="text-gray-500 font-medium italic">
            Technician: <span className="font-bold text-indigo-600 underline decoration-indigo-200 underline-offset-4">{user.name}</span> 
            <span className="mx-2 opacity-20">|</span> 
            ID: <span className="font-mono text-xs font-bold bg-gray-100 px-2 py-0.5 rounded uppercase">{user.meterNo}</span>
          </p>
        </div>
        <div className="mt-4 md:mt-0 px-5 py-2.5 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-center space-x-3 shadow-sm">
          <div className={`w-2.5 h-2.5 rounded-full animate-pulse ${isRefreshing ? 'bg-amber-500' : 'bg-green-500'}`}></div>
          <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">
            {isRefreshing ? 'Synchronizing Pipeline...' : 'Real-time Grid Feed'}
          </span>
        </div>
      </header>

      {/* Primary KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        <button 
          onClick={scrollToMissions}
          className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 text-left hover:shadow-2xl hover:border-indigo-200 transition-all group active:scale-95 flex flex-col justify-between min-h-[240px]"
        >
          <div className="flex justify-between items-start mb-6">
            <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">Assigned Queue</p>
            <div className="bg-indigo-50 p-2 rounded-xl text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <ArrowDown size={18} className="group-hover:translate-y-0.5 transition-transform" />
            </div>
          </div>
          <div>
            <p className="text-6xl font-black text-gray-900 tracking-tighter">{pendingWorks.length}</p>
            <p className="text-[10px] font-bold text-indigo-400 mt-2 uppercase tracking-widest">Active Missions Waiting</p>
          </div>
        </button>
        
        <button 
          onClick={() => setShowGraphModal(true)}
          className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 relative overflow-hidden group min-h-[240px] text-left hover:shadow-2xl hover:border-indigo-200 transition-all active:scale-95"
        >
          <div className="absolute -right-4 -bottom-4 opacity-5 text-indigo-600 group-hover:scale-110 transition-transform">
             <BarChart3 size={120} />
          </div>
          <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-6">Weekly Output Rate</p>
          <div className="h-32 w-full mb-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f8fafc" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                <Tooltip 
                  cursor={{fill: 'transparent'}}
                  content={({active, payload}) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-gray-900 text-white px-3 py-1 rounded-lg text-[10px] font-black uppercase shadow-xl">
                          {payload[0].value} Missions
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={20}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 6 ? '#4f46e5' : '#e0e7ff'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-indigo-600">
            <span>Production Graph</span>
            <Activity size={14} />
          </div>
        </button>
        
        <button 
          onClick={() => setShowImpactModal(true)}
          className="bg-indigo-950 p-8 rounded-[2.5rem] shadow-2xl text-white relative overflow-hidden group min-h-[240px] sm:col-span-2 lg:col-span-1 text-left hover:shadow-indigo-500/20 hover:scale-[1.02] transition-all active:scale-95"
        >
          <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-900 rounded-full -mr-24 -mt-24 group-hover:scale-125 transition-transform duration-1000"></div>
          <div className="relative z-10 flex flex-col h-full justify-between">
            <div className="flex justify-between items-start mb-6">
              <p className="text-indigo-400 text-[10px] font-black uppercase tracking-widest">Lifetime Impact</p>
              <div className="bg-white/10 p-2 rounded-xl text-yellow-400">
                <ShieldCheck size={18} />
              </div>
            </div>
            <div>
              <p className="text-6xl font-black text-white tracking-tighter">{completedWorks.length}</p>
              <div className="flex items-center space-x-2 mt-1">
                <div className="flex -space-x-1">
                  {[1,2,3].map(i => <div key={i} className="w-4 h-4 rounded-full border border-indigo-900 bg-indigo-500"></div>)}
                </div>
                <p className="text-[9px] font-bold text-indigo-300 uppercase tracking-tighter">+99% Reliability Score</p>
              </div>
              <p className="text-[10px] font-bold text-indigo-400 mt-3 uppercase tracking-widest">Missions Successfully Resolved</p>
            </div>
          </div>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-10" ref={missionsRef}>
          {/* Mission List */}
          <div>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black text-gray-900 flex items-center space-x-4 italic uppercase tracking-tighter">
                <div className="w-2 h-8 bg-indigo-600 rounded-full"></div>
                <span>Current Assignment Pipeline</span>
              </h2>
              <button 
                onClick={loadData} 
                className="group flex items-center space-x-2 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-indigo-600 transition-colors"
              >
                <RefreshCcw size={14} className={isRefreshing ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'} />
                <span>Force Sync</span>
              </button>
            </div>

            <div className="space-y-6">
              {pendingWorks.length > 0 ? pendingWorks.map((work) => (
                <div key={work.id} className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100 hover:shadow-2xl hover:border-indigo-100 transition-all group animate-in slide-in-from-bottom-6">
                  <div className="flex justify-between items-start mb-8">
                    <div className="flex items-center space-x-5">
                      <div className="p-4 bg-indigo-50 text-indigo-600 rounded-3xl group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-sm">
                        {work.category === TaskCategory.LINE_MAINTENANCE ? <Zap size={24} /> : <Wrench size={24} />}
                      </div>
                      <div>
                        <div className="flex items-center space-x-3 mb-2">
                          <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${
                            work.priority === WorkPriority.HIGH ? 'bg-red-50 text-red-600 border-red-100' : 'bg-indigo-50 text-indigo-600 border-indigo-100'
                          }`}>
                            {work.priority} Priority
                          </span>
                          <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest">{work.category}</span>
                        </div>
                        <h3 className="text-2xl font-black text-gray-900 tracking-tight leading-none group-hover:text-indigo-600 transition-colors">{work.title}</h3>
                      </div>
                    </div>
                    <div className={`px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest border shadow-sm ${
                      work.status === WorkStatus.IN_PROGRESS ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-slate-50 text-slate-400 border-slate-100'
                    }`}>
                      {work.status.replace('_', ' ')}
                    </div>
                  </div>
                  
                  <div className="bg-gray-50/50 p-6 rounded-3xl mb-8 border border-gray-50">
                    <p className="text-gray-600 text-sm leading-relaxed font-medium">{work.description}</p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4 pt-8 border-t border-gray-50">
                    {work.status === WorkStatus.NOT_STARTED ? (
                      <button 
                        onClick={() => updateWorkStatus(work.id, WorkStatus.IN_PROGRESS)}
                        className="w-full bg-indigo-600 text-white font-black py-5 px-10 rounded-2xl hover:bg-indigo-700 transition-all uppercase tracking-widest text-[11px] flex items-center justify-center space-x-3 shadow-xl shadow-indigo-200"
                      >
                        <Activity size={18} />
                        <span>Initiate Operation</span>
                      </button>
                    ) : (
                      <button 
                        onClick={() => updateWorkStatus(work.id, WorkStatus.COMPLETED)}
                        className="w-full bg-green-600 text-white font-black py-5 px-10 rounded-2xl hover:bg-green-700 transition-all uppercase tracking-widest text-[11px] flex items-center justify-center space-x-3 shadow-xl shadow-green-100"
                      >
                        <CheckCircle size={18} />
                        <span>Seal Mission Success</span>
                      </button>
                    )}
                    <button 
                      onClick={() => setSelectedWorkForBlueprint(work)}
                      className="w-full bg-white border border-gray-100 text-gray-400 font-black py-5 px-10 rounded-2xl hover:bg-gray-50 transition-all uppercase tracking-widest text-[11px] shadow-sm"
                    >
                      Access Blueprint
                    </button>
                  </div>
                </div>
              )) : (
                <div className="bg-white p-24 rounded-[4rem] border border-dashed border-gray-100 text-center shadow-inner">
                  <div className="bg-gray-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8">
                    <ShieldCheck size={48} className="text-gray-200" strokeWidth={1} />
                  </div>
                  <p className="text-3xl font-black text-gray-900 tracking-tighter uppercase italic mb-2">Grid Optimized</p>
                  <p className="text-gray-400 font-bold tracking-tight uppercase text-xs">Awaiting fresh command from dispatch HQ.</p>
                </div>
              )}
            </div>
          </div>

          {/* Performance Dashboard Section */}
          <button 
            onClick={() => setShowPerformanceModal(true)}
            className="w-full text-left bg-gray-900 p-12 rounded-[4rem] text-white overflow-hidden relative shadow-2xl shadow-indigo-900/40 hover:shadow-indigo-500/20 transition-all group"
          >
            <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-600/20 rounded-full -mr-40 -mt-40 blur-[100px] group-hover:scale-110 transition-transform"></div>
            <div className="relative z-10">
              <h2 className="text-2xl font-black mb-10 flex items-center justify-between italic uppercase tracking-tighter">
                <div className="flex items-center space-x-4">
                  <BarChart3 size={28} className="text-indigo-400" />
                  <span>Field Performance Analytics</span>
                </div>
                <div className="bg-white/10 p-2 rounded-xl text-white/40 group-hover:text-white transition-colors">
                  <ChevronRight size={20} />
                </div>
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {performanceStats.map((stat, i) => (
                  <div key={i} className="bg-white/5 p-8 rounded-[2.5rem] border border-white/10 hover:bg-white/10 transition-all group/card">
                    <div className={`p-4 rounded-2xl bg-white/5 w-fit mb-6 group-hover/card:scale-110 transition-transform ${stat.color}`}>
                      {stat.icon}
                    </div>
                    <p className="text-white/40 text-[10px] font-black uppercase tracking-widest mb-1">{stat.label}</p>
                    <p className="text-3xl font-black text-white">{stat.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </button>
        </div>

        <div className="space-y-10">
          <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100">
             <div className="flex items-center justify-between mb-10">
               <h3 className="text-xl font-black text-gray-900 flex items-center space-x-3 uppercase italic tracking-tighter">
                 <Clock size={20} className="text-indigo-600" />
                 <span>Historical Log</span>
               </h3>
               <span className="text-[10px] font-black text-gray-300 uppercase">Recent</span>
             </div>
             <div className="space-y-4">
               {completedWorks.length > 0 ? completedWorks.slice(0, 8).map(work => (
                 <div key={work.id} className="flex items-center justify-between p-5 hover:bg-indigo-50/50 rounded-3xl transition-all border border-transparent hover:border-indigo-50 group">
                   <div className="flex items-center space-x-4">
                     <div className="p-3 bg-green-50 text-green-600 rounded-2xl group-hover:bg-green-600 group-hover:text-white transition-colors">
                       <CheckCircle size={16} />
                     </div>
                     <div>
                        <p className="text-[13px] font-black text-gray-800 leading-tight mb-0.5">{work.title}</p>
                        <p className="text-[9px] text-gray-400 uppercase font-black tracking-widest">{work.category}</p>
                     </div>
                   </div>
                   <ChevronRight size={14} className="text-gray-300 group-hover:text-indigo-600 transition-colors" />
                 </div>
               )) : (
                 <div className="text-center py-20 px-6">
                   <p className="text-xs text-gray-400 font-bold italic">No finalized missions on record for this deployment cycle.</p>
                 </div>
               )}
             </div>
          </div>

          <div className="bg-indigo-950 p-10 rounded-[3rem] text-white relative overflow-hidden group shadow-2xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-900 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform"></div>
            <h3 className="font-black text-lg mb-8 relative z-10 flex items-center space-x-3 italic uppercase tracking-tighter">
              <ShieldCheck size={22} className="text-yellow-400" />
              <span>Safety Directives</span>
            </h3>
            <div className="space-y-6 relative z-10">
              <div className="p-5 bg-white/5 rounded-3xl border border-white/10 hover:bg-white/10 transition-all">
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Protocol Zero</p>
                <p className="text-xs font-medium leading-relaxed">Full PPE required: Helmet, Rubber Insulated Gloves, and Goggles. No exceptions.</p>
              </div>
              <div className="p-5 bg-white/5 rounded-3xl border border-white/10 hover:bg-white/10 transition-all">
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Protocol Delta</p>
                <p className="text-xs font-medium leading-relaxed">Ensure physical lockout-tagout (LOTO) is verified by Control Center before line entry.</p>
              </div>
            </div>
            <div className="mt-8 pt-8 border-t border-white/5 text-center relative z-10">
              <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest italic animate-pulse">Stay Alert • Stay Safe</p>
            </div>
          </div>
        </div>
      </div>
      {/* Blueprint Modal */}
      {selectedWorkForBlueprint && (
        <div 
          className="fixed inset-0 bg-indigo-950/60 backdrop-blur-xl z-[100] flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setSelectedWorkForBlueprint(null)}
        >
          <div 
            className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 cursor-default flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-10 overflow-y-auto">
              <div className="flex justify-between items-start mb-10">
                <div>
                  <div className="flex items-center space-x-3 mb-2">
                    <span className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest">Technical Blueprint</span>
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Ref: {selectedWorkForBlueprint.id}</span>
                  </div>
                  <h2 className="text-4xl font-black text-gray-900 tracking-tighter italic uppercase">{selectedWorkForBlueprint.title}</h2>
                </div>
                <button onClick={() => setSelectedWorkForBlueprint(null)} className="p-3 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-2xl transition-all">
                  <X size={28} strokeWidth={3} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
                <div className="md:col-span-2 bg-slate-900 rounded-[2.5rem] p-8 relative overflow-hidden min-h-[400px] flex items-center justify-center border-8 border-slate-800">
                  <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#4f46e5 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
                  <div className="relative z-10 text-center">
                    <Zap size={80} className="text-indigo-500 mx-auto mb-6 animate-pulse" />
                    <p className="text-indigo-400 font-mono text-xs uppercase tracking-widest mb-2">Grid Schematic Rendering...</p>
                    <div className="w-64 h-1 bg-white/10 rounded-full mx-auto overflow-hidden">
                      <div className="h-full bg-indigo-500 w-2/3 animate-[shimmer_2s_infinite]"></div>
                    </div>
                  </div>
                  {/* Mock Schematic Elements */}
                  <div className="absolute top-10 left-10 w-20 h-20 border border-indigo-500/30 rounded-full"></div>
                  <div className="absolute bottom-10 right-10 w-32 h-32 border border-indigo-500/20 rounded-lg rotate-12"></div>
                  <div className="absolute top-1/2 left-20 w-40 h-px bg-indigo-500/40"></div>
                </div>

                <div className="space-y-6">
                  <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100">
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-3">Deployment Zone</p>
                    <p className="text-sm font-bold text-gray-900">Sector 7-G / Substation Alpha</p>
                  </div>
                  <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100">
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-3">Required Payload</p>
                    <ul className="text-xs font-bold text-gray-600 space-y-2">
                      <li className="flex items-center space-x-2">
                        <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></div>
                        <span>Insulated Toolkit (Class 3)</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></div>
                        <span>Digital Multimeter</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></div>
                        <span>LOTO Safety Kit</span>
                      </li>
                    </ul>
                  </div>
                  <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100">
                    <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-3 flex items-center space-x-2">
                      <AlertCircle size={14} />
                      <span>Hazard Warning</span>
                    </p>
                    <p className="text-xs font-bold text-amber-900 leading-relaxed">High voltage area. Ensure grounding is verified before contact.</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button 
                  onClick={() => setSelectedWorkForBlueprint(null)}
                  className="px-10 py-5 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-200 transition-all uppercase tracking-widest text-[11px]"
                >
                  Close Schematic
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Lifetime Impact Modal */}
      {showImpactModal && (
        <div 
          className="fixed inset-0 bg-indigo-950/60 backdrop-blur-xl z-[100] flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setShowImpactModal(false)}
        >
          <div 
            className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 cursor-default flex flex-col max-h-[80vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-10 flex flex-col h-full">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-black text-gray-900 italic uppercase tracking-tighter flex items-center space-x-3">
                  <ShieldCheck size={28} className="text-indigo-600" />
                  <span>Missions Resolved</span>
                </h2>
                <button onClick={() => setShowImpactModal(false)} className="p-2 text-gray-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                  <X size={24} strokeWidth={3} />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                {completedWorks.length > 0 ? completedWorks.map((work) => (
                  <div key={work.id} className="p-6 bg-gray-50 rounded-3xl border border-gray-100 hover:border-indigo-200 transition-all group">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">{work.category}</p>
                        <h4 className="text-lg font-black text-gray-900 group-hover:text-indigo-600 transition-colors">{work.title}</h4>
                        <p className="text-xs text-gray-500 mt-2 font-medium">{work.description}</p>
                      </div>
                      <div className="bg-green-100 text-green-600 p-2 rounded-xl">
                        <CheckCircle size={16} />
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      <span>Completed: {new Date(work.createdDate).toLocaleDateString()}</span>
                      <span>ID: {work.id}</span>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-20">
                    <p className="text-gray-400 font-bold italic">No completed missions found in historical records.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Weekly Output Modal */}
      {showGraphModal && (
        <div 
          className="fixed inset-0 bg-indigo-950/60 backdrop-blur-xl z-[100] flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setShowGraphModal(false)}
        >
          <div 
            className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 cursor-default flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-10">
              <div className="flex justify-between items-center mb-10">
                <h2 className="text-3xl font-black text-gray-900 italic uppercase tracking-tighter flex items-center space-x-3">
                  <BarChart3 size={28} className="text-indigo-600" />
                  <span>Detailed Output Analytics</span>
                </h2>
                <button onClick={() => setShowGraphModal(false)} className="p-2 text-gray-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                  <X size={24} strokeWidth={3} />
                </button>
              </div>

              <div className="h-[400px] w-full mb-8">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="day" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: '#64748b', fontSize: 12, fontWeight: 700}} 
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: '#64748b', fontSize: 12, fontWeight: 700}}
                    />
                    <Tooltip 
                      cursor={{fill: '#f8fafc'}}
                      content={({active, payload, label}) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-gray-900 text-white p-4 rounded-2xl shadow-2xl border border-white/10">
                              <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">{label}</p>
                              <p className="text-2xl font-black">{payload[0].value} Missions</p>
                              <p className="text-[9px] font-bold text-gray-400 mt-2 uppercase tracking-tighter">Grid Efficiency: 100%</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="count" radius={[8, 8, 0, 0]} barSize={40}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index === 6 ? '#4f46e5' : '#e2e8f0'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-3 gap-6">
                <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Peak Day</p>
                  <p className="text-xl font-black text-gray-900">{[...chartData].sort((a,b) => b.count - a.count)[0].day}</p>
                </div>
                <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Weekly</p>
                  <p className="text-xl font-black text-gray-900">{chartData.reduce((acc, curr) => acc + curr.count, 0)}</p>
                </div>
                <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Avg / Day</p>
                  <p className="text-xl font-black text-gray-900">{(chartData.reduce((acc, curr) => acc + curr.count, 0) / 7).toFixed(1)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Field Performance Analytics Modal */}
      {showPerformanceModal && (
        <div 
          className="fixed inset-0 bg-indigo-950/60 backdrop-blur-xl z-[100] flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setShowPerformanceModal(false)}
        >
          <div 
            className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 cursor-default flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-10 overflow-y-auto">
              <div className="flex justify-between items-center mb-10">
                <h2 className="text-3xl font-black text-gray-900 italic uppercase tracking-tighter flex items-center space-x-3">
                  <BarChart3 size={28} className="text-indigo-600" />
                  <span>Performance Intelligence</span>
                </h2>
                <button onClick={() => setShowPerformanceModal(false)} className="p-2 text-gray-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                  <X size={24} strokeWidth={3} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="bg-blue-50 p-8 rounded-[2.5rem] border border-blue-100">
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg">
                        <Timer size={24} />
                      </div>
                      <h3 className="text-xl font-black text-blue-900 uppercase tracking-tighter italic">Avg Resolution</h3>
                    </div>
                    <p className="text-sm text-blue-800 leading-relaxed font-medium">
                      Your current average resolution time of <span className="font-black">3.8 hours</span> is 15% faster than the regional benchmark. This metric tracks the time from mission initiation to final seal.
                    </p>
                  </div>

                  <div className="bg-green-50 p-8 rounded-[2.5rem] border border-green-100">
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="p-3 bg-green-600 text-white rounded-2xl shadow-lg">
                        <CheckCircle size={24} />
                      </div>
                      <h3 className="text-xl font-black text-green-900 uppercase tracking-tighter italic">Completed Jobs</h3>
                    </div>
                    <p className="text-sm text-green-800 leading-relaxed font-medium">
                      With <span className="font-black">{completedWorks.length} missions</span> successfully resolved, you have maintained a 100% success rate. This contributes directly to grid stability in your assigned sectors.
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-indigo-50 p-8 rounded-[2.5rem] border border-indigo-100">
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg">
                        <ShieldCheck size={24} />
                      </div>
                      <h3 className="text-xl font-black text-indigo-900 uppercase tracking-tighter italic">Safety Index</h3>
                    </div>
                    <p className="text-sm text-indigo-800 leading-relaxed font-medium">
                      Your <span className="font-black">100% Safety Index</span> reflects zero protocol violations. This is the most critical KPI, ensuring all field operations adhere to Protocol Zero and LOTO standards.
                    </p>
                  </div>

                  <div className="bg-amber-50 p-8 rounded-[2.5rem] border border-amber-100">
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="p-3 bg-amber-600 text-white rounded-2xl shadow-lg">
                        <Trophy size={24} />
                      </div>
                      <h3 className="text-xl font-black text-amber-900 uppercase tracking-tighter italic">Field Standing</h3>
                    </div>
                    <p className="text-sm text-amber-800 leading-relaxed font-medium">
                      You are currently ranked <span className="font-black">#1 in the region</span>. This standing is calculated based on resolution speed, safety compliance, and the complexity of resolved grid faults.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-10 p-8 bg-gray-900 rounded-[2.5rem] text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/20 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                <div className="relative z-10">
                  <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Analytic Summary</p>
                  <p className="text-sm font-medium text-white/80 leading-relaxed">
                    Your performance metrics indicate an elite-level operational capacity. Continued adherence to safety protocols while maintaining current resolution speeds will qualify you for Senior Grid Specialist certification in the next cycle.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TechnicianDashboard;
