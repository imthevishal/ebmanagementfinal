
import React, { useState } from 'react';
import { User } from '../../types';
import { Mail, MapPin, Hash, Shield, Calendar, Edit2, Save, X, CheckCircle, ArrowLeft } from 'lucide-react';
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
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    setTimeout(() => {
      const updated = MockDB.updateUser(user.id, { name, address });
      if (updated) {
        onUpdate(updated);
        setIsEditing(false);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      }
      setIsLoading(false);
    }, 1000);
  };

  const cancelEdit = () => {
    setName(user.name);
    setAddress(user.address);
    setIsEditing(false);
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <Link to="/" className="inline-flex items-center space-x-2 text-indigo-600 font-black mb-6 hover:text-indigo-800 transition-colors uppercase tracking-widest text-[10px]">
        <ArrowLeft size={16} strokeWidth={3} />
        <span>Back to Dashboard</span>
      </Link>

      <header className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-indigo-900 uppercase italic tracking-tighter">Resident Identity</h1>
          <p className="text-gray-500 font-medium">Configure your grid connectivity profile</p>
        </div>
        {showSuccess && (
          <div className="flex items-center space-x-2 bg-green-50 text-green-600 px-5 py-3 rounded-2xl border border-green-100 animate-in fade-in duration-300">
            <CheckCircle size={18} />
            <span className="text-[10px] font-black uppercase tracking-widest">Update Transmitted</span>
          </div>
        )}
      </header>

      <div className="bg-white rounded-[3rem] shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-indigo-600 h-32 relative">
          <div className="absolute -bottom-12 left-10 w-24 h-24 bg-white rounded-[2rem] shadow-2xl border-4 border-white flex items-center justify-center overflow-hidden">
             <div className="w-full h-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-black text-4xl italic">
              {name.charAt(0)}
             </div>
          </div>
        </div>
        
        <div className="pt-20 pb-12 px-10">
          <form onSubmit={handleSave}>
            <div className="flex justify-between items-start mb-12">
              <div className="flex-1 max-w-md">
                {isEditing ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Legal Full Name <span className="text-red-500">*</span></label>
                      <input 
                        type="text" 
                        required
                        className="text-2xl font-black text-gray-900 bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 w-full outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 transition-all"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <h2 className="text-4xl font-black text-gray-900 tracking-tighter mb-1">{user.name}</h2>
                    <div className="inline-flex items-center px-3 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-[0.2em] rounded-lg">
                      {user.role} Identity Access
                    </div>
                  </>
                )}
              </div>
              
              <div className="flex space-x-3">
                {isEditing ? (
                  <>
                    <button 
                      type="button"
                      onClick={cancelEdit}
                      className="p-4 bg-gray-50 text-gray-400 rounded-2xl hover:bg-gray-100 transition-colors"
                    >
                      <X size={20} strokeWidth={3} />
                    </button>
                    <button 
                      type="submit"
                      disabled={isLoading}
                      className="flex items-center space-x-3 px-8 py-4 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20 disabled:opacity-50 uppercase tracking-widest text-[10px]"
                    >
                      {isLoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <Save size={18} strokeWidth={3} />}
                      <span>Apply Changes</span>
                    </button>
                  </>
                ) : (
                  <button 
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="flex items-center space-x-2 px-8 py-4 bg-indigo-50 text-indigo-600 font-black rounded-2xl hover:bg-indigo-100 transition-all uppercase tracking-widest text-[10px] border border-indigo-100 shadow-sm"
                  >
                    <Edit2 size={16} strokeWidth={3} />
                    <span>Edit Profile</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-8">
                <div className="flex items-center space-x-6">
                  <div className="p-4 bg-gray-50 text-gray-400 rounded-[1.25rem] shadow-inner">
                    <Mail size={22} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Communication Channel</p>
                    <p className="text-gray-500 font-bold text-sm bg-gray-100/50 px-3 py-1 rounded-lg border border-gray-100 select-none cursor-not-allowed">
                      {user.email} <span className="text-[8px] italic ml-2 opacity-50">(Primary System Relay)</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-6">
                  <div className="p-4 bg-gray-50 text-gray-400 rounded-[1.25rem] shadow-inner">
                    <MapPin size={22} />
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Installation Premises {isEditing && <span className="text-red-500">*</span>}</p>
                    {isEditing ? (
                      <textarea 
                        required
                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-indigo-600/5 focus:border-indigo-600 transition-all text-sm font-bold resize-none"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        rows={3}
                        placeholder="Detailed service address..."
                      />
                    ) : (
                      <p className="text-gray-900 font-bold text-sm leading-relaxed">{user.address}</p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center space-x-6">
                  <div className="p-4 bg-gray-50 text-gray-400 rounded-[1.25rem] shadow-inner">
                    <Calendar size={22} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Network Enrollment</p>
                    <p className="text-gray-900 font-black text-sm">{new Date(user.createdAt).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-8 bg-gray-50/50 p-8 rounded-[2.5rem] border border-gray-50">
                <div className="flex items-center space-x-6">
                  <div className="p-4 bg-white text-indigo-600 rounded-[1.25rem] shadow-sm">
                    <Hash size={22} strokeWidth={3} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Assigned Smart Meter</p>
                    <p className="text-indigo-900 font-mono font-black text-xl tracking-tighter">{user.meterNo}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-6">
                  <div className="p-4 bg-white text-green-600 rounded-[1.25rem] shadow-sm">
                    <Shield size={22} strokeWidth={3} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Grid Security State</p>
                    <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <p className="text-green-600 font-black text-xs uppercase tracking-widest">Active & Verified</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
