
import React, { useState, useEffect, useCallback } from 'react';
import { User, Complaint, ComplaintStatus } from '../../types';
import { MockDB } from '../../services/mockData';
import { Plus, MessageSquare, Clock, CheckCircle2, AlertTriangle, ArrowLeft, X } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ComplaintsProps {
  user: User;
}

const Complaints: React.FC<ComplaintsProps> = ({ user }) => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const loadData = useCallback(() => {
    setComplaints(MockDB.getUserComplaints(user.id));
  }, [user.id]);

  useEffect(() => {
    loadData();
    window.addEventListener('voltflow_data_update', loadData);
    return () => window.removeEventListener('voltflow_data_update', loadData);
  }, [loadData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    MockDB.addComplaint({
      userId: user.id,
      title,
      description
    });
    setIsModalOpen(false);
    setTitle('');
    setDescription('');
    loadData();
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <Link to="/" className="inline-flex items-center space-x-2 text-indigo-600 font-black mb-6 hover:text-indigo-800 transition-colors uppercase tracking-widest text-[10px]">
        <ArrowLeft size={16} strokeWidth={3} />
        <span>Back to Dashboard</span>
      </Link>

      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-indigo-900 uppercase italic tracking-tighter">Support Terminal</h1>
          <p className="text-gray-500 font-medium">Log infrastructure issues or billing inquiries</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 px-8 rounded-2xl shadow-xl shadow-indigo-600/10 flex items-center space-x-2 transition-all hover:scale-105 active:scale-95 uppercase tracking-widest text-[10px]"
        >
          <Plus size={18} strokeWidth={3} />
          <span>New Ticket</span>
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {complaints.length > 0 ? complaints.map((complaint) => (
          <div key={complaint.id} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 flex flex-col hover:shadow-xl transition-all group relative overflow-hidden animate-in fade-in duration-500">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gray-50 rounded-full -mr-12 -mt-12 group-hover:scale-110 transition-transform"></div>
            
            <div className="flex justify-between items-start mb-6 relative z-10">
              <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${
                complaint.status === ComplaintStatus.PENDING ? 'bg-red-50 text-red-600 border-red-100' :
                complaint.status === ComplaintStatus.IN_PROGRESS ? 'bg-blue-50 text-blue-600 border-blue-100' :
                'bg-green-50 text-green-600 border-green-100'
              }`}>
                {complaint.status}
              </span>
              <span className="text-gray-400 text-[10px] font-black uppercase tracking-widest">{new Date(complaint.date).toLocaleDateString()}</span>
            </div>
            
            <h3 className="text-lg font-black text-gray-900 mb-2 tracking-tight leading-tight">{complaint.title}</h3>
            <p className="text-gray-500 text-sm mb-8 flex-1 line-clamp-4 font-medium leading-relaxed">{complaint.description}</p>
            
            {complaint.notes && (
              <div className="mb-8 p-5 bg-indigo-50/50 rounded-2xl border border-indigo-100">
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Official Response</p>
                <p className="text-xs text-indigo-900 italic font-bold leading-relaxed">"{complaint.notes}"</p>
              </div>
            )}

            <div className="pt-6 border-t border-gray-50 flex items-center space-x-2 text-gray-300 font-mono text-[10px] font-black">
              <MessageSquare size={14} />
              <span>TICKET: #{complaint.id.toUpperCase()}</span>
            </div>
          </div>
        )) : (
          <div className="col-span-full py-32 bg-white rounded-[3rem] border border-dashed border-gray-100 text-center">
            <div className="text-gray-100 mb-6 flex justify-center">
              <div className="p-6 bg-gray-50 rounded-full">
                <CheckCircle2 size={80} strokeWidth={1} />
              </div>
            </div>
            <p className="text-2xl font-black text-gray-900 tracking-tighter uppercase italic">Optimal Operations</p>
            <p className="text-gray-400 font-bold tracking-tight">Your grid connection is performing at 100% efficiency.</p>
          </div>
        )}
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
              <h2 className="text-3xl font-black text-gray-900 tracking-tighter italic uppercase">New Ticket</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-gray-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                <X size={24} strokeWidth={3} />
              </button>
            </div>
            <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-8">Official Infrastructure Feedback Protocol</p>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Issue Classification <span className="text-red-500">*</span></label>
                <select 
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:ring-4 focus:ring-indigo-600/10 outline-none transition-all font-bold appearance-none cursor-pointer"
                >
                  <option value="">Choose Category...</option>
                  <option value="Grid Power Outage">Grid Power Outage</option>
                  <option value="Smart Meter Anomaly">Smart Meter Anomaly</option>
                  <option value="Voltage Spike/Drop">Voltage Spike/Drop</option>
                  <option value="Billing Discrepancy">Billing Discrepancy</option>
                  <option value="Operational Request">Other Operational Request</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Technical Briefing <span className="text-red-500">*</span></label>
                <textarea 
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the grid anomaly in detail..."
                  className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:ring-4 focus:ring-indigo-600/10 outline-none transition-all resize-none font-medium text-gray-900 placeholder:text-gray-400"
                ></textarea>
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
                  Transmit Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Complaints;
