import { Timestamp } from 'firebase/firestore';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

export interface Room {
  id: string;
  name: string;
  type: string;
  status: 'available' | 'occupied';
  prices: {
    hourly: number;
    overnight: number;
    daily: number;
    monthly: number;
  };
}

export interface ServiceItem {
  name: string;
  price: number;
  quantity: number;
}

export interface Booking {
  id: string;
  roomId: string;
  customerName: string;
  customerPhone?: string;
  customerIdCard?: string;
  checkInTime: Timestamp;
  checkOutTime?: Timestamp;
  pricingType: 'hourly' | 'overnight' | 'daily' | 'monthly';
  durationHours?: number;
  durationDays?: number;
  durationMonths?: number;
  services?: ServiceItem[];
  totalAmount?: number;
  status: 'active' | 'completed';
  staffId?: string;
  checkOutStaffId?: string;
}

export interface Service {
  id: string;
  name: string;
  price: number;
}

export interface Customer {
  id: string;
  name: string;
  phone?: string;
  idCard: string;
  lastVisit?: Timestamp;
}

export interface DailyStat {
  date: string;
  totalRevenue: number;
  totalBookings: number;
}

export interface UserProfile {
  id: string;
  email: string | null;
  displayName: string | null;
  role: 'admin' | 'staff';
  photoURL?: string;
  createdAt?: Timestamp;
}
