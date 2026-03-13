
export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER',
  TECHNICIAN = 'TECHNICIAN'
}

export enum BillStatus {
  PAID = 'PAID',
  UNPAID = 'UNPAID',
  OVERDUE = 'OVERDUE'
}

export enum ComplaintStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED'
}

export enum WorkStatus {
  NOT_STARTED = 'NOT_STARTED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED'
}

export enum WorkPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH'
}

export enum TaskCategory {
  LINE_MAINTENANCE = 'Line Maintenance',
  FAULT_DETECTION = 'Fault Detection',
  METER_CONNECTION = 'Meter & Connection',
  SUBSTATION_SUPPORT = 'Substation Support',
  SAFETY_WORK = 'Safety Work'
}

export interface Technician {
  id: string;
  name: string;
  specialization: TaskCategory;
  phone: string;
  status: 'AVAILABLE' | 'ON_FIELD' | 'OFF_DUTY';
}

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  password?: string;
  address: string;
  meterNo: string;
  role: UserRole;
  createdAt: string;
  isOnline?: boolean;
  lastLogin?: string;
  specialization?: TaskCategory; // Added for Technician users
}

export interface ApplianceUsage {
  name: string;
  units: number;
  percentage: number;
}

export interface Bill {
  id: string;
  userId: string;
  month: string;
  prevReading: number;
  currReading: number;
  units: number;
  amount: number;
  status: BillStatus;
  dueDate: string;
  applianceUsage?: ApplianceUsage[];
}

export interface Payment {
  id: string;
  billId: string;
  userId: string;
  amount: number;
  date: string;
  mode: string;
}

export interface Complaint {
  id: string;
  userId: string;
  title: string;
  description: string;
  status: ComplaintStatus;
  date: string;
  notes?: string;
}

export interface Work {
  id: string;
  title: string;
  description: string;
  priority: WorkPriority;
  status: WorkStatus;
  category: TaskCategory;
  technicianId?: string;
  createdDate: string;
}
