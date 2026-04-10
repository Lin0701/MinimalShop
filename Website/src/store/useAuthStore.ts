import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Role, UserAddress, UserNotificationStatus } from '../types/index';
import { usersApi, rolesApi } from '../api/api';

interface AuthState {
  currentUser: User | null;
  users: User[];
  availableRoles: Role[];
  notificationStatuses: UserNotificationStatus[];
  pagination: {
    users: { currentPage: number; totalPages: number; totalCount: number };
  };
  
  fetchUsers: (params?: any) => Promise<void>;
  fetchRoles: () => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;
  adminLogin: (password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  updateUser: (id: string, updates: any) => Promise<void>;
  
  // 地址管理
  addAddress: (address: Omit<UserAddress, 'id' | 'userId'>) => Promise<void>;
  updateAddress: (id: string, address: Omit<UserAddress, 'id' | 'userId'>) => Promise<void>;
  deleteAddress: (id: string) => Promise<void>;
  refreshCurrentUser: () => Promise<void>;

  // 通知狀態管理
  updateNotificationStatus: (announcementId: string, updates: Partial<Omit<UserNotificationStatus, 'id' | 'userId' | 'announcementId'>>) => void;
  markAllNotificationsAsRead: (announcementIds: string[]) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      users: [],
      availableRoles: [],
      notificationStatuses: [],
      pagination: {
        users: { currentPage: 1, totalPages: 1, totalCount: 0 }
      },

      fetchUsers: async (params) => {
        try {
          const res = await usersApi.getAll(params);
          set({ 
            users: res.data.items,
            pagination: {
              users: {
                currentPage: res.data.pageNumber,
                totalPages: res.data.totalPages,
                totalCount: res.data.totalCount
              }
            }
          });
        } catch (err) {}
      },

      fetchRoles: async () => {
        try {
          const res = await rolesApi.getAll();
          set({ availableRoles: res.data });
        } catch (err) {}
      },

      refreshCurrentUser: async () => {
        const user = get().currentUser;
        if (!user) return;
        const res = await usersApi.getAll({ searchTerm: user.email, pageSize: 1 });
        const freshUser = res.data.items.find((u: any) => u.email === user.email);
        if (freshUser) set({ currentUser: freshUser });
      },

      login: async (email, password) => {
        try {
          const res = await usersApi.login({ email, password });
          set({ currentUser: res.data });
          return true;
        } catch (err) {
          return false;
        }
      },

      adminLogin: async (password) => {
        if (password === 'admin123') {
          try {
            const res = await usersApi.login({ email: 'admin@minimal.com', password });
            if (res.data.roles.some((r: any) => r.name === 'admin')) {
              set({ currentUser: res.data });
              return true;
            }
          } catch (e) {}
        }
        return false;
      },

      register: async (name, email, password) => {
        try {
          await usersApi.register({ name, email, password });
          return await get().login(email, password);
        } catch (err) {
          return false;
        }
      },

      logout: () => {
        set({ currentUser: null });
      },

      updateProfile: async (updates) => {
        const user = get().currentUser;
        if (!user) return;
        const payload = {
          ...user,
          ...updates,
          id: user.id,
          roleIds: user.roles.map(r => r.id)
        };
        await usersApi.update(user.id, payload);
        await get().refreshCurrentUser();
      },

      updateUser: async (id, updates) => {
        const user = get().users.find(u => u.id === id);
        if (!user) return;
        const payload = { ...user, ...updates, id, roleIds: updates.roleIds || user.roles.map(r => r.id) };
        await usersApi.update(id, payload);
        await get().fetchUsers();
      },

      addAddress: async (address) => {
        const user = get().currentUser;
        if (!user) return;
        await usersApi.addAddress(user.id, { ...address, userId: user.id });
        await get().refreshCurrentUser();
      },

      updateAddress: async (id, address) => {
        const user = get().currentUser;
        if (!user) return;
        await usersApi.updateAddress(user.id, id, { ...address, id, userId: user.id });
        await get().refreshCurrentUser();
      },

      deleteAddress: async (id) => {
        await usersApi.deleteAddress(id);
        await get().refreshCurrentUser();
      },

      updateNotificationStatus: (announcementId, updates) => {
        set(state => {
          const userId = state.currentUser?.id;
          if (!userId) return state;

          const existingIdx = state.notificationStatuses.findIndex(s => s.announcementId === announcementId && s.userId === userId);
          const newStatuses = [...state.notificationStatuses];
          const now = new Date().toISOString();

          if (existingIdx > -1) {
            newStatuses[existingIdx] = { 
              ...newStatuses[existingIdx], 
              ...updates, 
              readAt: updates.isRead ? now : newStatuses[existingIdx].readAt 
            };
          } else {
            newStatuses.push({
              id: Math.random().toString(36).substring(2, 9),
              userId,
              announcementId,
              isRead: updates.isRead || false,
              isDeleted: updates.isDeleted || false,
              readAt: updates.isRead ? now : undefined
            });
          }
          return { notificationStatuses: newStatuses };
        });
      },

      markAllNotificationsAsRead: (announcementIds) => {
        announcementIds.forEach(id => get().updateNotificationStatus(id, { isRead: true }));
      }
    }),
    {
      name: 'auth-storage',
    }
  )
);
