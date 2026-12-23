import { DEMO_USERS } from '../data/mockData';
import { UserProfile } from '../types';
import { readStorage, removeStorage, writeStorage } from './storage';

const SESSION_KEY = 'session_user_id';
const USERS_KEY = 'demo_users';

function loadUsers(): UserProfile[] {
  const stored = readStorage<UserProfile[] | null>(USERS_KEY, null);
  if (!stored || stored.length === 0) {
    writeStorage(USERS_KEY, DEMO_USERS);
    return DEMO_USERS;
  }
  return stored;
}

/**
 * Isolated demo authentication service.
 * NEVER stores passwords in localStorage.
 * Ready to swap with Flask /api/auth/* endpoints.
 */
export const authService = {
  getAllUsers(): UserProfile[] {
    return loadUsers();
  },

  getCurrentSession(): UserProfile | null {
    const userId = readStorage<string | null>(SESSION_KEY, null);
    if (!userId) return null;
    const users = loadUsers();
    const user = users.find((u) => u.id === userId) ?? null;
    if (user?.suspended) {
      removeStorage(SESSION_KEY);
      return null;
    }
    return user;
  },

  async login(email: string, _password: string): Promise<UserProfile> {
    const normalized = email.trim().toLowerCase();
    const users = loadUsers();
    let user = users.find((u) => u.email.toLowerCase() === normalized);

    if (!user) {
      // Create a friendly demo session without pretending real identity verification
      const namePart = normalized.split('@')[0]?.replace(/[._-]+/g, ' ') || 'Student';
      const displayName = namePart
        .split(' ')
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      user = {
        id: `user-${Date.now()}`,
        name: displayName,
        email: normalized,
        role: 'student',
        joinedAt: new Date().toISOString().slice(0, 10),
        department: 'ITER Student (Demo Session)',
        notificationPrefs: {
          matchAlerts: true,
          claimUpdates: true,
          expiryReminders: true,
        },
      };
      writeStorage(USERS_KEY, [...users, user]);
    }

    if (user.suspended) {
      throw new Error('This demo account is currently suspended by an administrator.');
    }

    writeStorage(SESSION_KEY, user.id);
    return user;
  },

  async loginAsDemo(role: 'student' | 'admin' = 'student'): Promise<UserProfile> {
    const users = loadUsers();
    const target =
      role === 'admin'
        ? users.find((u) => u.id === 'user-admin') ?? DEMO_USERS[1]
        : users.find((u) => u.id === 'user-priyabrat') ?? DEMO_USERS[0];
    if (target.suspended) {
      throw new Error('This demo account is currently suspended.');
    }
    writeStorage(SESSION_KEY, target.id);
    return target;
  },

  async register(name: string, email: string, _password: string): Promise<UserProfile> {
    const users = loadUsers();
    const normalized = email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === normalized)) {
      throw new Error('An account with this email already exists in the demo directory.');
    }
    const newUser: UserProfile = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: normalized,
      role: 'student',
      joinedAt: new Date().toISOString().slice(0, 10),
      department: 'ITER Student (Demo Profile)',
      notificationPrefs: {
        matchAlerts: true,
        claimUpdates: true,
        expiryReminders: true,
      },
    };
    writeStorage(USERS_KEY, [...users, newUser]);
    writeStorage(SESSION_KEY, newUser.id);
    return newUser;
  },

  updateProfile(userId: string, patch: Partial<Pick<UserProfile, 'name' | 'department' | 'semester' | 'notificationPrefs'>>): UserProfile | null {
    const users = loadUsers();
    let updated: UserProfile | null = null;
    const next = users.map((u) => {
      if (u.id === userId) {
        updated = { ...u, ...patch };
        return updated;
      }
      return u;
    });
    writeStorage(USERS_KEY, next);
    return updated;
  },

  toggleUserSuspension(userId: string): UserProfile[] {
    const users = loadUsers();
    const next = users.map((u) =>
      u.id === userId ? { ...u, suspended: !u.suspended } : u
    );
    writeStorage(USERS_KEY, next);
    return next;
  },

  logout(): void {
    removeStorage(SESSION_KEY);
  },
};
