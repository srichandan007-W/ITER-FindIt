import { INITIAL_FLAGS } from '../data/mockData';
import { ModerationFlag } from '../types';
import { readStorage, writeStorage } from './storage';

const FLAGS_KEY = 'moderation_flags';

function loadFlags(): ModerationFlag[] {
  const stored = readStorage<ModerationFlag[] | null>(FLAGS_KEY, null);
  if (!stored || stored.length === 0) {
    writeStorage(FLAGS_KEY, INITIAL_FLAGS);
    return INITIAL_FLAGS;
  }
  return stored;
}

export const adminService = {
  getFlags(): ModerationFlag[] {
    return loadFlags();
  },

  addFlag(payload: Omit<ModerationFlag, 'id' | 'createdAt' | 'status'>): ModerationFlag {
    const flags = loadFlags();
    const nextFlag: ModerationFlag = {
      ...payload,
      id: `flag-${Date.now().toString(36)}`,
      createdAt: new Date().toISOString(),
      status: 'open',
    };
    writeStorage(FLAGS_KEY, [nextFlag, ...flags]);
    return nextFlag;
  },

  updateFlagStatus(id: string, status: ModerationFlag['status']): ModerationFlag[] {
    const flags = loadFlags();
    const next = flags.map((f) => (f.id === id ? { ...f, status } : f));
    writeStorage(FLAGS_KEY, next);
    return next;
  },
};
