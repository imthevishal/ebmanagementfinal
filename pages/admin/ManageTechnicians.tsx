
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MockDB } from '../../services/mockData';
import { Technician, TaskCategory, UserRole } from '../../types';
import { 
  Search, 
  Plus, 
  HardHat, 
  Trash2, 
  Edit2, 
  Phone, 
  ChevronRight, 
  RefreshCcw, 
  ArrowLeft,
  X,
  ShieldCheck,
  Briefcase
} from 'lucide-react';

const ManageTechnicians: React.FC = () => {
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTech, setEditingTech] = useState<Technician | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [specialization, setSpecialization] = useState<TaskCategory>(TaskCategory.LINE_MAINTENANCE);
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState<'AVAILABLE' | 'ON_FIELD' | 'OFF_DUTY'>('AVAILABLE');

  const loadData = useCallback(() => {
    setIsRefreshing(true);
    setTechnicians(MockDB.getTechnicians());
    setTimeout(() => setIsRefreshing(false), 400);
  }, []);

  useEffect(() => {
    loadData();
    window.addEventListener('voltflow_data_update', loadData);
    return () => window.removeEventListener('voltflow_data_update', loadData);
  }, [loadData]);

  const filteredTechs = useMemo(() => {
    return technicians.filter(t => 
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.specialization.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [technicians, searchTerm]);

  const handleOpenEnroll = () => {
    setEditingTech(null);
    setName('');
    setUsername('');
    setEmail('');
    setPassword('');
    setSpecialization(TaskCategory.LINE_MAINTENANCE);
    setPhone('');
    setStatus('AVAILABLE');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (tech: Technician) => {
    setEditingTech(tech);
    setName(tech.name);
    // Try to find corresponding user for email/username
    const user = MockDB.getUsers().find(u => u.id === tech.id);
    setUsername(user?.username || '');
    setEmail(user?.email || '');
    setPassword(user?.password || '');
    setSpecialization(tech.specialization);
    setPhone(tech.phone);
    setStatus(tech.status);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTech) {
      MockDB.updateTechnician(editingTech.id, { name, specialization, phone, status });
      MockDB.updateUser(editingTech.id, { name, username, email, password });
    } else {
      const newTech = MockDB.addTechnician({ name, specialization, phone, status });
      MockDB.addUser({
        id: newTech.id,
        name,
        username: username || email.split('@')[0],
        email,
        password,
        address: 'Field Office',
        meterNo: newTech.id,
        role: UserRole.TECHNICIAN,
        specialization,
        createdAt: new Date().toISOString()
      });
    }
    setIsModalOpen(false);
    loadData();
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Release ${name} from grid duties?`)) {
      MockDB.deleteTechnician(id);
      loadData();
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <Link to="/admin" className="inline-flex items-center space-x-2 text-indigo-600 font-black mb-6 hover:text-indigo-800 transition-colors uppercase tracking-widest text-[10px]">
        <ArrowLeft size={16} strokeWidth={3} />
        <span>Back to Admin Dashboard</span>
      </Link>

      <header className="flex flex-col md:flex-row md:items-center justify-between mb-10">
        <div className="flex items-center space-x-4">
          <div className="bg-indigo-600 p-3 rounded-2xl shadow-xl">
            <HardHat className="text-white" size={24} />
          </div>
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-3xl font-black text-gray-900 tracking-tight">Specialist Roster</h1>
              <button 
                onClick={loadData}
                disabled={isRefreshing}
                className={`p-2 rounded-xl text-gray-400 hover:text-indigo-600 ${isRefreshing ? 'animate-spin' : ''}`}
              >
                <RefreshCcw size={18} />
              </button>
            </div>
            <p className="text-gray-500 font-medium italic">Managing authorized grid maintenance technicians</p>
          </div>
        </div>
        <button 
          onClick={handleOpenEnroll}
          className="mt-4 md:mt-0 bg-indigo-600 text-white font-black py-4 px-8 rounded-2xl shadow-xl hover:bg-indigo-700 flex items-center space-x-2 transition-all hover:scale-105 active:scale-95 uppercase tracking-widest text-xs"
        >
          <Plus size={18} strokeWidth={3} />
          <span>Enroll Technician</span>
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="col-span-full bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 mb-2">
          <div className="relative">
             <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" size={20} />
             <input 
              type="text" 
              placeholder="Filter specialists by name or role..." 
              className="w-full pl-16 pr-6 py-5 bg-gray-50/50 border border-gray-100 rounded-3xl outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 transition-all font-bold"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
             />
          </div>
        </div>

        {filteredTechs.map(tech => (
          <div key={tech.id} className="bg-white p-8 rounded-[3rem] shadow-sm border border-gray-100 hover:shadow-xl transition-all group relative overflow-hidden flex flex-col">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/30 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform"></div>
            
            <div className="flex justify-between items-start mb-8 relative z-10">
              <div className="w-16 h-16 rounded-[2rem] bg-indigo-100 flex items-center justify-center text-indigo-600 font-black text-2xl italic border-4 border-white shadow-lg">
                {tech.name.charAt(0)}
              </div>
              <div className={`px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest border ${
                tech.status === 'AVAILABLE' ? 'bg-green-50 text-green-600 border-green-100' :
                tech.status === 'ON_FIELD' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                'bg-gray-50 text-gray-400 border-gray-100'
              }`}>
                {tech.status}
              </div>
            </div>

            <h3 className="text-xl font-black text-gray-900 mb-1 leading-none">{tech.name}</h3>
            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-6 italic">{tech.specialization}</p>

            <div className="space-y-4 mb-10 flex-1">
              <div className="flex items-center space-x-3 text-gray-500">
                <div className="p-2 bg-gray-50 rounded-lg"><Phone size={14} /></div>
                <span className="text-xs font-bold font-mono tracking-tighter">{tech.phone}</span>
              </div>
              <div className="flex items-center space-x-3 text-gray-500">
                <div className="p-2 bg-gray-50 rounded-lg"><Briefcase size={14} /></div>
                <span className="text-[10px] font-black uppercase tracking-widest">Employee Ref: {tech.id}</span>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button 
                onClick={() => handleOpenEdit(tech)}
                className="flex-1 py-3 bg-gray-50 text-indigo-600 font-black rounded-2xl hover:bg-indigo-500 hover:text-white transition-all text-[10px] uppercase tracking-widest"
              >
                Profile
              </button>
              <button 
                onClick={() => handleDelete(tech.id, tech.name)}
                className="p-3 text-red-300 hover:text-red-500 transition-colors"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div 
          className="fixed inset-0 bg-indigo-950/40 backdrop-blur-md z-[100] flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setIsModalOpen(false)}
        >
          <div 
            className="bg-white w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden p-10 animate-in fade-in zoom-in-95 cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-black text-gray-900 flex items-center space-x-3 italic uppercase tracking-tighter">
                <div className="p-2 bg-indigo-600 rounded-xl text-white shadow-lg">
                  <ShieldCheck size={24} />
                </div>
                <span>{editingTech ? 'Update Record' : 'Enroll Specialist'}</span>
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-gray-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                <X size={28} strokeWidth={3} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Technician Full Name <span className="text-red-500">*</span></label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Robert Wilson"
                    className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 transition-all font-bold"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Username <span className="text-red-500">*</span></label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. rwilson"
                    className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 transition-all font-bold"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Email <span className="text-red-500">*</span></label>
                  <input 
                    type="email" 
                    required
                    placeholder="robert@voltflow.com"
                    className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 transition-all font-bold"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Password <span className="text-red-500">*</span></label>
                  <input 
                    type="password" 
                    required
                    placeholder="••••••••"
                    className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 transition-all font-bold"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Grid Specialization <span className="text-red-500">*</span></label>
                <select 
                  required
                  className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 transition-all font-bold appearance-none cursor-pointer"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value as TaskCategory)}
                >
                  {Object.values(TaskCategory).map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Contact Phone <span className="text-red-500">*</span></label>
                  <input 
                    type="tel" 
                    required
                    placeholder="+91 00000-00000"
                    className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 transition-all font-bold font-mono"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Current Status <span className="text-red-500">*</span></label>
                  <select 
                    required
                    className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 transition-all font-bold appearance-none cursor-pointer"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                  >
                    <option value="AVAILABLE">Available</option>
                    <option value="ON_FIELD">On Field</option>
                    <option value="OFF_DUTY">Off Duty</option>
                  </select>
                </div>
              </div>
              
              <div className="flex space-x-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-5 bg-gray-50 text-gray-400 font-black rounded-2xl hover:bg-gray-100 transition-colors uppercase tracking-widest text-[10px]"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-[2] py-5 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-600/20 transition-all uppercase tracking-widest text-[10px]"
                >
                  {editingTech ? 'Commit Changes' : 'Authorize Roster Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageTechnicians;
