
import React, { useState } from 'react';
import { User } from '../../types';
import { 
  Shield, 
  Key, 
  Mail, 
  Lock, 
  CheckCircle, 
  Smartphone, 
  Edit2, 
  Save, 
  X, 
  MapPin, 
  History, 
  ShieldAlert,
  QrCode,
  LogOut,
  Globe,
  Monitor,
  ArrowLeft
} from 'lucide-react';
import { MockDB } from '../../services/mockData';
import { Link } from 'react-router-dom';

interface ProfileProps {
  user: User;
  onUpdate: (user: User) => void;
}

const Profile: React.FC<ProfileProps> = ({ user, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [address, setAddress] = useState(user.address);
  
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Security Modals
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [is2FAOpen, setIs2FAOpen] = useState(false);
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const [tfaStep, setTfaStep] = useState(1);
  const [tfaCode, setTfaCode] = useState('');

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      const updated = MockDB.updateUser(user.id, { name, address });
      if (updated) {
        onUpdate(updated);
        setIsEditing(false);
      }
      setIsLoading(false);
    }, 1000);
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass !== confirmPass) {
       alert("Passwords do not match");
       return;
    }
    MockDB.changePassword(user.id, newPass);
    setSuccess(true);
    setOldPass('');
    setNewPass('');
    setConfirmPass('');
    setTimeout(() => setSuccess(false), 3000);
  };

  const handle2FAEnable = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIs2FAEnabled(true);
      setIs2FAOpen(false);
      setIsLoading(false);
      setTfaStep(1);
    }, 1500);
  };

  const mockSessions = [
    { id: 1, device: 'Chrome / MacOS', location: 'San Francisco, US', ip: '192.168.1.1', date: 'Active Now', current: true },
    { id: 2, device: 'Safari / iPhone 15', location: 'London, UK', ip: '82.12.44.192', date: '2 days ago', current: false },
    { id: 3, device: 'Edge / Windows 11', location: 'Tokyo, JP', ip: '103.44.11.2', date: 'Last week', current: false },
  ];

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto">
      <Link to="/admin" className="inline-flex items-center space-x-2 text-indigo-600 font-black mb-6 hover:text-indigo-800 transition-colors uppercase tracking-widest text-[10px]">
        <ArrowLeft size={16} strokeWidth={3} />
        <span>Back to Admin Dashboard</span>
      </Link>

      <header className="mb-10 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="bg-indigo-600 p-3 rounded-2xl shadow-lg">
            <Shield className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">Security & Profile</h1>
            <p className="text-gray-500 font-medium">Administrator account control</p>
          </div>
        </div>
        {is2FAEnabled && (
          <div className="flex items-center space-x-2 bg-green-50 text-green-600 px-4 py-2 rounded-xl border border-green-100">
            <ShieldAlert size={16} />
            <span className="text-[10px] font-black uppercase tracking-widest">2FA Active</span>
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-8">
           <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 text-center relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-2 bg-indigo-600"></div>
              
              <div className="relative mb-6">
                <div className="w-24 h-24 bg-indigo-100 rounded-[2rem] flex items-center justify-center mx-auto text-indigo-600 font-black text-4xl shadow-inner group-hover:scale-105 transition-transform duration-500">
                  {name.charAt(0)}
                </div>
                {!isEditing && (
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="absolute -bottom-2 -right-2 p-2 bg-white border border-gray-100 rounded-xl shadow-lg text-indigo-600 hover:bg-indigo-50 transition-colors"
                    title="Edit Information"
                  >
                    <Edit2 size={16} />
                  </button>
                )}
              </div>

              {isEditing ? (
                <form onSubmit={handleProfileSave} className="space-y-4 text-left animate-in fade-in duration-300">
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 block">Full Name <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      required
                      className="w-full bg-gray-50 border border-gray-100 rounded-xl p-2 font-bold outline-none focus:ring-2 focus:ring-indigo-600"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 block">HQ/Office Address <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      required
                      className="w-full bg-gray-50 border border-gray-100 rounded-xl p-2 font-bold outline-none focus:ring-2 focus:ring-indigo-600"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                  </div>
                  <div className="flex space-x-2 pt-2">
                    <button 
                      type="button"
                      onClick={() => { setIsEditing(false); setName(user.name); setAddress(user.address); }}
                      className="flex-1 py-2 bg-gray-50 text-gray-400 font-bold rounded-xl text-xs"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      disabled={isLoading}
                      className="flex-1 py-2 bg-indigo-600 text-white font-bold rounded-xl text-xs flex justify-center items-center"
                    >
                      {isLoading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : "Save"}
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <h2 className="text-2xl font-black text-gray-900 mb-1">{user.name}</h2>
                  <p className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-6">System Root Access</p>
                  
                  <div className="space-y-4 text-left">
                    <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-2xl border border-gray-50">
                      <Mail className="text-gray-400" size={18} />
                      <div className="overflow-hidden">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Core Email</p>
                        <p className="text-xs font-bold text-gray-700 truncate">{user.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-2xl border border-gray-50">
                      <MapPin className="text-gray-400" size={18} />
                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Office Location</p>
                        <p className="text-xs font-bold text-gray-700">{user.address}</p>
                      </div>
                    </div>
                  </div>
                </>
              )}
           </div>

           <div className="bg-indigo-950 p-8 rounded-[2.5rem] text-white overflow-hidden relative group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-900 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform"></div>
              <h3 className="font-bold text-lg mb-2 relative z-10">Access Logs</h3>
              <p className="text-indigo-400 text-xs mb-6 relative z-10">Last login: Today at 08:42 AM from IP 192.168.1.1</p>
              <button 
                onClick={() => setIsHistoryOpen(true)}
                className="w-full py-4 border border-indigo-700 text-indigo-300 font-black rounded-2xl hover:bg-indigo-900 transition-colors text-xs uppercase tracking-widest relative z-10"
              >
                Review Session History
              </button>
           </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-gray-100">
            <h2 className="text-2xl font-black text-gray-900 mb-2 flex items-center space-x-3">
              <Lock className="text-indigo-600" size={24} />
              <span>Authentication Controls</span>
            </h2>
            <p className="text-gray-400 font-medium mb-10">Regularly update your password to maintain system integrity.</p>
            
            <form onSubmit={handlePasswordChange} className="space-y-6">
              {success && (
                <div className="p-4 bg-green-50 text-green-700 rounded-2xl flex items-center space-x-3 border border-green-100 animate-in fade-in duration-300">
                  <CheckCircle size={20} />
                  <p className="font-bold text-sm">Credentials successfully updated!</p>
                </div>
              )}

              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Current Security Key <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <Key className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                    <input 
                      type="password" 
                      required
                      placeholder="••••••••"
                      className="w-full pl-16 pr-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-bold text-gray-900 placeholder:text-gray-400"
                      value={oldPass}
                      onChange={(e) => setOldPass(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">New Password <span className="text-red-500">*</span></label>
                    <input 
                      type="password" 
                      required
                      placeholder="••••••••"
                      className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-bold text-gray-900 placeholder:text-gray-400"
                      value={newPass}
                      onChange={(e) => setNewPass(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Confirm Password <span className="text-red-500">*</span></label>
                    <input 
                      type="password" 
                      required
                      placeholder="••••••••"
                      className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-bold text-gray-900 placeholder:text-gray-400"
                      value={confirmPass}
                      onChange={(e) => setConfirmPass(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-gray-50 flex items-center justify-between">
                <p className="text-xs text-gray-400 font-medium max-w-xs">Requirement: Minimum 12 characters, including special symbols.</p>
                <button 
                  type="submit"
                  className="px-10 py-4 bg-indigo-600 text-white font-black rounded-2xl shadow-xl shadow-indigo-600/20 hover:bg-indigo-700 transition-all hover:scale-105 active:scale-95"
                >
                  Update Key
                </button>
              </div>
            </form>
          </div>
          
          <div className="mt-8 p-10 bg-indigo-50/50 border border-indigo-100 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between">
             <div className="mb-6 md:mb-0 max-w-md">
               <h3 className="font-black text-indigo-900 mb-2 flex items-center space-x-2">
                  <Smartphone size={18} />
                  <span>Two-Factor Authentication (2FA)</span>
               </h3>
               <p className="text-indigo-700/60 text-sm font-medium leading-relaxed">Add an extra layer of security by requiring a code from your mobile device during login.</p>
             </div>
             <button 
              onClick={() => setIs2FAOpen(true)}
              className={`px-8 py-3 font-black rounded-xl transition-all text-xs uppercase tracking-widest border ${
                is2FAEnabled 
                ? 'bg-green-100 text-green-700 border-green-200 hover:bg-green-200' 
                : 'bg-white border-indigo-200 text-indigo-600 hover:bg-indigo-100'
              }`}
             >
               {is2FAEnabled ? 'Manage 2FA' : 'Enable 2FA'}
             </button>
          </div>
        </div>
      </div>

      {/* Session History Modal */}
      {isHistoryOpen && (
        <div className="fixed inset-0 bg-indigo-950/40 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-10">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black text-gray-900 flex items-center space-x-3 italic uppercase tracking-tighter">
                  <div className="p-2 bg-indigo-100 rounded-xl text-indigo-600">
                    <History size={24} />
                  </div>
                  <span>Grid Access Logs</span>
                </h2>
                <button onClick={() => setIsHistoryOpen(false)} className="text-gray-300 hover:text-gray-600">
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-4 mb-8">
                {mockSessions.map(session => (
                  <div key={session.id} className="p-5 border border-gray-50 bg-gray-50/50 rounded-2xl flex items-center justify-between group hover:bg-gray-100 transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className="p-3 bg-white rounded-xl shadow-sm text-indigo-600">
                        {session.device.includes('iPhone') ? <Smartphone size={20} /> : <Monitor size={20} />}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900">{session.device}</p>
                        <div className="flex items-center space-x-2 text-[10px] font-bold text-gray-400 uppercase">
                          <Globe size={10} />
                          <span>{session.location} • {session.ip}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                       <p className={`text-[10px] font-black uppercase tracking-widest ${session.current ? 'text-green-600' : 'text-gray-300'}`}>
                         {session.date}
                       </p>
                    </div>
                  </div>
                ))}
              </div>

              <button className="w-full py-4 bg-red-50 text-red-600 font-black rounded-2xl hover:bg-red-100 transition-colors text-xs uppercase tracking-widest flex items-center justify-center space-x-2">
                <LogOut size={16} />
                <span>Terminate Other Sessions</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2FA Setup Modal */}
      {is2FAOpen && (
        <div className="fixed inset-0 bg-indigo-950/40 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-10">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black text-gray-900 flex items-center space-x-3 italic uppercase tracking-tighter">
                  <div className="p-2 bg-indigo-100 rounded-xl text-indigo-600">
                    <QrCode size={24} />
                  </div>
                  <span>Secure Handshake</span>
                </h2>
                <button onClick={() => { setIs2FAOpen(false); setTfaStep(1); }} className="text-gray-300 hover:text-gray-600">
                  <X size={24} />
                </button>
              </div>

              {tfaStep === 1 ? (
                <div className="animate-in fade-in slide-in-from-right-4">
                  <p className="text-gray-500 font-medium mb-8 text-center">Scan this QR code with your authenticator app (Google, Authy, etc.) to link your administrative account.</p>
                  <div className="w-48 h-48 bg-indigo-50 border-2 border-dashed border-indigo-200 rounded-3xl mx-auto flex flex-col items-center justify-center mb-8 relative group cursor-pointer hover:bg-indigo-100 transition-colors">
                     <QrCode size={64} className="text-indigo-400 mb-2" />
                     <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">VF-ADMIN-PROT</span>
                     <div className="absolute inset-0 bg-white/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-3xl transition-opacity">
                        <span className="text-indigo-600 font-black text-xs uppercase tracking-widest">Click to Zoom</span>
                     </div>
                  </div>
                  <div className="p-4 bg-indigo-50/50 rounded-2xl mb-8">
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1 text-center">Manual Secret Key</p>
                    <p className="font-mono text-sm font-black text-indigo-950 text-center tracking-widest">ABCD 1234 EFGH 5678</p>
                  </div>
                  <button 
                    onClick={() => setTfaStep(2)}
                    className="w-full py-5 bg-indigo-600 text-white font-black rounded-2xl shadow-xl hover:bg-indigo-700 transition-all uppercase tracking-widest text-xs"
                  >
                    Next: Verify Code
                  </button>
                </div>
              ) : (
                <form onSubmit={handle2FAEnable} className="animate-in fade-in slide-in-from-left-4 space-y-8">
                  <p className="text-gray-500 font-medium text-center">Enter the 6-digit verification code displayed in your app.</p>
                  
                  <div className="flex justify-center space-x-3">
                    <input 
                      type="text" 
                      maxLength={6} 
                      required
                      placeholder="000 000"
                      className="w-full max-w-[200px] text-center text-4xl font-black tracking-[0.2em] py-6 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 transition-all"
                      value={tfaCode}
                      onChange={(e) => setTfaCode(e.target.value)}
                    />
                  </div>

                  <div className="flex space-x-4">
                    <button 
                      type="button"
                      onClick={() => setTfaStep(1)}
                      className="flex-1 py-5 bg-gray-50 text-gray-400 font-black rounded-2xl hover:bg-gray-100 transition-colors uppercase tracking-widest text-xs"
                    >
                      Back
                    </button>
                    <button 
                      type="submit"
                      disabled={isLoading || tfaCode.length < 6}
                      className="flex-[2] py-5 bg-indigo-600 text-white font-black rounded-2xl shadow-xl hover:bg-indigo-700 transition-all uppercase tracking-widest text-xs disabled:opacity-50 flex items-center justify-center space-x-2"
                    >
                      {isLoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <span>Verify & Enable</span>}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
