import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { UserProfile } from '../types';
import { authService } from '../services/authService';

interface AuthContextValue {
  user: UserProfile | null;
  allUsers: UserProfile[];
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<UserProfile>;
  loginAsDemo: (role?: 'student' | 'admin') => Promise<UserProfile>;
  register: (name: string, email: string, password: string) => Promise<UserProfile>;
  logout: () => void;
  updateProfile: (
    patch: Partial<Pick<UserProfile, 'name' | 'department' | 'semester' | 'notificationPrefs'>>
  ) => void;
  toggleUserSuspension: (userId: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => authService.getCurrentSession());
  const [allUsers, setAllUsers] = useState<UserProfile[]>(() => authService.getAllUsers());

  const login = useCallback(async (email: string, password: string) => {
    const sessionUser = await authService.login(email, password);
    setUser(sessionUser);
    setAllUsers(authService.getAllUsers());
    return sessionUser;
  }, []);

  const loginAsDemo = useCallback(async (role: 'student' | 'admin' = 'student') => {
    const sessionUser = await authService.loginAsDemo(role);
    setUser(sessionUser);
    setAllUsers(authService.getAllUsers());
    return sessionUser;
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const sessionUser = await authService.register(name, email, password);
    setUser(sessionUser);
    setAllUsers(authService.getAllUsers());
    return sessionUser;
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<Pick<UserProfile, 'name' | 'department' | 'semester' | 'notificationPrefs'>>) => {
      if (!user) return;
      const updated = authService.updateProfile(user.id, patch);
      if (updated) {
        setUser(updated);
        setAllUsers(authService.getAllUsers());
      }
    },
    [user]
  );

  const toggleUserSuspension = useCallback(
    (userId: string) => {
      const nextUsers = authService.toggleUserSuspension(userId);
      setAllUsers(nextUsers);
      if (user?.id === userId) {
        const refreshed = nextUsers.find((u) => u.id === userId);
        if (refreshed?.suspended) {
          authService.logout();
          setUser(null);
        }
      }
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        allUsers,
        isAuthenticated: Boolean(user),
        login,
        loginAsDemo,
        register,
        logout,
        updateProfile,
        toggleUserSuspension,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
