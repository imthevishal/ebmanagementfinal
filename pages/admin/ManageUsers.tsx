
import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MockDB } from '../../services/mockData';
import { User, UserRole } from '../../types';
import { 
  Search, 
  UserPlus, 
  Trash2, 
  Edit2, 
  Hash, 
  Mail, 
  MapPin, 
  Key,
  ShieldCheck,
  CheckCircle,
  X,
  AlertCircle,
  Circle,
  RefreshCcw,
  Save,
  ArrowLeft
} from 'lucide-react';

const ManageUsers: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [meterNo, setMeterNo] = useState('');

  const loadUsers = () => {
    setIsRefreshing(true);
    const allUsers = MockDB.getUsers();
    setUsers(allUsers.filter(u => u.role === UserRole.USER));
    setTimeout(() => setIsRefreshing(false), 500);
  };

  useEffect(() => {
    loadUsers();
    window.addEventListener('voltflow_data_update', loadUsers);
    return () => window.removeEventListener('voltflow_data_update', loadUsers);
  }, []);

  const generateMeter = () => {
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    setMeterNo(`MTR-${randomNum}`);
  };

  const handleOpenEnroll = () => {
    setEditingUser(null);
    setName('');
    setUsername('');
    setEmail('');
    setAddress('');
    setPassword('');
    generateMeter();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (user: User) => {
    setEditingUser(user);
    setName(user.name);
    setUsername(user.username);
    setEmail(user.email);
    setAddress(user.address);
    setPassword(user.password || '');
    setMeterNo(user.meterNo);
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setIsModalOpen(false);
    setEditingUser(null);
    setName('');
    setUsername('');
    setEmail('');
    setAddress('');
    setPassword('');
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (editingUser) {
      MockDB.updateUser(editingUser.id, { name, username, email, address, password, meterNo });
      setSuccessMsg(`Identity for ${name} has been updated.`);
    } else {
      const existingUsers = MockDB.getUsers();
      if (existingUsers.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        setError('A user with this email already exists.');
        return;
      }
      if (existingUsers.some(u => u.username?.toLowerCase() === username.toLowerCase())) {
        setError('This username is already taken.');
        return;
      }
      const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        name,
        username: username || email.split('@')[0],
        email,
        password,
        address,
        meterNo,
        role: UserRole.USER,
        createdAt: new Date().toISOString()
      };
      MockDB.addUser(newUser);
      setSuccessMsg(`${name} enrolled with historical data.`);
    }
    loadUsers();
    resetForm();
    setTimeout(() => setSuccessMsg(''), 5000);
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`CRITICAL: Disconnect ${name} from the power grid?`)) {
      MockDB.deleteUser(id);
      loadUsers();
      setSuccessMsg(`Customer ${name} purged from directory.`);
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter(u => 
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.meterNo.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [users, searchTerm]);

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <Link to="/admin" className="inline-flex items-center space-x-2 text-indigo-600 font-black mb-6 hover:text-indigo-800 transition-colors uppercase tracking-widest text-[10px]">
        <ArrowLeft size={16} strokeWidth={3} />
        <span>Back to Admin Dashboard</span>
      </Link>

      <header className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <div className="bg-indigo-600 p-3 rounded-2xl shadow-xl shadow-indigo-100">
             <ShieldCheck className="text-white" size={24} />
          </div>
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-3xl font-black text-gray-900 tracking-tight">Customer Directory</h1>
              <button 
                onClick={loadUsers} 
                className={`p-2 rounded-xl text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all ${isRefreshing ? 'animate-spin bg-indigo-50 text-indigo-600' : ''}`}
              >
                <RefreshCcw size={18} />
              </button>
            </div>
            <p className="text-gray-500 font-medium">Monitoring grid-connected consumers</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          {successMsg && (
            <div className="flex items-center space-x-2 bg-green-50 text-green-600 px-5 py-3 rounded-2xl border border-green-100 animate-in fade-in">
              <CheckCircle size={18} />
              <span className="text-xs font-black uppercase tracking-tight">{successMsg}</span>
            </div>
          )}
          <button 
            onClick={handleOpenEnroll}
            className="bg-indigo-600 text-white font-black py-4 px-8 rounded-2xl shadow-xl hover:bg-indigo-700 flex items-center space-x-2 transition-all hover:scale-105 active:scale-95 uppercase tracking-widest text-xs"
          >
            <UserPlus size={18} strokeWidth={3} />
            <span>Enroll Resident</span>
          </button>
        </div>
      </header>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-8 border-b border-gray-50 flex items-center bg-gray-50/20">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={20} />
            <input 
              type="text" 
              placeholder="Filter by name, email or meter serial..." 
              className="w-full pl-12 pr-6 py-4 bg-white border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 transition-all font-bold text-gray-900"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] border-b border-gray-100">
              <tr>
                <th className="px-8 py-5">Resident Identity</th>
                <th className="px-8 py-5">Grid Status</th>
                <th className="px-8 py-5">Meter Serial</th>
                <th className="px-8 py-5">Installation Address</th>
                <th className="px-8 py-5 text-center">Operational Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-indigo-50/20 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-black text-sm">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-black text-gray-900 text-sm leading-tight">{user.name}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">@{user.username} • {user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col">
                      <div className="flex items-center space-x-2 mb-1">
                        <Circle size={8} fill={user.isOnline ? '#22c55e' : '#94a3b8'} stroke="none" className={user.isOnline ? 'animate-pulse' : ''} />
                        <span className={`text-[10px] font-black uppercase tracking-widest ${user.isOnline ? 'text-green-600' : 'text-gray-400'}`}>
                          {user.isOnline ? 'Active Now' : 'Offline'}
                        </span>
                      </div>
                      <p className="text-[9px] font-black text-gray-300 uppercase">
                        {user.lastLogin ? `Seen: ${new Date(user.lastLogin).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'New Account'}
                      </p>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className="font-mono text-xs font-black text-indigo-900 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-100 tracking-tighter">
                      {user.meterNo}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-xs font-bold text-gray-500 max-w-xs truncate">{user.address}</p>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center justify-center space-x-3 opacity-0 group-hover:opacity-100 transition-all">
                      <button 
                        onClick={() => handleOpenEdit(user)}
                        className="p-3 bg-white border border-gray-100 text-indigo-600 rounded-2xl hover:shadow-xl hover:bg-indigo-600 hover:text-white transition-all shadow-sm active:scale-90"
                      >
                        <Edit2 size={16} strokeWidth={3} />
                      </button>
                      <button 
                        onClick={() => handleDelete(user.id, user.name)}
                        className="p-3 bg-white border border-gray-100 text-red-500 rounded-2xl hover:shadow-xl hover:bg-red-500 hover:text-white transition-all shadow-sm active:scale-90"
                      >
                        <Trash2 size={16} strokeWidth={3} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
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
            className="bg-white w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 cursor-default flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-10 overflow-y-auto">
              <div className="flex justify-between items-center mb-10">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-indigo-100 rounded-2xl text-indigo-600 shadow-inner">
                    {editingUser ? <Edit2 size={24} /> : <UserPlus size={24} />}
                  </div>
                  <div>
                    <h2 className="text-3xl font-black text-gray-900 tracking-tighter italic uppercase">
                      {editingUser ? 'Update Profile' : 'Enroll Resident'}
                    </h2>
                  </div>
                </div>
                <button onClick={resetForm} className="p-2 text-gray-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                  <X size={28} strokeWidth={3} />
                </button>
              </div>

              {error && (
                <div className="mb-8 p-5 bg-red-50 text-red-600 rounded-2xl text-xs font-black flex items-center space-x-3 border border-red-100 animate-in shake-in">
                  <AlertCircle size={20} strokeWidth={3} />
                  <span>{error}</span>
                </div>
              )}
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Resident Full Name <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      required
                      className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 transition-all font-bold text-gray-900"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Username <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      required
                      className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 transition-all font-bold text-gray-900"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Email <span className="text-red-500">*</span></label>
                    <input
                      type="email"
                      required
                      className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 transition-all font-bold text-gray-900"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="col-span-full">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Installation Address <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      required
                      className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 transition-all font-bold text-gray-900"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Meter ID</label>
                    <input
                      type="text"
                      readOnly
                      className="w-full px-6 py-4 rounded-2xl bg-indigo-50 border border-indigo-100 font-mono font-black text-indigo-900"
                      value={meterNo}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Password <span className="text-red-500">*</span></label>
                    <input
                      type="password"
                      required
                      className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 transition-all font-bold text-gray-900"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex space-x-4 pt-8">
                  <button type="button" onClick={resetForm} className="flex-1 py-5 px-4 bg-gray-50 text-gray-400 font-black rounded-2xl uppercase tracking-widest text-[10px]">Discard</button>
                  <button type="submit" className="flex-[2] py-5 px-4 bg-indigo-600 text-white font-black rounded-2xl shadow-2xl hover:bg-indigo-700 uppercase tracking-widest text-[10px] flex items-center justify-center space-x-3">
                    {editingUser ? <Save size={18} /> : <ShieldCheck size={18} />}
                    <span>{editingUser ? 'Commit Updates' : 'Authorize Enrollment'}</span>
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

export default ManageUsers;
