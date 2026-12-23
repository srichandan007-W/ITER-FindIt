import {
  AppNotification,
  Claim,
  ItemReport,
  ModerationFlag,
  UserProfile,
} from '../types';

export const HERO_IMAGE = '/src/assets/images/hero_campus_editorial_1798015792697.jpg';

export const DEMO_USERS: UserProfile[] = [
  {
    id: 'user-priyabrat',
    name: 'Priyabrat Sahu',
    email: 'priyabrat.sahu@iter.example',
    role: 'student',
    joinedAt: '2026-08-14',
    department: 'Computer Science & Engineering',
    semester: '5th Semester',
    suspended: false,
    notificationPrefs: {
      matchAlerts: true,
      claimUpdates: true,
      expiryReminders: true,
    },
  },
  {
    id: 'user-admin',
    name: 'Debasish Nayak',
    email: 'moderator@iter.example',
    role: 'admin',
    joinedAt: '2026-07-02',
    department: 'Campus Student Support (Demo)',
    suspended: false,
    notificationPrefs: {
      matchAlerts: true,
      claimUpdates: true,
      expiryReminders: false,
    },
  },
];

// Clean slate: all existing sample lost/found items, claims, notifications, and flags removed.
export const INITIAL_ITEMS: ItemReport[] = [];
export const INITIAL_CLAIMS: Claim[] = [];
export const INITIAL_NOTIFICATIONS: AppNotification[] = [];
export const INITIAL_FLAGS: ModerationFlag[] = [];
