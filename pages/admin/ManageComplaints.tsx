
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { MockDB } from '../../services/mockData';
import { Complaint, ComplaintStatus, User, UserRole, WorkStatus, WorkPriority, TaskCategory } from '../../types';
import { MessageCircle, CheckCircle, Clock, X, Edit3, ArrowLeft, HardHat, ShieldCheck, AlertTriangle } from 'lucide-react';

const AdminComplaints: React.FC = () => {
  const location = useLocation();
  const [complaints, setComplaints] = useState<Complaint[]>(MockDB.getComplaints());
  const [users, setUsers] = useState<User[]>(MockDB.getUsers());
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [responseNotes, setResponseNotes] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  // Dispatch Form State
  const [selectedTechId, setSelectedTechId] = useState('');
  const [dispatchPriority, setDispatchPriority] = useState<WorkPriority>(WorkPriority.MEDIUM);

  const loadData = useCallback(() => {
    setComplaints(MockDB.getComplaints());
    setUsers(MockDB.getUsers());
  }, []);

  useEffect(() => {
    loadData();
    window.addEventListener('voltflow_data_update', loadData);
    return () => window.removeEventListener('voltflow_data_update', loadData);
  }, [loadData]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const filterParam = params.get('filter');
    if (filterParam === 'active') {
      setActiveFilter('active');
    }
  }, [location.search]);

  const technicians = useMemo(() => users.filter(u => u.role === UserRole.TECHNICIAN), [users]);

  const filteredComplaints = useMemo(() => {
    if (activeFilter === 'active') {
      return complaints.filter(c => c.status !== ComplaintStatus.RESOLVED);
    }
    return complaints;
  }, [complaints, activeFilter]);

  const handleUpdate = (id: string, status: ComplaintStatus) => {
    MockDB.updateComplaint(id, status, responseNotes);
    
    // If a technician is selected, automatically create a Work order
    if (selectedTechId && selectedComplaint) {
      MockDB.addWork({
        title: `Dispatch: ${selectedComplaint.title}`,
        description: `Source Ticket: ${selectedComplaint.id}\n\nClient Detail: ${selectedComplaint.description}\n\nAdmin Instructions: ${responseNotes || 'Proceed with standard grid maintenance.'}`,
        priority: dispatchPriority,
        status: WorkStatus.NOT_STARTED,
        category: TaskCategory.FAULT_DETECTION,
        technicianId: selectedTechId
      });
      // Move complaint to IN_PROGRESS if dispatching
      MockDB.updateComplaint(id, ComplaintStatus.IN_PROGRESS, responseNotes);
    }

    loadData();
    setSelectedComplaint(null);
    setResponseNotes('');
    setSelectedTechId('');
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <Link to="/admin" className="inline-flex items-center space-x-2 text-indigo-600 font-black mb-6 hover:text-indigo-800 transition-colors uppercase tracking-widest text-[10px]">
        <ArrowLeft size={16} strokeWidth={3} />
        <span>Back to Admin Dashboard</span>
      </Link>

      <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight uppercase italic">Complaints Desk</h1>
          <p className="text-gray-500 font-medium">Respond to customer issues and dispatch field engineering units</p>
        </div>
        <div className="flex bg-gray-100 p-1.5 rounded-2xl space-x-1 mt-4 md:mt-0">
          <button 
            onClick={() => setActiveFilter('all')}
            className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeFilter === 'all' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
          >
            All Tickets
          </button>
          <button 
            onClick={() => setActiveFilter('active')}
            className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeFilter === 'active' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
          >
            Active Only
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredComplaints.map(complaint => {
          const user = users.find(u => u.id === complaint.userId);
          return (
            <div key={complaint.id} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 flex flex-col hover:shadow-xl transition-all animate-in fade-in duration-300 group">
              <div className="flex justify-between items-start mb-6">
                <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest border ${
                  complaint.status === ComplaintStatus.PENDING ? 'bg-red-50 text-red-600 border-red-100' :
                  complaint.status === ComplaintStatus.IN_PROGRESS ? 'bg-blue-50 text-blue-600 border-blue-100' :
                  'bg-green-50 text-green-600 border-green-100'
                }`}>
                  {complaint.status.replace('_', ' ')}
                </span>
                <span className="text-gray-400 text-[10px] font-black uppercase tracking-widest">{new Date(complaint.date).toLocaleDateString()}</span>
              </div>

              <div className="mb-6">
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Consumer Info</p>
                <p className="text-sm font-black text-gray-900 leading-none mb-1">{user?.name || 'Unknown Consumer'}</p>
                <p className="text-[10px] text-gray-400 font-mono font-bold uppercase">{user?.meterNo}</p>
              </div>

              <h3 className="text-xl font-black text-gray-900 mb-2 leading-tight tracking-tight">{complaint.title}</h3>
              <p className="text-gray-500 text-sm mb-8 flex-1 leading-relaxed font-medium line-clamp-3">{complaint.description}</p>

              {complaint.notes && (
                <div className="mb-8 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 italic">
                  <p className="text-[9px] font-black text-indigo-300 uppercase tracking-widest mb-1">Logged Resolution Notes</p>
                  <p className="text-xs text-indigo-900 font-bold leading-relaxed">"{complaint.notes}"</p>
                </div>
              )}

              <div className="flex space-x-2 pt-6 border-t border-gray-50">
                <button 
                  onClick={() => {
                    setSelectedComplaint(complaint);
                    setResponseNotes(complaint.notes || '');
                  }}
                  className="w-full py-4 bg-indigo-600 text-white font-black rounded-2xl text-[10px] uppercase tracking-widest hover:bg-indigo-700 shadow-lg shadow-indigo-600/10 transition-all flex items-center justify-center space-x-2"
                >
                  <Edit3 size={16} />
                  <span>Review & Dispatch</span>
                </button>
              </div>
            </div>
          );
        })}
        {filteredComplaints.length === 0 && (
          <div className="col-span-full py-32 text-center bg-white rounded-[3rem] border border-dashed border-gray-100">
            <CheckCircle className="mx-auto text-indigo-50 mb-6" size={80} strokeWidth={1} />
            <p className="text-2xl font-black text-gray-900 tracking-tighter uppercase italic">All Clear</p>
            <p className="text-gray-400 font-bold tracking-tight">No citizen requests are currently awaiting attention.</p>
          </div>
        )}
      </div>

      {selectedComplaint && (
        <div 
          className="fixed inset-0 bg-indigo-950/40 backdrop-blur-md z-[100] flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setSelectedComplaint(null)}
        >
          <div 
            className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 cursor-default flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-10 overflow-y-auto">
                <div className="flex justify-between items-start mb-8">
                    <div>
                        <h2 className="text-3xl font-black text-gray-900 italic uppercase tracking-tighter">Ticket Resolution</h2>
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-1">Ref ID: #{selectedComplaint.id.toUpperCase()}</p>
                    </div>
                    <button onClick={() => setSelectedComplaint(null)} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                        <X size={24} strokeWidth={3} />
                    </button>
                </div>

                <div className="bg-gray-50 p-6 rounded-3xl mb-8 border border-gray-100">
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Citizen's Technical Report</p>
                    <h3 className="font-black text-gray-900 mb-2">{selectedComplaint.title}</h3>
                    <p className="text-gray-600 text-sm font-medium leading-relaxed">{selectedComplaint.description}</p>
                </div>

                <div className="space-y-8">
                <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Grid Deployment (Optional Specialist Dispatch)</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <select 
                            className="w-full px-5 py-4 rounded-2xl bg-white border border-gray-100 outline-none focus:ring-4 focus:ring-indigo-600/5 transition-all font-bold appearance-none cursor-pointer"
                            value={selectedTechId}
                            onChange={(e) => setSelectedTechId(e.target.value)}
                         >
                            <option value="">No Technician Assigned</option>
                            {technicians.map(tech => (
                                <option key={tech.id} value={tech.id}>{tech.name} (Engineer)</option>
                            ))}
                         </select>
                         <select 
                            className="w-full px-5 py-4 rounded-2xl bg-white border border-gray-100 outline-none focus:ring-4 focus:ring-indigo-600/5 transition-all font-bold appearance-none cursor-pointer"
                            value={dispatchPriority}
                            onChange={(e) => setDispatchPriority(e.target.value as WorkPriority)}
                            disabled={!selectedTechId}
                         >
                            {Object.values(WorkPriority).map(p => <option key={p} value={p}>{p} Priority</option>)}
                         </select>
                    </div>
                    {selectedTechId && (
                        <div className="mt-3 flex items-center space-x-2 text-[10px] font-bold text-amber-600 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-100">
                             <AlertTriangle size={12} />
                             <span>Assigning a technician will automatically spawn a new Work Order.</span>
                        </div>
                    )}
                </div>

                <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Official Response / Resolution Policy</label>
                    <textarea
                    rows={4}
                    className="w-full px-6 py-4 rounded-3xl border border-gray-100 outline-none focus:ring-4 focus:ring-indigo-600/5 bg-gray-50 transition-all resize-none font-medium text-gray-900 placeholder:text-gray-300"
                    placeholder="Provide technical instructions or feedback to the citizen..."
                    value={responseNotes}
                    onChange={(e) => setResponseNotes(e.target.value)}
                    ></textarea>
                </div>

                <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Final Status State</label>
                    <div className="flex bg-gray-50 p-1.5 rounded-2xl space-x-2">
                    {[ComplaintStatus.PENDING, ComplaintStatus.IN_PROGRESS, ComplaintStatus.RESOLVED].map(s => (
                        <button
                        key={s}
                        onClick={() => setSelectedComplaint({...selectedComplaint, status: s})}
                        className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                            selectedComplaint.status === s ? 'bg-white text-indigo-600 shadow-sm border border-indigo-100' : 'text-gray-400 hover:text-gray-600'
                        }`}
                        >
                        {s.replace('_', ' ')}
                        </button>
                    ))}
                    </div>
                </div>

                <div className="flex space-x-4 pt-4">
                    <button 
                    onClick={() => setSelectedComplaint(null)}
                    className="flex-1 py-5 bg-gray-50 text-gray-400 font-black rounded-2xl hover:bg-gray-100 uppercase tracking-widest text-[10px]"
                    >
                    Cancel
                    </button>
                    <button 
                    onClick={() => handleUpdate(selectedComplaint.id, selectedComplaint.status)}
                    className="flex-[2] py-5 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-600/20 uppercase tracking-widest text-[10px] flex items-center justify-center space-x-2"
                    >
                    <ShieldCheck size={18} />
                    <span>Done</span>
                    </button>
                </div>
                </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminComplaints;
