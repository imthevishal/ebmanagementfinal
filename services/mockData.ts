
import React from 'react';
import { User, Bill, Complaint, Work, BillStatus, ComplaintStatus, WorkStatus, WorkPriority, UserRole, Payment, Technician, TaskCategory } from '../types';

const STORAGE_KEYS = {
  USERS: 'vf_users',
  BILLS: 'vf_bills',
  COMPLAINTS: 'vf_complaints',
  WORKS: 'vf_works',
  PAYMENTS: 'vf_payments',
  TECHNICIANS: 'vf_technicians'
};

const notifyUpdate = () => {
  window.dispatchEvent(new Event('storage'));
  window.dispatchEvent(new CustomEvent('voltflow_data_update'));
};

const initialTechnicians: Technician[] = [
  { id: 'T1', name: 'Alex Rivera', specialization: TaskCategory.LINE_MAINTENANCE, phone: '+91 98821-00212', status: 'AVAILABLE' },
  { id: 'T2', name: 'Sarah Chen', specialization: TaskCategory.FAULT_DETECTION, phone: '+91 98821-00213', status: 'ON_FIELD' },
  { id: 'T3', name: 'Marcus Thorne', specialization: TaskCategory.SUBSTATION_SUPPORT, phone: '+91 98821-00214', status: 'AVAILABLE' },
  { id: 'T4', name: 'Elena Vance', specialization: TaskCategory.METER_CONNECTION, phone: '+91 98821-00215', status: 'OFF_DUTY' }
];

const initialUsers: User[] = [
  { id: '1', name: 'System Admin', username: 'admin', email: 'admin@voltflow.com', password: 'admin123', address: 'HQ', meterNo: 'ADMIN-001', role: UserRole.ADMIN, createdAt: new Date('2024-01-01').toISOString(), isOnline: false },
  { id: '2', name: 'John Doe', username: 'johndoe', email: 'john@example.com', password: 'user123', address: '123 Power Lane', meterNo: 'MTR-88291', role: UserRole.USER, createdAt: new Date('2024-01-01').toISOString(), isOnline: false },
  { id: '3', name: 'Jane Smith', username: 'janesmith', email: 'jane@example.com', password: 'user123', address: '456 Lightning Blvd', meterNo: 'MTR-99381', role: UserRole.USER, createdAt: new Date('2024-01-01').toISOString(), isOnline: false },
  { id: 'T1', name: 'Alex Rivera', username: 'arivera', email: 'alex@voltflow.com', password: 'tech123', address: 'Tech Hub A', meterNo: 'TECH-001', role: UserRole.TECHNICIAN, createdAt: new Date('2024-01-01').toISOString(), isOnline: false },
  { id: 'T2', name: 'Sarah Chen', username: 'schen', email: 'sarah@voltflow.com', password: 'tech123', address: 'Tech Hub B', meterNo: 'TECH-002', role: UserRole.TECHNICIAN, createdAt: new Date('2024-01-01').toISOString(), isOnline: false }
];

const initialBills: Bill[] = [
  { id: 'B101', userId: '2', month: 'October 2024', prevReading: 4500, currReading: 4750, units: 250, amount: 1875, status: BillStatus.PAID, dueDate: '2024-11-10' },
  { id: 'B102', userId: '2', month: 'November 2024', prevReading: 4750, currReading: 5120, units: 370, amount: 2775, status: BillStatus.PAID, dueDate: '2024-12-10' },
  { id: 'B103', userId: '2', month: 'December 2024', prevReading: 5120, currReading: 5450, units: 330, amount: 2475, status: BillStatus.UNPAID, dueDate: '2025-01-10' },
  { id: 'B201', userId: '3', month: 'November 2024', prevReading: 2100, currReading: 2350, units: 250, amount: 1875, status: BillStatus.PAID, dueDate: '2024-12-10' },
  { id: 'B202', userId: '3', month: 'December 2024', prevReading: 2350, currReading: 2780, units: 430, amount: 3225, status: BillStatus.UNPAID, dueDate: '2025-01-10' }
];

const initialWorks: Work[] = [
  { id: 'W001', title: 'Sector 4 Feeder Maintenance', description: 'Inspecting high voltage lines after storm.', priority: WorkPriority.HIGH, status: WorkStatus.IN_PROGRESS, category: TaskCategory.LINE_MAINTENANCE, technicianId: 'T1', createdDate: new Date('2024-12-15').toISOString() },
  { id: 'W002', title: 'Block B Smart Meter Deployment', description: 'Upgrading legacy meters to IoT-enabled grid units.', priority: WorkPriority.LOW, status: WorkStatus.NOT_STARTED, category: TaskCategory.METER_CONNECTION, technicianId: 'T2', createdDate: new Date('2024-12-18').toISOString() },
  { id: 'W003', title: 'Phase Spike Investigation', description: 'Investigating power quality reports in Area 7.', priority: WorkPriority.MEDIUM, status: WorkStatus.COMPLETED, category: TaskCategory.FAULT_DETECTION, technicianId: 'T1', createdDate: new Date('2024-12-10').toISOString() },
  { id: 'W004', title: 'Substation Relay Calibration', description: 'Routine calibration of protection relays.', priority: WorkPriority.MEDIUM, status: WorkStatus.COMPLETED, category: TaskCategory.SUBSTATION_SUPPORT, technicianId: 'T1', createdDate: new Date('2024-12-05').toISOString() },
  { id: 'W005', title: 'Main Street Line Cleanup', description: 'Trimming branches near power lines.', priority: WorkPriority.LOW, status: WorkStatus.COMPLETED, category: TaskCategory.LINE_MAINTENANCE, technicianId: 'T1', createdDate: new Date('2024-11-20').toISOString() },
  { id: 'W006', title: 'Apartment Complex Fault', description: 'Repairing underground cable fault.', priority: WorkPriority.HIGH, status: WorkStatus.COMPLETED, category: TaskCategory.FAULT_DETECTION, technicianId: 'T2', createdDate: new Date('2024-11-15').toISOString() },
  { id: 'W007', title: 'Primary Transformer Cooling', description: 'Replacing cooling fans on primary transformer.', priority: WorkPriority.MEDIUM, status: WorkStatus.NOT_STARTED, category: TaskCategory.SUBSTATION_SUPPORT, technicianId: 'T1', createdDate: new Date('2024-12-22').toISOString() }
];

const initialComplaints: Complaint[] = [
  { id: 'C001', userId: '2', title: 'Grid Power Outage', description: 'No power since morning in Sector 2. Please check transformer.', status: ComplaintStatus.IN_PROGRESS, date: new Date('2024-12-19').toISOString(), notes: 'Technician dispatched to site.' },
  { id: 'C002', userId: '3', title: 'Voltage Spike/Drop', description: 'Lights are flickering constantly in the kitchen.', status: ComplaintStatus.PENDING, date: new Date('2024-12-20').toISOString() }
];

const initialPayments: Payment[] = [
  { id: 'P001', billId: 'B101', userId: '2', amount: 1875, date: '2024-11-05', mode: 'Credit Card' },
  { id: 'P002', billId: 'B102', userId: '2', amount: 2775, date: '2024-12-04', mode: 'UPI Payment' },
  { id: 'P003', billId: 'B201', userId: '3', amount: 1875, date: '2024-12-08', mode: 'UPI Payment' }
];

const initData = () => {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(initialUsers));
    // Seed initial users for immediate visual data
    initialUsers.forEach(u => {
      if (u.role === UserRole.USER && !initialBills.some(b => b.userId === u.id)) {
        MockDB.seedUserHistoricalData(u.id);
      }
      if (u.role === UserRole.TECHNICIAN && !initialWorks.some(w => w.technicianId === u.id)) {
        MockDB.seedTechnicianHistoricalData(u.id);
      }
    });
  }
  if (!localStorage.getItem(STORAGE_KEYS.TECHNICIANS)) localStorage.setItem(STORAGE_KEYS.TECHNICIANS, JSON.stringify(initialTechnicians));
  if (!localStorage.getItem(STORAGE_KEYS.BILLS)) localStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(initialBills));
  if (!localStorage.getItem(STORAGE_KEYS.WORKS)) localStorage.setItem(STORAGE_KEYS.WORKS, JSON.stringify(initialWorks));
  if (!localStorage.getItem(STORAGE_KEYS.COMPLAINTS)) localStorage.setItem(STORAGE_KEYS.COMPLAINTS, JSON.stringify(initialComplaints));
  if (!localStorage.getItem(STORAGE_KEYS.PAYMENTS)) localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(initialPayments));
};

initData();

export const MockDB = {
  getUsers: (): User[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]'),
  getTechnicians: (): Technician[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.TECHNICIANS) || '[]'),
  
  addUser: (user: User) => {
    const users = MockDB.getUsers();
    users.push({ ...user, isOnline: false });
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    // Provision historical data based on role
    if (user.role === UserRole.USER) {
        MockDB.seedUserHistoricalData(user.id);
    } else if (user.role === UserRole.TECHNICIAN) {
        MockDB.seedTechnicianHistoricalData(user.id);
    }
    
    notifyUpdate();
  },

  seedUserHistoricalData: (userId: string) => {
    const months = ['August', 'September', 'October', 'November', 'December'];
    const unitsData = [180, 240, 310, 290, 425];
    let currentReading = 500;

    months.forEach((month, idx) => {
        const units = unitsData[idx];
        const prevReading = currentReading;
        currentReading += units;
        const amount = units * 7.5 + 150;
        
        // Final month is UNPAID, others are PAID
        const status = (idx === months.length - 1) ? BillStatus.UNPAID : BillStatus.PAID;
        const dueDate = `2024-${idx + 8}-15`;

        // Generate appliance usage
        const applianceUsage = [
          { name: 'Air Conditioner', units: Math.floor(units * 0.4), percentage: 40 },
          { name: 'Television', units: Math.floor(units * 0.15), percentage: 15 },
          { name: 'Washing Machine', units: Math.floor(units * 0.1), percentage: 10 },
          { name: 'Refrigerator', units: Math.floor(units * 0.2), percentage: 20 },
          { name: 'Others', units: Math.floor(units * 0.15), percentage: 15 },
        ];

        const newBill = MockDB.addBill({
            userId,
            month: `${month} 2024`,
            prevReading,
            currReading: currentReading,
            units,
            amount,
            status,
            dueDate,
            applianceUsage
        });

        if (status === BillStatus.PAID) {
            const payments = MockDB.getPayments();
            payments.push({
                id: 'P_SEED_' + Math.random().toString(36).substr(2, 6).toUpperCase(),
                billId: newBill.id,
                userId,
                amount,
                date: new Date(2024, idx + 7, 5).toISOString(),
                mode: 'Auto-Settled'
            });
            localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(payments));
        }
    });
  },

  seedTechnicianHistoricalData: (techId: string) => {
    const categories = Object.values(TaskCategory);
    const priorities = Object.values(WorkPriority);
    
    // Generate 10 completed missions for graph and impact
    for (let i = 0; i < 10; i++) {
        const date = new Date();
        // Spread across last 7 days for the weekly graph
        date.setDate(date.getDate() - Math.floor(Math.random() * 7));
        
        // Fix: passing createdDate to addWork which now accepts it optionally
        MockDB.addWork({
            title: `Seeded Mission ${i + 1}`,
            description: `Historical grid maintenance mission successfully completed by field operative.`,
            priority: priorities[Math.floor(Math.random() * priorities.length)],
            status: WorkStatus.COMPLETED,
            category: categories[Math.floor(Math.random() * categories.length)],
            technicianId: techId,
            createdDate: date.toISOString()
        });
    }
    
    // Add one active mission for immediate action
    MockDB.addWork({
        title: `Pending Grid Fault`,
        description: `Active fault detected in sub-sector ${Math.floor(Math.random() * 10)}. Immediate response required.`,
        priority: WorkPriority.HIGH,
        status: WorkStatus.NOT_STARTED,
        category: TaskCategory.FAULT_DETECTION,
        technicianId: techId
    });
  },

  addTechnician: (tech: Omit<Technician, 'id'>) => {
    const techs = MockDB.getTechnicians();
    const newTech = { ...tech, id: 'T' + Math.random().toString(36).substr(2, 4).toUpperCase() };
    techs.push(newTech);
    localStorage.setItem(STORAGE_KEYS.TECHNICIANS, JSON.stringify(techs));
    notifyUpdate();
    return newTech;
  },

  updateTechnician: (id: string, updates: Partial<Technician>) => {
    const techs = MockDB.getTechnicians();
    const idx = techs.findIndex(t => t.id === id);
    if (idx !== -1) {
      techs[idx] = { ...techs[idx], ...updates };
      localStorage.setItem(STORAGE_KEYS.TECHNICIANS, JSON.stringify(techs));
      notifyUpdate();
    }
  },

  deleteTechnician: (id: string) => {
    const techs = MockDB.getTechnicians().filter(t => t.id !== id);
    localStorage.setItem(STORAGE_KEYS.TECHNICIANS, JSON.stringify(techs));
    notifyUpdate();
  },

  updateUserStatus: (userId: string, isOnline: boolean) => {
    const users = MockDB.getUsers();
    const idx = users.findIndex(u => u.id === userId);
    if (idx !== -1) {
      users[idx].isOnline = isOnline;
      if (isOnline) users[idx].lastLogin = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      notifyUpdate();
    }
  },

  updateUser: (id: string, updates: Partial<User>) => {
    const users = MockDB.getUsers();
    const idx = users.findIndex(u => u.id === id);
    if (idx !== -1) {
      const updatedUser = { ...users[idx], ...updates };
      users[idx] = updatedUser;
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      notifyUpdate();
      return updatedUser;
    }
    return null;
  },

  deleteUser: (id: string) => {
    const users = MockDB.getUsers().filter(u => u.id !== id);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    notifyUpdate();
  },

  changePassword: (id: string, newPass: string) => {
    const users = MockDB.getUsers();
    const idx = users.findIndex(u => u.id === id);
    if (idx !== -1) {
      users[idx].password = newPass;
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      notifyUpdate();
    }
  },

  getBills: (): Bill[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.BILLS) || '[]'),
  getUserBills: (userId: string): Bill[] => 
    MockDB.getBills().filter((b: Bill) => b.userId === userId),
  
  getComplaints: (): Complaint[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.COMPLAINTS) || '[]'),
  getUserComplaints: (userId: string): Complaint[] => 
    MockDB.getComplaints().filter((c: Complaint) => c.userId === userId),
  
  getWorks: (): Work[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.WORKS) || '[]'),
  getPayments: (): Payment[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.PAYMENTS) || '[]'),

  addBill: (bill: Omit<Bill, 'id'>) => {
    const bills = MockDB.getBills();
    const newBill = { ...bill, id: 'B' + Math.random().toString(36).substr(2, 6).toUpperCase() };
    bills.push(newBill);
    localStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(bills));
    notifyUpdate();
    return newBill;
  },

  updateBill: (id: string, updates: Partial<Bill>) => {
    const bills = MockDB.getBills();
    const idx = bills.findIndex(b => b.id === id);
    if (idx !== -1) {
      bills[idx] = { ...bills[idx], ...updates };
      localStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(bills));
      notifyUpdate();
    }
  },

  generateMassBills: (month: string, dueDate: string) => {
    const users = MockDB.getUsers().filter(u => u.role === UserRole.USER);
    let count = 0;
    users.forEach(u => {
      const bills = MockDB.getUserBills(u.id);
      if (!bills.some(b => b.month === month)) {
        const lastBill = bills[0];
        const prevR = lastBill ? lastBill.currReading : 1000;
        const currR = prevR + Math.floor(Math.random() * 500) + 100;
        const units = currR - prevR;
        const applianceUsage = [
          { name: 'Air Conditioner', units: Math.floor(units * 0.4), percentage: 40 },
          { name: 'Television', units: Math.floor(units * 0.15), percentage: 15 },
          { name: 'Washing Machine', units: Math.floor(units * 0.1), percentage: 10 },
          { name: 'Refrigerator', units: Math.floor(units * 0.2), percentage: 20 },
          { name: 'Others', units: Math.floor(units * 0.15), percentage: 15 },
        ];
        MockDB.addBill({
          userId: u.id,
          month,
          prevReading: prevR,
          currReading: currR,
          units,
          amount: units * 7.5 + 150,
          status: BillStatus.UNPAID,
          dueDate,
          applianceUsage
        });
        count++;
      }
    });
    return count;
  },

  payBill: (billId: string, userId: string, mode: string = 'Online') => {
    const bills = MockDB.getBills();
    const index = bills.findIndex(b => b.id === billId);
    if (index !== -1) {
      bills[index].status = BillStatus.PAID;
      localStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(bills));
      
      const payments = MockDB.getPayments();
      payments.push({
        id: 'P' + Math.random().toString(36).substr(2, 6).toUpperCase(),
        billId,
        userId,
        amount: bills[index].amount,
        date: new Date().toISOString(),
        mode
      });
      localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(payments));
      notifyUpdate();
    }
  },

  addComplaint: (complaint: Omit<Complaint, 'id' | 'status' | 'date'>) => {
    const complaints = MockDB.getComplaints();
    const newComplaint: Complaint = {
      ...complaint,
      id: 'C' + Math.random().toString(36).substr(2, 6).toUpperCase(),
      status: ComplaintStatus.PENDING,
      date: new Date().toISOString()
    };
    complaints.push(newComplaint);
    localStorage.setItem(STORAGE_KEYS.COMPLAINTS, JSON.stringify(complaints));
    notifyUpdate();
    return newComplaint;
  },

  updateComplaint: (id: string, status: ComplaintStatus, notes: string) => {
    const complaints = MockDB.getComplaints();
    const idx = complaints.findIndex(c => c.id === id);
    if (idx !== -1) {
      complaints[idx].status = status;
      complaints[idx].notes = notes;
      localStorage.setItem(STORAGE_KEYS.COMPLAINTS, JSON.stringify(complaints));
      notifyUpdate();
    }
  },

  // Fix: changed parameter type to optionally accept createdDate
  addWork: (work: Omit<Work, 'id' | 'createdDate'> & { createdDate?: string }) => {
    const works = MockDB.getWorks();
    const newWork: Work = {
      ...work,
      id: 'W' + Math.random().toString(36).substr(2, 6).toUpperCase(),
      // Fix: accessing createdDate which is now on the type
      createdDate: work.createdDate || new Date().toISOString()
    };
    works.push(newWork);
    localStorage.setItem(STORAGE_KEYS.WORKS, JSON.stringify(works));
    notifyUpdate();
    return newWork;
  },

  updateWork: (id: string, status: WorkStatus) => {
    const works = MockDB.getWorks();
    const idx = works.findIndex(w => w.id === id);
    if (idx !== -1) {
      works[idx].status = status;
      localStorage.setItem(STORAGE_KEYS.WORKS, JSON.stringify(works));
      notifyUpdate();
    }
  }
};
