import { INITIAL_CLAIMS } from '../data/mockData';
import { Claim, ClaimAnswer, ClaimStatus, ItemReport } from '../types';
import { canTransitionClaimStatus } from '../utils/matching';
import { readStorage, writeStorage } from './storage';

const CLAIMS_KEY = 'claims';

function loadClaims(): Claim[] {
  const stored = readStorage<Claim[] | null>(CLAIMS_KEY, null);
  if (!stored || stored.length === 0) {
    writeStorage(CLAIMS_KEY, INITIAL_CLAIMS);
    return INITIAL_CLAIMS;
  }
  return stored;
}

/**
 * Isolated claim verification service.
 * Ready to swap with Flask /api/claims endpoints.
 */
export const claimService = {
  getClaims(): Claim[] {
    return loadClaims();
  },

  getClaimById(id: string): Claim | undefined {
    return loadClaims().find((c) => c.id === id);
  },

  createClaim(params: {
    item: ItemReport;
    claimantId: string;
    claimantName: string;
    answers: ClaimAnswer[];
    additionalDetails?: string;
  }): Claim {
    const claims = loadClaims();
    const now = new Date().toISOString();
    const newClaim: Claim = {
      id: `claim-${Date.now().toString(36)}`,
      itemId: params.item.id,
      itemTitle: params.item.title,
      itemImageUrl: params.item.imageUrl,
      itemCategory: params.item.category,
      itemLocation: params.item.location,
      claimantId: params.claimantId,
      claimantName: params.claimantName,
      ownerReporterId: params.item.reporterId,
      status: 'pending',
      answers: params.answers,
      additionalDetails: params.additionalDetails,
      createdAt: now,
      updatedAt: now,
      timeline: [
        {
          id: `ev-${Date.now()}-1`,
          status: 'submitted',
          label: 'Claim submitted',
          note: 'Ownership verification answers submitted privately.',
          timestamp: now,
        },
        {
          id: `ev-${Date.now()}-2`,
          status: 'pending',
          label: 'Awaiting review',
          note: 'Contact details remain protected until review approval.',
          timestamp: now,
        },
      ],
    };
    writeStorage(CLAIMS_KEY, [newClaim, ...claims]);
    return newClaim;
  },

  transitionClaimStatus(id: string, nextStatus: ClaimStatus, note?: string): Claim | undefined {
    const claims = loadClaims();
    const now = new Date().toISOString();
    let updated: Claim | undefined;
    const next = claims.map((c) => {
      if (c.id !== id) return c;
      if (!canTransitionClaimStatus(c.status, nextStatus)) return c;
      const labels: Record<ClaimStatus, string> = {
        pending: 'Awaiting review',
        approved: 'Claim approved (demo review)',
        rejected: 'Claim rejected (demo review)',
        cancelled: 'Claim cancelled',
      };
      const defaultNotes: Record<ClaimStatus, string> = {
        pending: 'Returned to review queue.',
        approved: 'Verification answers reviewed. Ready for safe handover at campus desk.',
        rejected: 'Answers did not match private ownership criteria.',
        cancelled: 'Withdrawn by the claimant.',
      };
      updated = {
        ...c,
        status: nextStatus,
        updatedAt: now,
        handoverNote:
          nextStatus === 'approved'
            ? note || 'Coordinate handover at the designated campus collection point.'
            : c.handoverNote,
        timeline: [
          ...c.timeline,
          {
            id: `ev-${Date.now()}`,
            status: nextStatus,
            label: labels[nextStatus],
            note: note || defaultNotes[nextStatus],
            timestamp: now,
          },
        ],
      };
      return updated;
    });
    writeStorage(CLAIMS_KEY, next);
    return updated;
  },

  confirmReturn(id: string): Claim | undefined {
    const claims = loadClaims();
    const now = new Date().toISOString();
    let updated: Claim | undefined;
    const next = claims.map((c) => {
      if (c.id !== id) return c;
      updated = {
        ...c,
        returnConfirmed: true,
        updatedAt: now,
        timeline: [
          ...c.timeline,
          {
            id: `ev-${Date.now()}`,
            status: 'returned',
            label: 'Return confirmed',
            note: 'Both parties confirmed safe item handover (demo workflow).',
            timestamp: now,
          },
        ],
      };
      return updated;
    });
    writeStorage(CLAIMS_KEY, next);
    return updated;
  },
};
