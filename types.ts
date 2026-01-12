
export type Role = 'UE' | 'E' | 'O' | 'B' | 'PL' | 'K' | 'Sekreterare';

export type UserRole = 'admin' | 'user';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  company?: string;
  role: UserRole;
}

export interface Attendee {
  id: string;
  role: Role | string; // Allow custom roles too
  name: string;
  email: string;
  initials: string;
  company: string;
  present: boolean;
}

export interface DistributionSubscriber {
  id: string;
  name: string;
  email: string;
  company: string;
  initials: string;
}

export interface ProtocolItem {
  id: string;
  originalMeetingNumber: number;
  itemNumber: number;
  text: string;
  responsibility: string;
  status: 'Open' | 'Closed';
  closedDate?: string;
  closedAtMeetingNumber?: number; // New field to track at which meeting it was closed
}

export interface ProtocolSection {
  id: string;
  title: string;
  items: ProtocolItem[];
}

export interface Protocol {
  id: string;
  projectId: string;
  meetingNumber: number;
  date: string;
  time?: string; // Added time field
  location: string;
  attendees: Attendee[];
  distributionList: DistributionSubscriber[];
  sections: ProtocolSection[];
  secretaryName: string; // New field for "Vid protokollet"
  adjusterName?: string;
  adjuster2Name?: string;
  createdAt: string;
  
  // Tracking fields
  isSent: boolean;
  sentDate?: string;
  sentViaPortal: boolean;
  openedByCount?: number; // Mock data for tracking
}

export interface Project {
  id: string;
  name: string;
  address: string;
  projectNumber: string;
  status: 'Active' | 'Archived';
  realEstateDesignation: string;
  client: string;
  description: string;
  stakeholders: Attendee[]; // Base list of participants for the project
}

export interface CompanyInfo {
  name: string;
  orgNumber: string;
  address: string;
  postalCode: string;
  city: string;
  bankgiro: string;
  vatNumber: string;
  defaultPaymentTerms?: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string; // BMP-1, BMP-2...
  userId: string;
  customerName: string;
  customerCompany: string;
  date: string;
  dueDate: string;
  amount: number;
  status: 'Skickad' | 'Kommande' | 'Betald' | 'Fel';
  period: string;
  planName: string;
  reference: string;
  email: string;
}

export type ViewState = 
  | 'LANDING' 
  | 'DASHBOARD' 
  | 'PROJECT_DETAILS' 
  | 'PROTOCOL_EDITOR' 
  | 'CONTACT'
  | 'USER_PORTAL'
  | 'ADMIN';

export interface SubscriptionPlan {
  id: 'monthly' | 'yearly';
  name: string;
  price: number;
  interval: string;
  features: string[];
}
