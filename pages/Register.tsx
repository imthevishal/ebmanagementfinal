
import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { User, UserRole, TaskCategory } from '../types';
import { MockDB } from '../services/mockData';
import { triggerEmail } from '../components/EmailSimulator';
import { Zap, CheckCircle, Mail, Hash, ArrowRight, ShieldCheck, User as UserIcon, ArrowLeft, AlertCircle, HardHat, Briefcase } from 'lucide-react';

const Register: React.FC = () => {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [meterNo, setMeterNo] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.USER);
  const [specialization, setSpecialization] = useState<TaskCategory>(TaskCategory.LINE_MAINTENANCE);
  const [isLocked, setIsLocked] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const roleParam = params.get('role');
    if (roleParam === 'USER') {
      setRole(UserRole.USER);
      setIsLocked(true);
    } else if (roleParam === 'ADMIN') {
      setRole(UserRole.ADMIN);
      setIsLocked(true);
    } else if (roleParam === 'TECHNICIAN') {
      setRole(UserRole.TECHNICIAN);
      setIsLocked(true);
    }
  }, [location.search]);

  useEffect(() => {
    generateMeter();
  }, [role]);

  const generateMeter = () => {
    let prefix = 'MTR';
    if (role === UserRole.ADMIN) prefix = 'ADM';
    if (role === UserRole.TECHNICIAN) prefix = 'TECH';
    
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    setMeterNo(`${prefix}-${randomNum}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const users = MockDB.getUsers();
    
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      setError(`Identity Conflict: The email "${email}" is already registered on the grid network.`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (users.find(u => u.username?.toLowerCase() === username.toLowerCase())) {
      setError(`Identity Conflict: The username "${username}" is already taken.`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const newUser: User = {
      id: role === UserRole.TECHNICIAN ? meterNo : Math.random().toString(36).substr(2, 9),
      name,
      username: username || email.split('@')[0],
      email,
      password,
      address,
      meterNo,
      role,
      specialization: role === UserRole.TECHNICIAN ? specialization : undefined,
      createdAt: new Date().toISOString()
    };
    
    MockDB.addUser(newUser);

    // If technician, also add to technician registry for dispatch system
    if (role === UserRole.TECHNICIAN) {
      MockDB.addTechnician({
        name,
        specialization,
        phone: '+91 00000-00000', // Default placeholder
        status: 'AVAILABLE'
      });
    }

    triggerEmail({
      subject: `Welcome to VoltFlow - ${role} Account Confirmed`,
      to: email,
      body: (
        <div className="space-y-4">
          <p className="font-bold text-gray-800">Hello {name},</p>
          <p>Welcome to the VoltFlow Energy Ecosystem. Your {role.toLowerCase()} registration is complete.</p>
          <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl">
            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Your Unique {role} ID</p>
            <p className="text-xl font-black text-indigo-900 font-mono tracking-tighter">{meterNo}</p>
          </div>
          {role === UserRole.TECHNICIAN && (
             <p className="text-sm text-gray-600">Assigned Specialization: <strong>{specialization}</strong></p>
          )}
          <p className="text-sm text-gray-600">Please use this ID for all internal grid operations.</p>
          <div className="pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-400">VoltFlow Infrastructure Team</p>
          </div>
        </div>
      )
    });

    setShowSuccess(true);
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-indigo-50 px-4">
        <div className="max-w-md w-full bg-white p-10 rounded-[3rem] shadow-2xl border border-indigo-100 text-center animate-in zoom-in duration-300">
          <div className="inline-flex items-center justify-center p-6 bg-green-50 text-green-600 rounded-[2rem] mb-8">
            <CheckCircle size={64} strokeWidth={1.5} />
          </div>
          
          <h2 className="text-4xl font-black text-gray-900 mb-4 tracking-tighter italic uppercase">Identity Verified</h2>
          <p className="text-gray-500 mb-8 font-medium">Your {role.toLowerCase()} account has been initialized. Access credentials sent to <span className="text-indigo-600 font-bold underline">System Inbox</span>.</p>
          
          <div className="bg-gray-50 p-8 rounded-[2rem] mb-8 space-y-4 text-left border border-gray-100 shadow-inner">
            <div className="flex items-center space-x-4">
              <div className="bg-white p-3 rounded-2xl text-indigo-600 shadow-sm border border-indigo-50">
                <Hash size={24} />
              </div>
              <div>
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Network Access ID</p>
                <p className="font-mono font-black text-indigo-900 text-2xl">{meterNo}</p>
              </div>
            </div>
          </div>

          <button
            onClick={() => navigate(`/login?role=${role}`)}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-5 rounded-[1.5rem] shadow-xl shadow-indigo-600/20 transition-all flex items-center justify-center space-x-2 group active:scale-95"
          >
            <span>Proceed to Login</span>
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-indigo-50 px-4 py-12 relative overflow-hidden">
      <Link to="/" className="fixed top-8 left-8 z-50 inline-flex items-center space-x-2 text-indigo-600/60 hover:text-indigo-600 transition-all text-xs font-black uppercase tracking-[0.2em] bg-white/60 backdrop-blur-md px-4 py-2 rounded-full border border-indigo-100 hover:border-indigo-300">
          <ArrowLeft size={16} />
          <span>Return to Site</span>
      </Link>

      <div className="max-w-2xl w-full relative z-10">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-3 bg-indigo-600 rounded-2xl shadow-lg mb-4">
            <Zap size={32} className="text-yellow-400 fill-current" />
          </div>
          <h1 className="text-3xl font-extrabold text-indigo-900 tracking-tight italic uppercase">VoltFlow Enrollment</h1>
          <p className="text-indigo-600 mt-2 font-black text-xs uppercase tracking-widest opacity-60">Initialize grid credentials</p>
        </div>

        <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-indigo-100">
          {error && (
            <div className="mb-8 p-6 bg-red-50 text-red-600 rounded-2xl text-xs font-bold flex items-start space-x-3 border border-red-100 animate-in shake-in">
              <AlertCircle size={24} className="mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-black uppercase tracking-tighter mb-1">Registration Blocked</p>
                <p className="leading-relaxed opacity-80">{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLocked && (
              <div className="grid grid-cols-1 gap-6 mb-6">
                 <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 text-center">Identity Classification</label>
                    <div className="flex bg-gray-50 p-1.5 rounded-2xl space-x-2">
                      <button 
                        type="button" 
                        onClick={() => { setRole(UserRole.USER); setError(''); }}
                        className={`flex-1 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center space-x-2 transition-all ${role === UserRole.USER ? 'bg-white text-indigo-600 shadow-sm border border-indigo-100' : 'text-gray-400 hover:text-gray-600'}`}
                      >
                        <UserIcon size={14} />
                        <span>Consumer</span>
                      </button>
                      <button 
                        type="button" 
                        onClick={() => { setRole(UserRole.TECHNICIAN); setError(''); }}
                        className={`flex-1 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center space-x-2 transition-all ${role === UserRole.TECHNICIAN ? 'bg-white text-indigo-600 shadow-sm border border-indigo-100' : 'text-gray-400 hover:text-gray-600'}`}
                      >
                        <HardHat size={14} />
                        <span>Technician</span>
                      </button>
                      <button 
                        type="button" 
                        onClick={() => { setRole(UserRole.ADMIN); setError(''); }}
                        className={`flex-1 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center space-x-2 transition-all ${role === UserRole.ADMIN ? 'bg-white text-indigo-600 shadow-sm border border-indigo-100' : 'text-gray-400 hover:text-gray-600'}`}
                      >
                        <ShieldCheck size={14} />
                        <span>Operator</span>
                      </button>
                    </div>
                 </div>
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">
                  Legal Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:ring-2 focus:ring-indigo-600 outline-none transition-all font-bold text-gray-900 placeholder:text-gray-300"
                  placeholder="e.g. John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">
                  Unique Username <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <UserIcon className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                  <input
                    type="text"
                    required
                    className="w-full pl-16 pr-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:ring-2 focus:ring-indigo-600 outline-none transition-all font-bold text-gray-900 placeholder:text-gray-300"
                    placeholder="e.g. johndoe"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">
                  System Email <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                  <input
                    type="email"
                    required
                    className="w-full pl-16 pr-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:ring-2 focus:ring-indigo-600 outline-none transition-all font-bold text-gray-900 placeholder:text-gray-300"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              {role === UserRole.TECHNICIAN && (
                <div className="col-span-full animate-in fade-in slide-in-from-top-2">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">
                    Mission Specialization <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Briefcase className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                    <select
                      required
                      className="w-full pl-16 pr-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:ring-2 focus:ring-indigo-600 outline-none transition-all font-bold text-gray-900 appearance-none cursor-pointer"
                      value={specialization}
                      onChange={(e) => setSpecialization(e.target.value as TaskCategory)}
                    >
                      {Object.values(TaskCategory).map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="col-span-full">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">
                  Primary Hub / Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:ring-2 focus:ring-indigo-600 outline-none transition-all font-bold text-gray-900 placeholder:text-gray-300"
                  placeholder="e.g. 123 Power Lane, City Hub"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">
                  Auto-Generated Grid ID
                </label>
                <div className="relative">
                  <Hash className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                  <input
                    type="text"
                    readOnly
                    className="w-full pl-16 pr-6 py-4 rounded-2xl bg-gray-100 border border-gray-100 font-mono font-bold text-indigo-900 cursor-not-allowed"
                    value={meterNo}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">
                  Security Key <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:ring-2 focus:ring-indigo-600 outline-none transition-all font-bold text-gray-900 placeholder:text-gray-300"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              className={`w-full ${role === UserRole.ADMIN ? 'bg-indigo-950 hover:bg-black' : role === UserRole.TECHNICIAN ? 'bg-slate-800 hover:bg-black' : 'bg-indigo-600 hover:bg-indigo-700'} text-white font-black py-5 rounded-[1.5rem] shadow-xl shadow-indigo-600/20 transition-all flex items-center justify-center space-x-2 group active:scale-95 mt-4`}
            >
              <span>Initialize {role} Account</span>
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-gray-100 text-center">
            <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">
              Already enrolled? <Link to="/login" className="text-indigo-600 font-black hover:underline">Access Gateway</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
