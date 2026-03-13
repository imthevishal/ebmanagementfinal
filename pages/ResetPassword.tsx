
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { MockDB } from '../services/mockData';
import { Zap, ShieldCheck, ArrowLeft, Key, AlertCircle, CheckCircle } from 'lucide-react';

const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const emailParam = params.get('email');
    if (emailParam) {
      setEmail(emailParam);
    } else {
      setError('Invalid or expired recovery token.');
    }
  }, [location.search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirmPassword) {
      setError('Password mismatch: Please ensure both fields are identical.');
      return;
    }

    if (newPassword.length < 6) {
      setError('Security Alert: Key must be at least 6 characters long.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const users = MockDB.getUsers();
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

      if (user) {
        MockDB.changePassword(user.id, newPassword);
        setIsLoading(false);
        navigate('/login?reset=success');
      } else {
        setIsLoading(false);
        setError('Critical Error: Account identity not found in grid records.');
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-4 relative overflow-hidden">
      <Link to="/login" className="fixed top-8 left-8 z-50 inline-flex items-center space-x-2 text-white/60 hover:text-white transition-all text-xs font-black uppercase tracking-[0.2em] bg-white/5 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 hover:border-white/30">
          <ArrowLeft size={16} />
          <span>Cancel Reset</span>
      </Link>

      <div className="max-w-md w-full relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-3 bg-indigo-600 rounded-2xl shadow-lg mb-4">
            <Zap size={40} className="text-yellow-400 fill-current" />
          </div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight italic uppercase">VoltFlow</h1>
          <p className="text-indigo-400 mt-2 font-bold tracking-widest uppercase text-xs">Security Key Update</p>
        </div>

        <div className="bg-white p-10 rounded-[3rem] shadow-2xl border border-indigo-100 overflow-hidden">
          <div className="flex items-center space-x-3 mb-8">
            <div className="p-2 rounded-xl bg-indigo-600 text-white">
              <Key size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-gray-900 tracking-tight italic uppercase">Reset Key</h2>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-none mt-1">For account: {email}</p>
            </div>
          </div>
          
          {error && (
            <div className="mb-8 p-4 bg-red-50 text-red-600 rounded-2xl text-xs font-bold flex items-center space-x-3 border border-red-100 animate-in shake-in">
              <AlertCircle size={20} className="flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">
                New Security Key <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                required
                className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 outline-none transition-all font-bold text-gray-900 placeholder:text-gray-300"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">
                Confirm Security Key <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                required
                className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 outline-none transition-all font-bold text-gray-900 placeholder:text-gray-300"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
            
            <button
              type="submit"
              disabled={isLoading || !email}
              className={`w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-5 rounded-2xl shadow-xl shadow-indigo-600/20 transition-all flex items-center justify-center space-x-2 ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {isLoading ? (
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Commit Key Update</span>
                  <CheckCircle size={20} />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-gray-100 text-center">
            <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">
              Need assistance? <a href="#" className="text-indigo-600 font-black hover:underline">Contact Grid Support</a>
            </p>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-center space-x-2 text-white/50 text-[10px] font-black uppercase tracking-widest">
          <ShieldCheck size={14} />
          <span>Biometric Encryption Protocol Active</span>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
