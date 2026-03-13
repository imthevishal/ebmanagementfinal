
import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Receipt, 
  CreditCard, 
  MessageSquare, 
  User as UserIcon, 
  LogOut,
  Users,
  Wrench,
  Zap,
  BarChart3,
  DollarSign,
  HardHat,
  ShieldCheck
} from 'lucide-react';
import { User, UserRole } from '../types';

interface SidebarProps {
  user: User;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ user, onLogout }) => {
  const isAdmin = user.role === UserRole.ADMIN;
  const isTechnician = user.role === UserRole.TECHNICIAN;

  const userLinks = [
    { to: '/', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { to: '/bills', icon: <Receipt size={20} />, label: 'My Bills' },
    { to: '/complaints', icon: <MessageSquare size={20} />, label: 'Complaints' },
    { to: '/profile', icon: <UserIcon size={20} />, label: 'Profile' },
  ];

  const adminLinks = [
    { to: '/admin', icon: <LayoutDashboard size={20} />, label: 'Admin Dashboard' },
    { to: '/admin/users', icon: <Users size={20} />, label: 'Manage Users' },
    { to: '/admin/bills', icon: <Receipt size={20} />, label: 'Manage Bills' },
    { to: '/admin/payments', icon: <DollarSign size={20} />, label: 'Payments' },
    { to: '/admin/complaints', icon: <MessageSquare size={20} />, label: 'Complaints' },
    { to: '/admin/works', icon: <Wrench size={20} />, label: 'Work Management' },
    { to: '/admin/technicians', icon: <HardHat size={20} />, label: 'Manage Technicians' },
    { to: '/admin/reports', icon: <BarChart3 size={20} />, label: 'Reports' },
    { to: '/profile', icon: <UserIcon size={20} />, label: 'My Profile' },
  ];

  const technicianLinks = [
    { to: '/technician', icon: <LayoutDashboard size={20} />, label: 'Mission Control' },
    { to: '/profile', icon: <UserIcon size={20} />, label: 'Engineer Profile' },
  ];

  const links = isAdmin ? adminLinks : isTechnician ? technicianLinks : userLinks;

  return (
    <div className="fixed left-0 top-0 bottom-0 w-64 bg-indigo-950 text-white z-50 hidden md:flex flex-col border-r border-indigo-900 shadow-xl">
      <div className="p-8 flex items-center space-x-3">
        <div className="bg-yellow-400 p-2.5 rounded-xl shadow-lg shadow-yellow-500/20">
          <Zap size={24} className="text-indigo-950 fill-current" />
        </div>
        <div>
          <span className="text-2xl font-black tracking-tighter uppercase italic">VoltFlow</span>
          <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mt-[-2px]">
            {isAdmin ? 'Admin Panel' : isTechnician ? 'Field Ops' : 'Consumer'}
          </p>
        </div>
      </div>

      <nav className="flex-1 mt-6 px-4 space-y-1.5 overflow-y-auto custom-scrollbar">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => 
              `flex items-center space-x-3 p-3.5 rounded-xl transition-all duration-200 group ${
                isActive 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' 
                : 'text-indigo-300 hover:bg-indigo-900 hover:text-white'
              }`
            }
          >
            <span className="transition-transform group-hover:scale-110">{link.icon}</span>
            <span className="font-semibold text-sm">{link.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-6 bg-indigo-900/50 mt-auto border-t border-indigo-900">
        <div className="mb-6 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-700 flex items-center justify-center font-bold text-lg overflow-hidden">
             {user.name.charAt(0)}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs text-indigo-300 font-medium">Identity Active</p>
            <p className="text-sm font-bold truncate">{user.name}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="flex items-center space-x-3 w-full p-3.5 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white rounded-xl transition-all duration-200 font-bold text-sm"
        >
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
