
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { triggerEmail } from '../components/EmailSimulator';
import { Zap, Mail, ChevronLeft, ArrowRight, ShieldCheck, ArrowLeft } from 'lucide-react';

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    setTimeout(() => {
      setIsLoading(false);
      setIsSubmitted(true);
      
      triggerEmail({
        subject: "Action Required: VoltFlow Recovery Link",
        to: email,
        body: (
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-indigo-600 mb-2">
              <ShieldCheck size={20} />
              <p className="font-black uppercase tracking-widest text-[10px]">Identity Protocol</p>
            </div>
            <p className="font-bold text-gray-800">Security Clearance Granted</p>
            <p className="text-sm text-gray-600">We have verified your request to reset the security key for <strong>{email}</strong>. Use the secure link below to update your password and regain access to the grid.</p>
            
            <div className="py-6">
              <Link 
                to={`/reset-password?email=${encodeURIComponent(email)}`} 
                className="block w-full px-6 py-4 bg-indigo-600 text-white font-black rounded-xl no-underline text-center shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 transition-all uppercase tracking-widest text-[10px] border-none cursor-pointer"
              >
                Update Security Key Now
              </Link>
            </div>
            
            <div className="pt-4 border-t border-gray-100">
              <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Link Expiry: 30 Minutes</p>
              <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Transmission ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
              <p className="text-[10px] text-gray-400">VoltFlow Infrastructure Protection Team</p>
            </div>
          </div>
        )
      });
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-indigo-50 px-4 relative overflow-hidden">
      <Link to="/" className="fixed top-8 left-8 z-50 inline-flex items-center space-x-2 text-indigo-600/60 hover:text-indigo-600 transition-all text-xs font-black uppercase tracking-[0.2em] bg-white/60 backdrop-blur-md px-4 py-2 rounded-full border border-indigo-100 hover:border-indigo-300">
          <ArrowLeft size={16} />
          <span>Return to Site</span>
      </Link>

      <div className="max-w-md w-full relative z-10">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-3 bg-indigo-600 rounded-2xl shadow-lg mb-4">
            <Zap size={40} className="text-yellow-400 fill-current" />
          </div>
          <h1 className="text-4xl font-extrabold text-indigo-900 tracking-tight italic uppercase">VoltFlow</h1>
        </div>

        <div className="bg-white p-8 rounded-[3rem] shadow-xl border border-indigo-100 overflow-hidden">
          {!isSubmitted ? (
            <>
              <h2 className="text-2xl font-black text-gray-800 mb-2 text-center uppercase tracking-tighter">Identity Recovery</h2>
              <p className="text-gray-400 mb-8 text-[10px] text-center font-black uppercase tracking-widest leading-relaxed">
                A secure reset link will be sent to your virtual system inbox
              </p>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">
                    Registered Account Email <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                    <input
                      type="email"
                      required
                      className="w-full pl-16 pr-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:ring-2 focus:ring-indigo-600 outline-none transition-all font-bold text-gray-900 placeholder:text-gray-300"
                      placeholder="name@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                
                <button
                  type="submit"
                  disabled={isLoading}
                  className={`w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-2xl shadow-xl shadow-indigo-600/20 transition-all flex items-center justify-center space-x-2 ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <span>Transmit Recovery Sequence</span>
                      <ArrowRight size={20} />
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center animate-in fade-in duration-500 p-4">
              <div className="inline-flex items-center justify-center p-6 bg-green-50 text-green-600 rounded-[2rem] mb-6">
                <Mail size={48} />
              </div>
              <h2 className="text-2xl font-black text-gray-900 mb-2 italic uppercase">Transmission Sent</h2>
              <p className="text-gray-400 mb-8 text-[10px] font-black uppercase tracking-widest leading-relaxed">
                Check the <span className="text-indigo-600 font-bold underline">Virtual System Inbox</span> below for the recovery credentials sent to {email}.
              </p>
              
              <Link
                to="/login"
                className="w-full bg-indigo-950 hover:bg-black text-white font-black py-4 rounded-2xl shadow-lg transition-all flex items-center justify-center space-x-2"
              >
                <span>Back to Access Gateway</span>
              </Link>
            </div>
          )}

          {!isSubmitted && (
            <div className="mt-8 pt-8 border-t border-gray-100 text-center">
              <Link to="/login" className="inline-flex items-center space-x-2 text-indigo-600 font-black hover:underline group uppercase text-[10px] tracking-widest">
                <ChevronLeft size={16} strokeWidth={3} className="group-hover:-translate-x-1 transition-transform" />
                <span>Return to Access Gateway</span>
              </Link>
            </div>
          )}
        </div>

        <div className="mt-8 flex items-center justify-center space-x-2 text-indigo-400 text-[10px] font-black uppercase tracking-widest">
          <ShieldCheck size={14} />
          <span>Identity Verification Protocol Active</span>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
