import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterAndSortItems,
  computePotentialMatches,
  canTransitionClaimStatus,
  getInitials,
} from './matching';
import type { ItemReport } from '../types';

const sampleItems: ItemReport[] = [
  {
    id: 'lost-1',
    type: 'lost',
    status: 'active',
    title: 'Black Milton Insulated Bottle',
    category: 'Water Bottles',
    color: 'Black',
    brand: 'Milton',
    description: 'Matte black 750ml bottle left on second floor library desk.',
    location: 'Library',
    dateOccurred: '2026-12-20',
    createdAt: '2026-12-20T10:00:00Z',
    reporterId: 'u1',
    reporterName: 'Priyabrat Sahu',
  },
  {
    id: 'found-1',
    type: 'found',
    status: 'active',
    title: 'Black Water Bottle',
    category: 'Water Bottles',
    color: 'Black',
    brand: 'Milton',
    description: 'Found a matte black insulated bottle near Academic Block stairwell.',
    location: 'Academic Block',
    dateOccurred: '2026-12-21',
    createdAt: '2026-12-21T09:00:00Z',
    reporterId: 'u2',
    reporterName: 'Ananya Mishra',
  },
  {
    id: 'found-2',
    type: 'found',
    status: 'active',
    title: 'White Earbuds Charging Case',
    category: 'Electronics',
    color: 'White',
    brand: 'OnePlus',
    description: 'Found near canteen seating.',
    location: 'Canteen',
    dateOccurred: '2026-12-10',
    createdAt: '2026-12-10T11:00:00Z',
    reporterId: 'u3',
    reporterName: 'Rohan Jena',
  },
  {
    id: 'hidden-1',
    type: 'found',
    status: 'hidden',
    title: 'Hidden Test Item',
    category: 'Other',
    color: 'Grey',
    description: 'Should not appear in public search.',
    location: 'Other',
    dateOccurred: '2026-12-22',
    createdAt: '2026-12-22T11:00:00Z',
    reporterId: 'u3',
    reporterName: 'Rohan Jena',
  },
];

test('filterAndSortItems excludes hidden items and applies keyword + type + category', () => {
  const result = filterAndSortItems(sampleItems, {
    query: 'bottle',
    type: 'found',
    category: 'Water Bottles',
    location: 'all',
    dateRange: 'all',
    sort: 'newest',
  });
  assert.equal(result.length, 1);
  assert.equal(result[0].id, 'found-1');
});

test('filterAndSortItems sorts oldest first correctly', () => {
  const result = filterAndSortItems(sampleItems, {
    query: '',
    type: 'all',
    category: 'all',
    location: 'all',
    dateRange: 'all',
    sort: 'oldest',
  });
  assert.equal(result.length, 3);
  assert.equal(result[0].id, 'found-2');
  assert.equal(result[2].id, 'found-1');
});

test('computePotentialMatches finds matching bottle with attributes', () => {
  const matches = computePotentialMatches(sampleItems[0], sampleItems);
  assert.equal(matches.length, 1);
  assert.equal(matches[0].candidateItem.id, 'found-1');
  assert.ok(matches[0].matchedAttributes.includes('Category'));
  assert.ok(matches[0].matchedAttributes.includes('Color'));
  assert.ok(matches[0].matchedAttributes.includes('Nearby Location'));
  assert.ok(matches[0].demoScore >= 70);
});

test('canTransitionClaimStatus enforces valid state machine', () => {
  assert.equal(canTransitionClaimStatus('pending', 'approved'), true);
  assert.equal(canTransitionClaimStatus('pending', 'rejected'), true);
  assert.equal(canTransitionClaimStatus('pending', 'cancelled'), true);
  assert.equal(canTransitionClaimStatus('rejected', 'approved'), false);
  assert.equal(canTransitionClaimStatus('cancelled', 'approved'), false);
});

test('getInitials handles single and multi-word names', () => {
  assert.equal(getInitials('Priyabrat Sahu'), 'PS');
  assert.equal(getInitials('Ananya'), 'AN');
});
