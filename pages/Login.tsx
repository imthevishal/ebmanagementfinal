
import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { User, UserRole } from '../types';
import { MockDB } from '../services/mockData';
import { Zap, ShieldCheck, User as UserIcon, ShieldAlert, ArrowLeft, CheckCircle, AlertCircle, Loader2, Eye, EyeOff, HardHat } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [identifier, setIdentifier] = useState(''); // email or username
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState<UserRole>(UserRole.USER);
  const [isLocked, setIsLocked] = useState(false);
  const [isAuthorizing, setIsAuthorizing] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const roleParam = params.get('role');
    const resetParam = params.get('reset');

    if (resetParam === 'success') {
      setSuccess('Identity Recovered: Your security key has been restored. You may now sign in.');
    }

    if (roleParam === 'ADMIN') {
      setActiveTab(UserRole.ADMIN);
      setIsLocked(true);
    } else if (roleParam === 'USER') {
      setActiveTab(UserRole.USER);
      setIsLocked(true);
    } else if (roleParam === 'TECHNICIAN') {
      setActiveTab(UserRole.TECHNICIAN);
      setIsLocked(true);
    } else {
      setIsLocked(false);
    }
  }, [location.search]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsAuthorizing(true);
    
    const idNormalized = identifier.trim().toLowerCase();
    
    setTimeout(() => {
      const users = MockDB.getUsers();
      const existingUser = users.find(u => 
        u.email.toLowerCase() === idNormalized || 
        u.username?.toLowerCase() === idNormalized ||
        u.name.toLowerCase() === idNormalized
      );
      
      if (!existingUser) {
        setError('Identity not found: This account is not registered on the VoltFlow grid.');
        setIsAuthorizing(false);
        return;
      }

      if (existingUser.role !== activeTab) {
        const portalNames: Record<string, string> = {
          [UserRole.ADMIN]: 'Operator Portal',
          [UserRole.USER]: 'Consumer Portal',
          [UserRole.TECHNICIAN]: 'Technician Panel'
        };
        setError(`Portal Mismatch: This account is registered for the ${portalNames[existingUser.role]}. Please use the correct entry point.`);
        setIsAuthorizing(false);
        return;
      }

      if (existingUser.password === password) {
        onLogin(existingUser);
        if (existingUser.role === UserRole.ADMIN) {
          navigate('/admin');
        } else if (existingUser.role === UserRole.TECHNICIAN) {
          navigate('/technician');
        } else {
          navigate('/');
        }
      } else {
        setError('Security Error: Invalid security key for this identity.');
        setIsAuthorizing(false);
      }
    }, 1000);
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case UserRole.ADMIN: return <ShieldAlert size={22} />;
      case UserRole.TECHNICIAN: return <HardHat size={22} />;
      default: return <UserIcon size={22} />;
    }
  };

  const getPortalTitle = (role: UserRole) => {
    switch (role) {
      case UserRole.ADMIN: return 'Operator Entry';
      case UserRole.TECHNICIAN: return 'Technician Panel';
      default: return 'Resident Entry';
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative px-4 overflow-hidden bg-gray-950">
      <Link to="/" className="fixed top-8 left-8 z-50 inline-flex items-center space-x-2 text-white/60 hover:text-white transition-all text-xs font-black uppercase tracking-[0.2em] bg-black/20 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 hover:border-white/30">
          <ArrowLeft size={16} />
          <span>Return to Site</span>
      </Link>

      <div 
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-40 transition-transform duration-[30s] ease-linear hover:scale-110"
        style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?q=80&w=1974&auto=format&fit=crop")' }}
      />
      
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-indigo-950 via-transparent to-indigo-900/30" />

      <div className="max-w-md w-full relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-4 bg-indigo-600 rounded-3xl shadow-[0_20px_50px_rgba(79,70,229,0.5)] mb-4 animate-pulse-slow">
            <Zap size={44} className="text-white fill-current" />
          </div>
          <h1 className="text-5xl font-black text-white tracking-tighter italic uppercase drop-shadow-2xl">VoltFlow</h1>
          <p className="text-indigo-400 mt-2 font-bold tracking-widest uppercase text-xs">Grid Access Management</p>
        </div>

        <div className="bg-white rounded-[3rem] shadow-[0_35px_60px_-15px_rgba(0,0,0,0.5)] border border-white/20 overflow-hidden">
          {!isLocked && (
            <div className="flex border-b border-gray-100">
              <button 
                type="button"
                disabled={isAuthorizing}
                onClick={() => { setActiveTab(UserRole.USER); setError(''); setSuccess(''); }}
                className={`flex-1 py-6 font-black text-[10px] uppercase tracking-widest flex items-center justify-center space-x-2 transition-all ${activeTab === UserRole.USER ? 'bg-white text-indigo-600 border-b-4 border-indigo-600' : 'bg-gray-50 text-gray-400 hover:bg-white'}`}
              >
                <UserIcon size={14} />
                <span>Consumer</span>
              </button>
              <button 
                type="button"
                disabled={isAuthorizing}
                onClick={() => { setActiveTab(UserRole.TECHNICIAN); setError(''); setSuccess(''); }}
                className={`flex-1 py-6 font-black text-[10px] uppercase tracking-widest flex items-center justify-center space-x-2 transition-all ${activeTab === UserRole.TECHNICIAN ? 'bg-white text-indigo-600 border-b-4 border-indigo-600' : 'bg-gray-50 text-gray-400 hover:bg-white'}`}
              >
                <HardHat size={14} />
                <span>Engineer</span>
              </button>
              <button 
                type="button"
                disabled={isAuthorizing}
                onClick={() => { setActiveTab(UserRole.ADMIN); setError(''); setSuccess(''); }}
                className={`flex-1 py-6 font-black text-[10px] uppercase tracking-widest flex items-center justify-center space-x-2 transition-all ${activeTab === UserRole.ADMIN ? 'bg-white text-indigo-600 border-b-4 border-indigo-600' : 'bg-gray-50 text-gray-400 hover:bg-white'}`}
              >
                <ShieldAlert size={14} />
                <span>Operator</span>
              </button>
            </div>
          )}

          <div className="p-10">
            <div className="flex items-center space-x-3 mb-8">
              <div className="p-2.5 rounded-xl bg-indigo-600 text-white">
                {getRoleIcon(activeTab)}
              </div>
              <div>
                <h2 className="text-2xl font-black text-gray-900 tracking-tight leading-none">
                  {getPortalTitle(activeTab)}
                </h2>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Authorized Access Only</p>
              </div>
            </div>
            
            {error && (
              <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-2xl text-[11px] font-bold flex items-start space-x-3 border border-red-100 animate-in shake-in">
                <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
                <span className="flex-1">{error}</span>
              </div>
            )}

            {success && (
              <div className="mb-6 p-4 bg-green-50 text-green-600 rounded-2xl text-[11px] font-bold flex items-start space-x-3 border border-green-100 animate-in fade-in">
                <CheckCircle size={18} className="flex-shrink-0 mt-0.5" />
                <span className="flex-1">{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">
                  Email, Username or Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  disabled={isAuthorizing}
                  className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 outline-none transition-all font-bold text-gray-900 placeholder:text-gray-400 disabled:opacity-50"
                  placeholder="name@example.com, username or full name"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
              </div>
              <div>
                <div className="flex justify-between items-center mb-2 ml-1">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Security Key <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center space-x-4">
                    <button 
                      type="button" 
                      onClick={() => setShowPassword(!showPassword)}
                      className="flex items-center space-x-1 text-[10px] text-gray-400 font-black hover:text-indigo-600 transition-colors uppercase tracking-widest"
                    >
                      {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                      <span>{showPassword ? 'Hide' : 'View'}</span>
                    </button>
                    <Link to="/forgot-password" title="Recover account" className="text-[10px] text-indigo-600 font-black hover:underline uppercase tracking-widest">
                      Forgot?
                    </Link>
                  </div>
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  disabled={isAuthorizing}
                  className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 outline-none transition-all font-bold text-gray-900 placeholder:text-gray-400 disabled:opacity-50"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              
              <button
                type="submit"
                disabled={isAuthorizing}
                className={`w-full text-white font-black py-5 px-6 rounded-2xl shadow-2xl transition-all flex items-center justify-center space-x-3 active:scale-95 group disabled:opacity-70 ${activeTab === UserRole.ADMIN ? 'bg-indigo-950 hover:bg-black shadow-black/30' : activeTab === UserRole.TECHNICIAN ? 'bg-slate-800 hover:bg-black shadow-slate-900/30' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/30'}`}
              >
                {isAuthorizing ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    <span>Verifying Identity...</span>
                  </>
                ) : (
                  <>
                    <span>Authorize Grid Connection</span>
                    <ShieldCheck size={20} className="group-hover:rotate-12 transition-transform" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 pt-8 border-t border-gray-100 text-center">
              {activeTab === UserRole.USER ? (
                <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">
                  Not on the grid? <Link to="/register?role=USER" className="text-indigo-600 font-black hover:underline">Enroll Now</Link>
                </p>
              ) : activeTab === UserRole.TECHNICIAN ? (
                <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">
                  Field Engineer registration? <Link to="/register?role=TECHNICIAN" className="text-indigo-600 font-black hover:underline underline-offset-4">Register Account</Link>
                </p>
              ) : (
                <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">
                  Staff Registration? <Link to="/register?role=ADMIN" className="text-indigo-950 font-black hover:underline underline-offset-4">Create Admin Account</Link>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse-slow {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.05); opacity: 0.9; }
        }
        .animate-pulse-slow {
          animation: pulse-slow 4s ease-in-out infinite;
        }
        @keyframes shake-in {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-in.shake-in {
          animation: shake-in 0.2s ease-in-out 3;
        }
      `}</style>
    </div>
  );
};

export default Login;
