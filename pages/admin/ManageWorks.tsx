
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { MockDB } from '../../services/mockData';
import { Work, WorkStatus, WorkPriority, TaskCategory, Technician, User, UserRole } from '../../types';
import { Plus, Wrench, Clock, CheckCircle, MoreHorizontal, ArrowLeft, User as UserIcon, HardHat, ShieldCheck, ListFilter, X } from 'lucide-react';

const ManageWorks: React.FC = () => {
  const [works, setWorks] = useState<Work[]>(MockDB.getWorks());
  const [allUsers, setAllUsers] = useState<User[]>(MockDB.getUsers());
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<WorkPriority>(WorkPriority.MEDIUM);
  const [category, setCategory] = useState<TaskCategory>(TaskCategory.LINE_MAINTENANCE);
  const [assignedTechId, setAssignedTechId] = useState('');

  const loadData = useCallback(() => {
    setWorks(MockDB.getWorks());
    setAllUsers(MockDB.getUsers());
  }, []);

  useEffect(() => {
    loadData();
    window.addEventListener('voltflow_data_update', loadData);
    return () => window.removeEventListener('voltflow_data_update', loadData);
  }, [loadData]);

  const technicians = allUsers.filter(u => u.role === UserRole.TECHNICIAN);

  const handleAddWork = (e: React.FormEvent) => {
    e.preventDefault();
    MockDB.addWork({ 
      title, 
      description, 
      priority, 
      status: WorkStatus.NOT_STARTED,
      category,
      technicianId: assignedTechId || undefined
    });
    setIsModalOpen(false);
    resetForm();
    loadData();
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setPriority(WorkPriority.MEDIUM);
    setCategory(TaskCategory.LINE_MAINTENANCE);
    setAssignedTechId('');
  };

  const updateStatus = (id: string, status: WorkStatus) => {
    MockDB.updateWork(id, status);
    loadData();
  };

  const getPriorityColor = (p: WorkPriority) => {
    switch(p) {
      case WorkPriority.HIGH: return 'bg-red-50 text-red-600 border-red-100';
      case WorkPriority.MEDIUM: return 'bg-amber-50 text-amber-600 border-amber-100';
      case WorkPriority.LOW: return 'bg-blue-50 text-blue-600 border-blue-100';
      default: return 'bg-gray-50 text-gray-600 border-gray-100';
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
            <Wrench className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">Maintenance Pipeline</h1>
            <p className="text-gray-500 font-medium italic">Assigning specialized technicians to grid infrastructure</p>
          </div>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="mt-4 md:mt-0 bg-indigo-600 text-white font-black py-4 px-8 rounded-2xl shadow-xl hover:bg-indigo-700 flex items-center space-x-2 transition-all hover:scale-105 active:scale-95 uppercase tracking-widest text-xs"
        >
          <Plus size={18} strokeWidth={3} />
          <span>New Deployment</span>
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {[WorkStatus.NOT_STARTED, WorkStatus.IN_PROGRESS, WorkStatus.COMPLETED].map(status => (
          <div key={status} className="bg-gray-50/50 p-6 rounded-[2.5rem] min-h-[600px] border border-gray-100">
            <div className="flex items-center justify-between mb-8 px-2">
              <h2 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center space-x-3">
                <div className={`w-2.5 h-2.5 rounded-full ${status === WorkStatus.IN_PROGRESS ? 'bg-amber-500' : status === WorkStatus.COMPLETED ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                <span>{status.replace('_', ' ')}</span>
              </h2>
              <span className="bg-white px-3 py-1 rounded-xl text-[10px] font-black text-gray-400 border border-gray-50 shadow-sm">
                {works.filter(w => w.status === status).length}
              </span>
            </div>

            <div className="space-y-5">
              {works.filter(w => w.status === status).map(work => {
                const assignedTech = technicians.find(t => t.id === work.technicianId);
                return (
                  <div key={work.id} className="bg-white p-6 rounded-[1.75rem] shadow-sm border border-gray-100 hover:shadow-xl transition-all border-b-4 border-b-indigo-50 animate-in fade-in slide-in-from-bottom-2 group">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="inline-flex items-center space-x-1.5 px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-lg text-[9px] font-black uppercase mb-2 tracking-tighter">
                          <HardHat size={10} />
                          <span>{work.category}</span>
                        </div>
                        <h3 className="font-bold text-gray-900 leading-tight text-sm">{work.title}</h3>
                      </div>
                      <MoreHorizontal size={18} className="text-gray-200 group-hover:text-gray-400 cursor-pointer" />
                    </div>
                    
                    <p className="text-[11px] text-gray-500 mb-6 leading-relaxed line-clamp-2">{work.description}</p>
                    
                    {assignedTech && (
                      <div className="mb-6 p-3 bg-gray-50 rounded-2xl flex items-center space-x-3 border border-gray-100">
                        <div className="w-8 h-8 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-600 font-black text-[10px]">
                           {assignedTech.name.charAt(0)}
                        </div>
                        <div>
                           <p className="text-[10px] font-black text-gray-900 leading-none mb-0.5">{assignedTech.name}</p>
                           <p className="text-[8px] text-gray-400 font-black uppercase tracking-widest">{assignedTech.isOnline ? 'Online' : 'Offline'}</p>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-5 border-t border-gray-50">
                      <div className={`px-2.5 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest border ${getPriorityColor(work.priority)}`}>
                        {work.priority}
                      </div>
                      <div className="flex space-x-1">
                        {status !== WorkStatus.NOT_STARTED && (
                          <button onClick={() => updateStatus(work.id, WorkStatus.NOT_STARTED)} className="p-2.5 hover:bg-gray-50 rounded-xl text-gray-300 transition-colors" title="De-escalate"><Clock size={16} /></button>
                        )}
                        {status !== WorkStatus.IN_PROGRESS && (
                          <button onClick={() => updateStatus(work.id, WorkStatus.IN_PROGRESS)} className="p-2.5 hover:bg-amber-50 rounded-xl text-amber-500 transition-colors" title="Dispatch"><Wrench size={16} /></button>
                        )}
                        {status !== WorkStatus.COMPLETED && (
                          <button onClick={() => updateStatus(work.id, WorkStatus.COMPLETED)} className="p-2.5 hover:bg-green-50 rounded-xl text-green-500 transition-colors" title="Mark Settled"><CheckCircle size={16} /></button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              {works.filter(w => w.status === status).length === 0 && (
                <div className="text-center py-24 opacity-30 select-none">
                  <Wrench size={40} className="mx-auto mb-4 text-gray-300" strokeWidth={1} />
                  <p className="text-[10px] font-black uppercase tracking-widest">No Active Assignments</p>
                </div>
              )}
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
            className="bg-white w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 cursor-default flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-10 overflow-y-auto">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-black text-gray-900 flex items-center space-x-3 italic uppercase tracking-tighter">
                <div className="p-2 bg-indigo-600 rounded-xl text-white shadow-lg">
                  <ShieldCheck size={24} />
                </div>
                <span>Schedule Grid Operation</span>
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-gray-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                <X size={28} strokeWidth={3} />
              </button>
            </div>
            
            <form onSubmit={handleAddWork} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Mission Brief (Title) <span className="text-red-500">*</span></label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Phase 3 Insulator Replacement"
                  className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 transition-all font-bold placeholder:text-gray-300"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Task Category <span className="text-red-500">*</span></label>
                  <select 
                    required
                    className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 transition-all font-bold appearance-none cursor-pointer"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as TaskCategory)}
                  >
                    {Object.values(TaskCategory).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Assign Specialist</label>
                  <select 
                    className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 transition-all font-bold appearance-none cursor-pointer"
                    value={assignedTechId}
                    onChange={(e) => setAssignedTechId(e.target.value)}
                  >
                    <option value="">Auto-Dispatch Later</option>
                    {technicians.map(t => (
                      <option key={t.id} value={t.id}>{t.name} (Engineer)</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Operation Criticality</label>
                <div className="flex bg-gray-50 p-1.5 rounded-2xl space-x-2">
                  {[WorkPriority.LOW, WorkPriority.MEDIUM, WorkPriority.HIGH].map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`flex-1 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${priority === p ? 'bg-white text-indigo-600 shadow-sm border border-indigo-100' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Technical Protocol Detail <span className="text-red-500">*</span></label>
                <textarea 
                  rows={3}
                  required
                  placeholder="Specific instructions for the dispatched technician..."
                  className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 transition-all resize-none font-medium placeholder:text-gray-300"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                ></textarea>
              </div>
              
              <div className="flex space-x-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-5 bg-gray-50 text-gray-400 font-black rounded-2xl hover:bg-gray-100 transition-colors uppercase tracking-widest text-[10px]"
                >
                  Discard
                </button>
                <button 
                  type="submit"
                  className="flex-[2] py-5 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-600/20 transition-all uppercase tracking-widest text-[10px]"
                >
                  Confirm Dispatch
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

export default ManageWorks;
