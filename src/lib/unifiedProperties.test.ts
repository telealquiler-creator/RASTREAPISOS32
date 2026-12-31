import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createEmptyOwnerPropertyDraft,
  createOwnerPropertyRecord,
  isOwnerDirectListing,
  mergeUnifiedListings,
  validateOwnerPropertyDraft,
} from './unifiedProperties';
import type { PropertyListing } from '../types';

function makeCatalogItem(id: string): PropertyListing {
  return {
    id,
    reference: 1,
    type: 'Piso',
    availabilityLabel: 'Publicado',
    neighborhood: 'Patraix',
    price: 900,
    city: 'València',
    province: 'Valencia',
    areaSqm: 80,
    rooms: 2,
    bathrooms: 1,
    hasElevator: true,
    isFurnished: true,
    publishedDate: '29/12/2026',
    daysAgo: 1,
    phoneMasked: '600 000 xxx',
    phoneFull: '600 000 123',
    street: 'Calle Mayor',
    advertiserName: 'Laura',
    description: 'Piso en Patraix',
  };
}

test('validateOwnerPropertyDraft rejects incomplete fields and unconfirmed particular status', () => {
  const empty = createEmptyOwnerPropertyDraft();
  assert.ok(validateOwnerPropertyDraft(empty));

  const almostReady = {
    ...empty,
    price: '850',
    neighborhood: 'Russafa',
    areaSqm: '75',
    rooms: '2',
    advertiserName: 'Carlos',
    phoneFull: '612345678',
    confirmParticular: false,
  };
  assert.match(validateOwnerPropertyDraft(almostReady) || '', /particular/i);

  assert.equal(
    validateOwnerPropertyDraft({ ...almostReady, confirmParticular: true }),
    null
  );
});

test('mergeUnifiedListings unifies catalog and direct owner properties without duplicates and hides paused/rented', () => {
  const draft = {
    ...createEmptyOwnerPropertyDraft('Carlos', '612345678'),
    price: '950',
    neighborhood: 'Benimaclet',
    areaSqm: '85',
    confirmParticular: true,
  };

  const activeOwn = createOwnerPropertyRecord({
    draft,
    ownerUid: 'owner-1',
    existingCount: 0,
    now: new Date('2026-12-30T10:00:00.000Z'),
  });
  const pausedOwn = {
    ...createOwnerPropertyRecord({
      draft: { ...draft, neighborhood: 'Cabanyal' },
      ownerUid: 'owner-1',
      existingCount: 1,
      now: new Date('2026-12-30T10:05:00.000Z'),
    }),
    ownerStatus: 'pausado' as const,
  };

  const catalog = [makeCatalogItem('rp-1'), makeCatalogItem(activeOwn.id)];
  const merged = mergeUnifiedListings(catalog, [activeOwn, pausedOwn]);

  assert.equal(merged.length, 2); // activeOwn + rp-1; pausedOwn excluded; duplicate id deduplicated
  assert.equal(isOwnerDirectListing(merged[0]), true);
  assert.equal(merged[0].id, activeOwn.id);
  assert.equal(merged[1].origin, 'catalog');

  const mergedAll = mergeUnifiedListings(catalog, [activeOwn, pausedOwn], {
    includeInactiveOwner: true,
  });
  assert.equal(mergedAll.length, 3);
});
