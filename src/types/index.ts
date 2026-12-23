export type ItemType = 'lost' | 'found';

export type ItemStatus = 'active' | 'returned' | 'closed' | 'expired' | 'hidden';

export type ItemCategory =
  | 'Electronics'
  | 'ID Cards'
  | 'Bags'
  | 'Books'
  | 'Accessories'
  | 'Water Bottles'
  | 'Keys'
  | 'Clothing'
  | 'Other';

export type CampusLocation =
  | 'Library'
  | 'Canteen'
  | 'Academic Block'
  | 'Laboratory'
  | 'Campus Entrance'
  | 'Parking Area'
  | 'Common Area'
  | 'Other';

export type CustodyStatus =
  | 'finder_holding'
  | 'collection_point';

export interface VerificationQuestion {
  id: string;
  prompt: string;
}

export interface ItemReport {
  id: string;
  type: ItemType;
  status: ItemStatus;
  title: string;
  category: ItemCategory;
  color: string;
  brand?: string;
  description: string;
  location: CampusLocation;
  locationDetail?: string;
  dateOccurred: string; // ISO date string YYYY-MM-DD
  createdAt: string; // ISO timestamp
  imageUrl?: string;
  imageIsLocal?: boolean;
  reporterId: string;
  reporterName: string;
  custodyStatus?: CustodyStatus;
  custodyNote?: string;
  verificationQuestions?: VerificationQuestion[];
  isDemoData?: boolean;
  flaggedCount?: number;
}

export type ClaimStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export interface ClaimAnswer {
  questionId: string;
  questionPrompt: string;
  answer: string;
}

export interface ClaimEvent {
  id: string;
  status: ClaimStatus | 'submitted' | 'handover_scheduled' | 'returned';
  label: string;
  note: string;
  timestamp: string;
}

export interface Claim {
  id: string;
  itemId: string;
  itemTitle: string;
  itemImageUrl?: string;
  itemCategory: ItemCategory;
  itemLocation: CampusLocation;
  claimantId: string;
  claimantName: string;
  ownerReporterId: string;
  status: ClaimStatus;
  answers: ClaimAnswer[];
  additionalDetails?: string;
  handoverNote?: string;
  returnConfirmed?: boolean;
  createdAt: string;
  updatedAt: string;
  timeline: ClaimEvent[];
}

export type NotificationType =
  | 'match'
  | 'claim_received'
  | 'claim_approved'
  | 'claim_rejected'
  | 'item_returned'
  | 'report_expired';

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  linkTo: string;
  read: boolean;
  createdAt: string;
}

export type UserRole = 'student' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  joinedAt: string;
  department?: string;
  semester?: string;
  suspended?: boolean;
  notificationPrefs: {
    matchAlerts: boolean;
    claimUpdates: boolean;
    expiryReminders: boolean;
  };
}

export interface ModerationFlag {
  id: string;
  itemId: string;
  itemTitle: string;
  reason: string;
  reportedBy: string;
  createdAt: string;
  status: 'open' | 'resolved' | 'dismissed';
}

export interface MatchSuggestion {
  sourceItem: ItemReport;
  candidateItem: ItemReport;
  demoScore: number; // Explicitly labeled as a simulated heuristic demo score
  matchedAttributes: string[];
}

export interface ItemFilters {
  query: string;
  type: 'all' | ItemType;
  category: 'all' | ItemCategory;
  location: 'all' | CampusLocation;
  dateRange: 'all' | '7d' | '30d' | '90d';
  sort: 'newest' | 'oldest';
  includeReturned?: boolean;
}

export const ITEM_CATEGORIES: ItemCategory[] = [
  'Electronics',
  'ID Cards',
  'Bags',
  'Books',
  'Accessories',
  'Water Bottles',
  'Keys',
  'Clothing',
  'Other',
];

export const CAMPUS_LOCATIONS: CampusLocation[] = [
  'Library',
  'Canteen',
  'Academic Block',
  'Laboratory',
  'Campus Entrance',
  'Parking Area',
  'Common Area',
  'Other',
];
