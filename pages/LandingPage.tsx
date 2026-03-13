
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Zap, 
  Activity, 
  Shield, 
  Users, 
  ArrowRight, 
  BarChart3, 
  ShieldAlert, 
  User as UserIcon, 
  HardHat, 
  X, 
  Mail, 
  Phone, 
  Globe,
  Lock,
  FileText,
  MessageSquare,
  CheckCircle
} from 'lucide-react';

type ModalType = 'privacy' | 'terms' | 'contact' | 'infrastructure' | 'billing' | 'status' | null;

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitted(true);
    setTimeout(() => {
      setContactSubmitted(false);
      setActiveModal(null);
    }, 2500);
  };

  // Fix: Explicitly use React.PropsWithChildren to ensure children are recognized by TypeScript in JSX usage
  const Modal = ({ title, icon, children, wide = false }: React.PropsWithChildren<{ title: string, icon: React.ReactNode, wide?: boolean }>) => (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-indigo-950/60 backdrop-blur-md" onClick={() => setActiveModal(null)}></div>
      <div className={`relative bg-white w-full ${wide ? 'max-w-4xl' : 'max-w-xl'} rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 max-h-[90vh] flex flex-col`}>
        <div className="p-8 md:p-12 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-indigo-600 rounded-2xl text-white shadow-lg shadow-indigo-600/20">
              {icon}
            </div>
            <h2 className="text-3xl font-black text-gray-900 tracking-tighter italic uppercase">{title}</h2>
          </div>
          <button onClick={() => setActiveModal(null)} className="p-2 text-gray-400 hover:text-gray-900 transition-colors">
            <X size={28} strokeWidth={3} />
          </button>
        </div>
        <div className="p-8 md:p-12 overflow-y-auto custom-scrollbar">
          {children}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      {/* Top Navigation */}
      <header className="absolute top-0 left-0 w-full z-50 px-6 py-6 md:px-12 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="bg-indigo-600 p-1.5 rounded-lg shadow-lg shadow-indigo-200">
            <Zap size={24} className="text-white fill-current" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-xl font-black text-gray-900 tracking-tighter uppercase">VOLTFLOW</span>
            <span className="text-[9px] font-bold text-indigo-600 uppercase tracking-widest">Digital Grid Management</span>
          </div>
        </div>

        <nav className="hidden lg:flex items-center space-x-8 text-xs font-bold uppercase tracking-widest text-gray-600">
          <button onClick={() => setActiveModal('infrastructure')} className="hover:text-indigo-600 transition-colors">Infrastructure</button>
          <button onClick={() => setActiveModal('billing')} className="hover:text-indigo-600 transition-colors">Smart Billing</button>
          <button onClick={() => setActiveModal('status')} className="hover:text-indigo-600 transition-colors">Network Status</button>
          <button onClick={() => setActiveModal('contact')} className="hover:text-indigo-600 transition-colors">Support</button>
        </nav>

        <div className="flex items-center space-x-4">
          <button 
            onClick={() => navigate('/login?role=TECHNICIAN')}
            className="hidden sm:flex items-center space-x-2 px-6 py-3 bg-white border border-indigo-100 text-indigo-600 text-xs font-black uppercase tracking-widest rounded-lg hover:bg-indigo-50 transition-all shadow-sm"
          >
            <HardHat size={16} />
            <span>Technician Panel</span>
          </button>
          <button 
            onClick={() => navigate('/login?role=ADMIN')}
            className="flex items-center space-x-2 px-6 py-3 bg-indigo-950 text-white text-xs font-black uppercase tracking-widest rounded-lg hover:bg-black transition-all shadow-xl shadow-indigo-950/20"
          >
            <ShieldAlert size={16} />
            <span>Operator Portal</span>
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative h-screen min-h-[750px] flex items-center justify-center lg:justify-start lg:px-24 overflow-hidden">
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center"
          style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=80&w=2070&auto=format&fit=crop")' }}
        >
          <div className="absolute inset-0 bg-black/20 lg:bg-transparent lg:bg-gradient-to-r lg:from-indigo-900/10 lg:to-transparent"></div>
        </div>

        <div className="relative z-10 w-full max-w-2xl bg-white/95 backdrop-blur-md p-12 lg:p-20 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.25)] rounded-sm animate-in fade-in slide-in-from-left-12 duration-1000 border-l-8 border-indigo-600">
          <p className="text-indigo-600 text-[10px] font-black uppercase tracking-[0.3em] mb-6 flex items-center">
            <span className="w-8 h-[2px] bg-indigo-600 mr-4"></span>
            Consumer Gateway
          </p>
          <h1 className="text-5xl lg:text-7xl font-black text-[#1a2b3c] leading-[1.1] mb-8 tracking-tight">
            The Next-Gen <br />
            Electricity Grid
          </h1>
          <p className="text-gray-500 text-lg leading-relaxed mb-10 font-medium">
            Monitor your home's power usage, settle monthly bills instantly, and report service outages directly to our engineering teams.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6">
            <button 
              onClick={() => navigate('/login?role=USER')}
              className="w-full sm:w-auto px-10 py-5 bg-indigo-600 text-white text-xs font-black uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-600/20 transition-all hover:translate-y-[-2px] active:translate-y-0 flex items-center justify-center space-x-2"
            >
              <UserIcon size={16} />
              <span>Consumer Login</span>
            </button>
            <Link to="/register?role=USER" className="flex items-center space-x-2 text-xs font-black uppercase tracking-widest text-[#1a2b3c] hover:text-indigo-600 transition-colors group">
              <span>Request Connection</span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        <div className="absolute bottom-12 right-12 hidden lg:flex items-center space-x-12 bg-black/40 backdrop-blur-xl p-8 rounded-2xl border border-white/10">
            <div className="flex items-center space-x-4">
                <Activity size={32} className="text-green-400" />
                <div className="text-white">
                    <p className="text-xs font-black uppercase tracking-widest">Grid Status</p>
                    <p className="text-[10px] text-green-400 font-bold uppercase">Stable: 99.9% Uptime</p>
                </div>
            </div>
            <div className="flex items-center space-x-4 border-l border-white/10 pl-12">
                <Shield size={32} className="text-indigo-400" />
                <div className="text-white">
                    <p className="text-xs font-black uppercase tracking-widest">Security</p>
                    <p className="text-[10px] opacity-70">256-bit Encrypted</p>
                </div>
            </div>
        </div>
      </main>

      {/* Grid Features Section */}
      <section className="py-32 bg-gray-50 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-20">
            <h2 className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-4">Resident Services</h2>
            <p className="text-4xl font-black text-[#1a2b3c] tracking-tight">Everything you need to manage your supply.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
            <div className="space-y-6 group">
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                <BarChart3 size={28} />
              </div>
              <h3 className="text-xl font-black text-gray-900 uppercase italic">Instant Billing</h3>
              <p className="text-gray-500 text-sm leading-relaxed font-medium">Download invoices and pay securely online within seconds. No more waiting for paper bills or standing in queues.</p>
            </div>
            
            <div className="space-y-6 group">
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                <Shield size={28} />
              </div>
              <h3 className="text-xl font-black text-gray-900 uppercase italic">Outage Tracking</h3>
              <p className="text-gray-500 text-sm leading-relaxed font-medium">Real-time alerts on scheduled maintenance and power cuts in your area. Report faults with one click from your mobile.</p>
            </div>
            
            <div className="space-y-6 group">
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                <Activity size={28} />
              </div>
              <h3 className="text-xl font-black text-gray-900 uppercase italic">Usage Analytics</h3>
              <p className="text-gray-500 text-sm leading-relaxed font-medium">Visualize your monthly consumption patterns and find ways to save on energy costs with our smart dashboard tools.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Branding */}
      <footer className="py-20 bg-white border-t border-gray-100 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start mb-20">
            <div className="max-w-xs mb-10 md:mb-0">
               <div className="flex items-center space-x-2 mb-6">
                <div className="bg-indigo-600 p-1.5 rounded-lg">
                  <Zap size={20} className="text-white fill-current" />
                </div>
                <span className="text-xl font-black text-gray-900 tracking-tighter uppercase">VOLTFLOW</span>
              </div>
              <p className="text-sm text-gray-400 font-medium leading-relaxed italic">The future of energy management. Secure, reliable, and entirely digital infrastructure for the modern citizen.</p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-12 text-xs font-black uppercase tracking-widest">
              <div className="space-y-4">
                <p className="text-indigo-600 mb-6">Governance</p>
                <button onClick={() => setActiveModal('privacy')} className="block text-gray-400 hover:text-indigo-600 transition-colors">Privacy Policy</button>
                <button onClick={() => setActiveModal('terms')} className="block text-gray-400 hover:text-indigo-600 transition-colors">Service Terms</button>
              </div>
              <div className="space-y-4">
                <p className="text-indigo-600 mb-6">Support</p>
                <button onClick={() => setActiveModal('contact')} className="block text-gray-400 hover:text-indigo-600 transition-colors">Contact Support</button>
                <button onClick={() => setActiveModal('infrastructure')} className="block text-gray-400 hover:text-indigo-600 transition-colors">Grid Map</button>
              </div>
              <div className="space-y-4 hidden md:block">
                <p className="text-indigo-600 mb-6">Connect</p>
                <a href="#" className="block text-gray-400 hover:text-indigo-600 transition-colors">Twitter (X)</a>
                <a href="#" className="block text-gray-400 hover:text-indigo-600 transition-colors">LinkedIn</a>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center text-gray-300 text-[10px] font-black uppercase tracking-[0.2em] border-t border-gray-50 pt-10">
            <p>VoltFlow Infrastructure Hub © 2024</p>
            <p className="mt-4 md:mt-0">Designed for global grid stability</p>
          </div>
        </div>
      </footer>

      {/* Dynamic Modals */}
      {activeModal === 'privacy' && (
        <Modal title="Privacy Policy" icon={<Lock size={24} />} wide>
          <div className="space-y-8 text-gray-600 leading-relaxed">
            <section>
              <h3 className="text-lg font-black text-gray-900 uppercase mb-4 tracking-tight">1. Grid Data Collection</h3>
              <p>VoltFlow collects consumption data directly from your smart meter to provide accurate billing and load balancing services. This data is encrypted using AES-256 protocols before leaving your premises.</p>
            </section>
            <section>
              <h3 className="text-lg font-black text-gray-900 uppercase mb-4 tracking-tight">2. Identity Protection</h3>
              <p>Your personal information (Name, Address, Meter ID) is stored on decentralized secure clusters. We never sell your usage patterns to third-party advertisers or energy brokers.</p>
            </section>
            <section>
              <h3 className="text-lg font-black text-gray-900 uppercase mb-4 tracking-tight">3. System Auditing</h3>
              <p>To maintain grid stability, anonymized telemetry is monitored by our Operator Portal. No individual consumer profiles are accessible during standard operational maintenance.</p>
            </section>
            <div className="pt-8 border-t border-gray-100">
              <p className="text-[10px] font-bold uppercase text-gray-400">Last Revised: December 2023</p>
            </div>
          </div>
        </Modal>
      )}

      {activeModal === 'terms' && (
        <Modal title="Service Terms" icon={<FileText size={24} />} wide>
          <div className="space-y-8 text-gray-600 leading-relaxed">
            <section>
              <h3 className="text-lg font-black text-gray-900 uppercase mb-4 tracking-tight">1. Supply Agreement</h3>
              <p>By registering on VoltFlow, you authorize the connection of your premises to the digital grid. Maintenance and emergency shutdowns may occur with 24-hour notice unless a critical fault is detected.</p>
            </section>
            <section>
              <h3 className="text-lg font-black text-gray-900 uppercase mb-4 tracking-tight">2. Payment Responsibility</h3>
              <p>Monthly invoices are issued on the 1st of every month. Payments must be settled by the 10th. Failure to settle after two consecutive billing cycles may result in remote grid isolation.</p>
            </section>
            <section>
              <h3 className="text-lg font-black text-gray-900 uppercase mb-4 tracking-tight">3. Infrastructure Safety</h3>
              <p>Tampering with smart meters or bypassing grid safety relays is a violation of these terms and may lead to immediate termination of service and legal reporting.</p>
            </section>
          </div>
        </Modal>
      )}

      {activeModal === 'contact' && (
        <Modal title="Contact Center" icon={<Mail size={24} />}>
          {contactSubmitted ? (
            <div className="text-center py-12 animate-in zoom-in duration-500">
               <div className="inline-flex items-center justify-center p-6 bg-green-50 text-green-600 rounded-full mb-8">
                 <CheckCircle size={64} />
               </div>
               <h3 className="text-2xl font-black text-gray-900 uppercase italic mb-2 tracking-tighter">Transmission Successful</h3>
               <p className="text-gray-500 font-medium">A support engineer will contact your registered identity within 4 hours.</p>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="space-y-6">
              <p className="text-sm text-gray-400 font-medium mb-8">Connect with our field engineering or billing departments directly.</p>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Your Registered Identity</label>
                <input type="text" required placeholder="Full Name or Meter ID" className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-indigo-600/10 font-bold" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Nature of Inquiry</label>
                <select required className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-indigo-600/10 font-bold appearance-none cursor-pointer">
                  <option>Grid Maintenance Issue</option>
                  <option>Billing Discrepancy</option>
                  <option>New Connection Request</option>
                  <option>Operator Feedback</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Message Payload</label>
                <textarea rows={4} required placeholder="Detail your request for the engineering team..." className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-indigo-600/10 font-medium resize-none" />
              </div>
              <button type="submit" className="w-full bg-indigo-600 text-white font-black py-5 rounded-2xl shadow-xl shadow-indigo-600/20 hover:bg-indigo-700 transition-all uppercase tracking-widest text-[10px] flex items-center justify-center space-x-3">
                <span>Send to Dispatch</span>
                <ArrowRight size={18} />
              </button>
            </form>
          )}
        </Modal>
      )}

      {activeModal === 'infrastructure' && (
        <Modal title="Infrastructure" icon={<Globe size={24} />} wide>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div>
               <h3 className="text-xl font-black text-gray-900 uppercase italic mb-4 tracking-tighter">The Global Grid</h3>
               <p className="text-gray-500 font-medium leading-relaxed mb-6">VoltFlow operates over 1,200 automated substations across three continents. Our infrastructure is built on low-latency fiber backbones to ensure meter readings are accurate to the millisecond.</p>
               <div className="p-6 bg-indigo-50 rounded-3xl border border-indigo-100">
                  <p className="text-[10px] font-black text-indigo-400 uppercase mb-2">Hardware Standard</p>
                  <p className="text-sm font-bold text-indigo-900 uppercase tracking-tight">Phase-4 Automated Switchgear</p>
               </div>
            </div>
            <div className="bg-gray-100 rounded-3xl relative overflow-hidden flex items-center justify-center p-8">
               <Globe size={120} className="text-indigo-200 animate-spin-slow" />
               <div className="absolute inset-0 bg-gradient-to-t from-gray-100 via-transparent to-transparent"></div>
               <p className="absolute bottom-6 font-black text-[10px] text-gray-400 uppercase tracking-widest">Digital Twin Status: Online</p>
            </div>
          </div>
        </Modal>
      )}

      {activeModal === 'billing' && (
        <Modal title="Smart Billing" icon={<BarChart3 size={24} />}>
          <div className="space-y-8">
            <div className="flex items-start space-x-6">
              <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl"><Zap size={24} /></div>
              <div>
                <h4 className="font-black text-gray-900 uppercase tracking-tight">Dynamic Pricing</h4>
                <p className="text-sm text-gray-500 font-medium">Get lower rates during off-peak hours (11 PM - 5 AM) automatically calculated by our smart meter firmware.</p>
              </div>
            </div>
            <div className="flex items-start space-x-6">
              <div className="p-4 bg-green-50 text-green-600 rounded-2xl"><MessageSquare size={24} /></div>
              <div>
                <h4 className="font-black text-gray-900 uppercase tracking-tight">Paperless Ledger</h4>
                <p className="text-sm text-gray-500 font-medium">Access 12 months of historical invoices in full PDF resolution. No more lost bills or messy filing cabinets.</p>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {activeModal === 'status' && (
        <Modal title="System Status" icon={<Activity size={24} />}>
          <div className="space-y-6">
            <div className="flex items-center justify-between p-6 bg-gray-50 rounded-[2rem] border border-gray-100">
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Central Hub</p>
                <p className="text-lg font-black text-gray-900 uppercase italic">Operational</p>
              </div>
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-[0_0_15px_rgba(34,197,94,0.5)]"></div>
            </div>
            <div className="flex items-center justify-between p-6 bg-gray-50 rounded-[2rem] border border-gray-100">
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Grid Security</p>
                <p className="text-lg font-black text-gray-900 uppercase italic">Stable</p>
              </div>
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-[0_0_15px_rgba(34,197,94,0.5)]"></div>
            </div>
            <div className="flex items-center justify-between p-6 bg-amber-50 rounded-[2rem] border border-amber-100">
              <div>
                <p className="text-[10px] font-black text-amber-400 uppercase mb-1">Field Tech Queue</p>
                <p className="text-lg font-black text-amber-900 uppercase italic">Moderate Load</p>
              </div>
              <div className="w-3 h-3 bg-amber-500 rounded-full animate-pulse"></div>
            </div>
          </div>
        </Modal>
      )}

      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 20s linear infinite;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f8fafc;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
      `}</style>
    </div>
  );
};

export default LandingPage;
