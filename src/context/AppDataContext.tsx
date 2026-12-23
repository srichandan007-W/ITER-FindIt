import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import {
  AppNotification,
  Claim,
  ClaimAnswer,
  ClaimStatus,
  ItemReport,
  ItemStatus,
  ModerationFlag,
  NotificationType,
} from '../types';
import { itemService } from '../services/itemService';
import { claimService } from '../services/claimService';
import { notificationService } from '../services/notificationService';
import { adminService } from '../services/adminService';
import { computePotentialMatches } from '../utils/matching';

interface AppDataContextValue {
  items: ItemReport[];
  claims: Claim[];
  notifications: AppNotification[];
  flags: ModerationFlag[];
  createItem: (
    payload: Omit<ItemReport, 'id' | 'createdAt' | 'status' | 'isDemoData'>
  ) => ItemReport;
  updateItem: (id: string, patch: Partial<ItemReport>) => ItemReport | undefined;
  updateItemStatus: (id: string, status: ItemStatus) => void;
  deleteItem: (id: string) => void;
  createClaim: (params: {
    item: ItemReport;
    claimantId: string;
    claimantName: string;
    answers: ClaimAnswer[];
    additionalDetails?: string;
  }) => Claim;
  transitionClaimStatus: (id: string, status: ClaimStatus, note?: string) => Claim | undefined;
  confirmClaimReturn: (id: string) => Claim | undefined;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (userId: string) => void;
  pushNotification: (params: {
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    linkTo: string;
  }) => void;
  addFlag: (payload: Omit<ModerationFlag, 'id' | 'createdAt' | 'status'>) => void;
  updateFlagStatus: (id: string, status: ModerationFlag['status']) => void;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ItemReport[]>(() => itemService.getItems());
  const [claims, setClaims] = useState<Claim[]>(() => claimService.getClaims());
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    notificationService.getNotifications()
  );
  const [flags, setFlags] = useState<ModerationFlag[]>(() => adminService.getFlags());

  const pushNotification = useCallback(
    (params: {
      userId: string;
      type: NotificationType;
      title: string;
      message: string;
      linkTo: string;
    }) => {
      notificationService.pushNotification(params);
      setNotifications(notificationService.getNotifications());
    },
    []
  );

  const createItem = useCallback(
    (payload: Omit<ItemReport, 'id' | 'createdAt' | 'status' | 'isDemoData'>) => {
      const created = itemService.createItem(payload);
      const updatedItems = itemService.getItems();
      setItems(updatedItems);

      // Check simulated heuristic matches and notify reporter
      const matches = computePotentialMatches(created, updatedItems, 3);
      if (matches.length > 0) {
        notificationService.pushNotification({
          userId: payload.reporterId,
          type: 'match',
          title: `${matches.length} potential match${matches.length > 1 ? 'es' : ''} discovered`,
          message: `"${created.title}" may match "${matches[0].candidateItem.title}" (${matches[0].matchedAttributes.slice(0, 3).join(', ')}).`,
          linkTo: '/matches',
        });
        setNotifications(notificationService.getNotifications());
      }
      return created;
    },
    []
  );

  const updateItem = useCallback((id: string, patch: Partial<ItemReport>) => {
    const updated = itemService.updateItem(id, patch);
    setItems(itemService.getItems());
    return updated;
  }, []);

  const updateItemStatus = useCallback((id: string, status: ItemStatus) => {
    const updated = itemService.updateStatus(id, status);
    setItems(itemService.getItems());
    if (updated && status === 'returned') {
      notificationService.pushNotification({
        userId: updated.reporterId,
        type: 'item_returned',
        title: `${updated.title} marked returned`,
        message: 'This report has been moved to returned items.',
        linkTo: `/items/${updated.id}`,
      });
      setNotifications(notificationService.getNotifications());
    }
  }, []);

  const deleteItem = useCallback((id: string) => {
    itemService.deleteItem(id);
    setItems(itemService.getItems());
  }, []);

  const createClaim = useCallback(
    (params: {
      item: ItemReport;
      claimantId: string;
      claimantName: string;
      answers: ClaimAnswer[];
      additionalDetails?: string;
    }) => {
      const created = claimService.createClaim(params);
      setClaims(claimService.getClaims());
      notificationService.pushNotification({
        userId: params.item.reporterId,
        type: 'claim_received',
        title: `New claim submitted for ${params.item.title}`,
        message: 'Review ownership verification answers privately in My Claims.',
        linkTo: `/claims/${created.id}`,
      });
      setNotifications(notificationService.getNotifications());
      return created;
    },
    []
  );

  const transitionClaimStatus = useCallback(
    (id: string, status: ClaimStatus, note?: string) => {
      const updated = claimService.transitionClaimStatus(id, status, note);
      setClaims(claimService.getClaims());
      if (updated && (status === 'approved' || status === 'rejected')) {
        notificationService.pushNotification({
          userId: updated.claimantId,
          type: status === 'approved' ? 'claim_approved' : 'claim_rejected',
          title:
            status === 'approved'
              ? `Claim approved for ${updated.itemTitle}`
              : `Claim update for ${updated.itemTitle}`,
          message:
            status === 'approved'
              ? 'Your demo verification was approved. Arrange a safe handover at the collection desk.'
              : 'Your ownership claim was not approved during demo review.',
          linkTo: `/claims/${updated.id}`,
        });
        setNotifications(notificationService.getNotifications());
      }
      return updated;
    },
    []
  );

  const confirmClaimReturn = useCallback((id: string) => {
    const updated = claimService.confirmReturn(id);
    setClaims(claimService.getClaims());
    if (updated) {
      itemService.updateStatus(updated.itemId, 'returned');
      setItems(itemService.getItems());
      notificationService.pushNotification({
        userId: updated.claimantId,
        type: 'item_returned',
        title: `${updated.itemTitle} return confirmed`,
        message: 'The handover has been recorded and the item is marked returned.',
        linkTo: `/claims/${updated.id}`,
      });
      setNotifications(notificationService.getNotifications());
    }
    return updated;
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications(notificationService.markAsRead(id));
  }, []);

  const markAllNotificationsRead = useCallback((userId: string) => {
    setNotifications(notificationService.markAllAsRead(userId));
  }, []);

  const addFlag = useCallback(
    (payload: Omit<ModerationFlag, 'id' | 'createdAt' | 'status'>) => {
      adminService.addFlag(payload);
      setFlags(adminService.getFlags());
    },
    []
  );

  const updateFlagStatus = useCallback((id: string, status: ModerationFlag['status']) => {
    setFlags(adminService.updateFlagStatus(id, status));
  }, []);

  return (
    <AppDataContext.Provider
      value={{
        items,
        claims,
        notifications,
        flags,
        createItem,
        updateItem,
        updateItemStatus,
        deleteItem,
        createClaim,
        transitionClaimStatus,
        confirmClaimReturn,
        markNotificationRead,
        markAllNotificationsRead,
        pushNotification,
        addFlag,
        updateFlagStatus,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used inside AppDataProvider');
  return ctx;
}
