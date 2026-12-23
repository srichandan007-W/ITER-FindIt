import { ItemFilters, ItemReport, MatchSuggestion, ClaimStatus } from '../types';

/**
 * Nearby location adjacency map for heuristic demo matching.
 * Clearly simulated — to be replaced by Flask backend matching API.
 */
const LOCATION_ADJACENCY: Record<string, string[]> = {
  Library: ['Academic Block', 'Common Area'],
  'Academic Block': ['Library', 'Laboratory', 'Common Area'],
  Laboratory: ['Academic Block', 'Parking Area'],
  Canteen: ['Common Area', 'Campus Entrance'],
  'Common Area': ['Library', 'Academic Block', 'Canteen'],
  'Campus Entrance': ['Canteen', 'Parking Area'],
  'Parking Area': ['Campus Entrance', 'Laboratory'],
  Other: [],
};

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'of', 'in', 'on', 'at', 'with', 'near', 'by', 'for', 'my', 'is', 'it', 'to', 'from',
]);

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w))
  );
}

/**
 * Filters and sorts item reports deterministically.
 */
export function filterAndSortItems(
  items: ItemReport[],
  filters: ItemFilters,
  nowMs: number = Date.now()
): ItemReport[] {
  const normalizedQuery = filters.query.trim().toLowerCase();

  const filtered = items.filter((item) => {
    if (item.status === 'hidden') return false;
    if (!filters.includeReturned && item.status === 'closed') return false;

    if (filters.type !== 'all' && item.type !== filters.type) return false;
    if (filters.category !== 'all' && item.category !== filters.category) return false;
    if (filters.location !== 'all' && item.location !== filters.location) return false;

    if (filters.dateRange !== 'all') {
      const daysMap = { '7d': 7, '30d': 30, '90d': 90 };
      const maxAgeMs = daysMap[filters.dateRange] * 24 * 60 * 60 * 1000;
      const itemTime = new Date(item.dateOccurred).getTime();
      if (Number.isNaN(itemTime) || nowMs - itemTime > maxAgeMs) {
        return false;
      }
    }

    if (normalizedQuery) {
      const haystack = [
        item.title,
        item.category,
        item.color,
        item.brand ?? '',
        item.description,
        item.location,
        item.locationDetail ?? '',
        item.type,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });

  return filtered.sort((a, b) => {
    const tA = new Date(a.dateOccurred).getTime();
    const tB = new Date(b.dateOccurred).getTime();
    if (tA !== tB) {
      return filters.sort === 'newest' ? tB - tA : tA - tB;
    }
    const cA = new Date(a.createdAt).getTime();
    const cB = new Date(b.createdAt).getTime();
    return filters.sort === 'newest' ? cB - cA : cA - cB;
  });
}

/**
 * Computes simulated heuristic match suggestions between opposite item types.
 * Demo score is NOT a real probability of ownership or image-recognition score.
 */
export function computePotentialMatches(
  source: ItemReport,
  allItems: ItemReport[],
  limit: number = 6
): MatchSuggestion[] {
  const targetType = source.type === 'lost' ? 'found' : 'lost';
  const sourceTokens = tokenize(`${source.title} ${source.description} ${source.brand ?? ''}`);

  const candidates: MatchSuggestion[] = [];

  for (const candidate of allItems) {
    if (candidate.id === source.id) continue;
    if (candidate.type !== targetType) continue;
    if (candidate.status !== 'active') continue;

    let score = 0;
    const matchedAttributes: string[] = [];

    if (candidate.category === source.category) {
      score += 38;
      matchedAttributes.push('Category');
    }

    const sColor = source.color.trim().toLowerCase();
    const cColor = candidate.color.trim().toLowerCase();
    if (sColor && cColor && (sColor === cColor || sColor.includes(cColor) || cColor.includes(sColor))) {
      score += 22;
      matchedAttributes.push('Color');
    }

    if (source.brand && candidate.brand) {
      const sBrand = source.brand.trim().toLowerCase();
      const cBrand = candidate.brand.trim().toLowerCase();
      if (sBrand === cBrand || sBrand.includes(cBrand) || cBrand.includes(sBrand)) {
        score += 18;
        matchedAttributes.push('Brand');
      }
    }

    if (candidate.location === source.location) {
      score += 14;
      matchedAttributes.push('Same Location');
    } else if (LOCATION_ADJACENCY[source.location]?.includes(candidate.location)) {
      score += 9;
      matchedAttributes.push('Nearby Location');
    }

    const daysDiff = Math.abs(
      (new Date(candidate.dateOccurred).getTime() - new Date(source.dateOccurred).getTime()) /
        (1000 * 60 * 60 * 24)
    );
    if (!Number.isNaN(daysDiff) && daysDiff <= 7) {
      score += 8;
      matchedAttributes.push('Close Date');
    } else if (!Number.isNaN(daysDiff) && daysDiff <= 14) {
      score += 4;
      matchedAttributes.push('Similar Timeframe');
    }

    const candTokens = tokenize(`${candidate.title} ${candidate.description} ${candidate.brand ?? ''}`);
    let sharedWords = 0;
    for (const token of sourceTokens) {
      if (candTokens.has(token)) sharedWords++;
    }
    if (sharedWords >= 1) {
      score += Math.min(12, sharedWords * 4);
      if (!matchedAttributes.includes('Keywords')) {
        matchedAttributes.push('Keywords');
      }
    }

    const demoScore = Math.min(94, Math.max(0, Math.round(score)));
    if (demoScore >= 38 && matchedAttributes.length >= 1) {
      candidates.push({
        sourceItem: source,
        candidateItem: candidate,
        demoScore,
        matchedAttributes,
      });
    }
  }

  return candidates.sort((a, b) => b.demoScore - a.demoScore).slice(0, limit);
}

/**
 * Validates allowed transitions for claim status updates.
 */
export function canTransitionClaimStatus(from: ClaimStatus, to: ClaimStatus): boolean {
  const allowed: Record<ClaimStatus, ClaimStatus[]> = {
    pending: ['approved', 'rejected', 'cancelled'],
    approved: ['cancelled'],
    rejected: [],
    cancelled: [],
  };
  return allowed[from].includes(to);
}

/**
 * Returns clean initials from a full name.
 */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
