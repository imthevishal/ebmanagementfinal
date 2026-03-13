
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { User, UserRole } from './types';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import UserDashboard from './pages/user/Dashboard';
import ViewBills from './pages/user/ViewBills';
import PayBill from './pages/user/PayBill';
import Complaints from './pages/user/Complaints';
import Profile from './pages/user/Profile';
import AdminDashboard from './pages/admin/Dashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManageBills from './pages/admin/ManageBills';
import AdminComplaints from './pages/admin/ManageComplaints';
import ManageWorks from './pages/admin/ManageWorks';
import ManageTechnicians from './pages/admin/ManageTechnicians';
import ManagePayments from './pages/admin/ManagePayments';
import Reports from './pages/admin/Reports';
import AdminProfile from './pages/admin/Profile';
import TechnicianDashboard from './pages/technician/Dashboard';
import Sidebar from './components/Sidebar';
import EmailSimulator from './components/EmailSimulator';
import { MockDB } from './services/mockData';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('voltflow_user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      MockDB.updateUserStatus(parsedUser.id, true);
    }
    setIsLoaded(true);

    const handleUnload = () => {
      if (user) MockDB.updateUserStatus(user.id, false);
    };
    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, []);

  const login = (userData: User) => {
    setUser(userData);
    localStorage.setItem('voltflow_user', JSON.stringify(userData));
    MockDB.updateUserStatus(userData.id, true);
  };

  const logout = () => {
    if (user) MockDB.updateUserStatus(user.id, false);
    setUser(null);
    localStorage.removeItem('voltflow_user');
  };

  if (!isLoaded) return <div className="h-screen flex items-center justify-center bg-indigo-50">
    <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
  </div>;

  return (
    <Router>
      <div className="flex min-h-screen bg-gray-50">
        <EmailSimulator />
        {user && <Sidebar user={user} onLogout={logout} />}
        <main className={`flex-1 overflow-auto ${user ? 'md:ml-64' : ''}`}>
          <Routes>
            <Route path="/" element={
              user ? (
                user.role === UserRole.ADMIN ? <Navigate to="/admin" /> : 
                user.role === UserRole.TECHNICIAN ? <Navigate to="/technician" /> :
                <UserDashboard user={user} />
              ) : <LandingPage />
            } />

            <Route path="/login" element={user ? <Navigate to="/" /> : <Login onLogin={login} />} />
            <Route path="/register" element={user ? <Navigate to="/" /> : <Register />} />
            <Route path="/forgot-password" element={user ? <Navigate to="/" /> : <ForgotPassword />} />
            <Route path="/reset-password" element={user ? <Navigate to="/" /> : <ResetPassword />} />
            
            {/* User Routes */}
            <Route path="/bills" element={user && user.role === UserRole.USER ? <ViewBills user={user} /> : <Navigate to="/login" />} />
            <Route path="/pay/:billId" element={user && user.role === UserRole.USER ? <PayBill user={user} /> : <Navigate to="/login" />} />
            <Route path="/complaints" element={user && user.role === UserRole.USER ? <Complaints user={user} /> : <Navigate to="/login" />} />
            <Route path="/profile" element={user ? (
              user.role === UserRole.ADMIN ? <AdminProfile user={user} onUpdate={login} /> : <Profile user={user} onUpdate={login} />
            ) : <Navigate to="/login" />} />

            {/* Admin Routes */}
            <Route path="/admin" element={user && user.role === UserRole.ADMIN ? <AdminDashboard /> : <Navigate to="/login" />} />
            <Route path="/admin/users" element={user && user.role === UserRole.ADMIN ? <ManageUsers /> : <Navigate to="/login" />} />
            <Route path="/admin/bills" element={user && user.role === UserRole.ADMIN ? <ManageBills /> : <Navigate to="/login" />} />
            <Route path="/admin/payments" element={user && user.role === UserRole.ADMIN ? <ManagePayments /> : <Navigate to="/login" />} />
            <Route path="/admin/complaints" element={user && user.role === UserRole.ADMIN ? <AdminComplaints /> : <Navigate to="/login" />} />
            <Route path="/admin/works" element={user && user.role === UserRole.ADMIN ? <ManageWorks /> : <Navigate to="/login" />} />
            <Route path="/admin/technicians" element={user && user.role === UserRole.ADMIN ? <ManageTechnicians /> : <Navigate to="/login" />} />
            <Route path="/admin/reports" element={user && user.role === UserRole.ADMIN ? <Reports /> : <Navigate to="/login" />} />

            {/* Technician Routes */}
            <Route path="/technician" element={user && user.role === UserRole.TECHNICIAN ? <TechnicianDashboard user={user} /> : <Navigate to="/login" />} />
            
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;
