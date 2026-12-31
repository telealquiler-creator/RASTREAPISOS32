import { ListingOperation, PropertyListing, PropertyType } from '../types';

export type PropertyOrigin = 'catalog' | 'owner';
export type OwnerPropertyStatus = 'activo' | 'pausado' | 'alquilado';

export interface UnifiedPropertyRecord extends PropertyListing {
  origin: PropertyOrigin;
  ownerUid?: string;
  ownerEmail?: string;
  ownerStatus?: OwnerPropertyStatus;
}

export interface OwnerPropertyDraft {
  operation: ListingOperation;
  type: PropertyType;
  price: string;
  city: string;
  province: string;
  neighborhood: string;
  street: string;
  streetNumber: string;
  areaSqm: string;
  rooms: string;
  bathrooms: string;
  hasElevator: boolean;
  isFurnished: boolean;
  hasTerrace: boolean;
  hasAirConditioning: boolean;
  advertiserName: string;
  phoneFull: string;
  description: string;
  confirmParticular: boolean;
}

const OWNER_PROPERTIES_STORAGE_KEY = 'rastreapisos_unified_owner_properties_v1';

export function createEmptyOwnerPropertyDraft(
  defaultName = '',
  defaultPhone = ''
): OwnerPropertyDraft {
  return {
    operation: 'Alquiler',
    type: 'Piso',
    price: '',
    city: 'València',
    province: 'Valencia',
    neighborhood: '',
    street: '',
    streetNumber: '',
    areaSqm: '',
    rooms: '2',
    bathrooms: '1',
    hasElevator: false,
    isFurnished: true,
    hasTerrace: false,
    hasAirConditioning: false,
    advertiserName: defaultName,
    phoneFull: defaultPhone,
    description: '',
    confirmParticular: false,
  };
}

export function validateOwnerPropertyDraft(draft: OwnerPropertyDraft): string | null {
  const priceNum = Number(draft.price);
  if (!Number.isFinite(priceNum) || priceNum <= 0) {
    return 'Indica un precio válido mayor que 0 €.';
  }
  if (!draft.city.trim()) {
    return 'Indica la localidad o ciudad.';
  }
  if (!draft.neighborhood.trim()) {
    return 'Indica el barrio o zona.';
  }
  const areaNum = Number(draft.areaSqm);
  if (!Number.isFinite(areaNum) || areaNum < 8) {
    return 'Indica los metros cuadrados (mínimo 8 m²).';
  }
  const roomsNum = Number(draft.rooms);
  if (!Number.isFinite(roomsNum) || roomsNum < 1) {
    return 'Indica al menos 1 habitación.';
  }
  if (!draft.advertiserName.trim()) {
    return 'Indica el nombre de contacto del propietario.';
  }
  const phoneDigits = draft.phoneFull.replace(/\D/g, '');
  if (phoneDigits.length < 9) {
    return 'Introduce un teléfono de contacto válido (mínimo 9 dígitos).';
  }
  if (!draft.confirmParticular) {
    return 'Confirma que eres el propietario particular o gestor directo sin comisión de agencia.';
  }
  return null;
}

export function maskSpanishPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(-9);
  if (digits.length < 9) return raw.trim();
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} xxx`;
}

export function formatSpanishDateDDMMYYYY(date: Date = new Date()): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function createOwnerPropertyRecord(params: {
  draft: OwnerPropertyDraft;
  ownerUid: string;
  ownerEmail?: string;
  existingCount?: number;
  existingRecord?: UnifiedPropertyRecord | null;
  now?: Date;
}): UnifiedPropertyRecord {
  const now = params.now ?? new Date();
  const iso = now.toISOString();
  const d = params.draft;
  const price = Math.round(Number(d.price));
  const areaSqm = Math.round(Number(d.areaSqm));
  const rooms = Math.max(1, Math.round(Number(d.rooms)));
  const bathrooms = Math.max(1, Math.round(Number(d.bathrooms) || 1));
  const phoneClean = d.phoneFull.trim();
  const existing = params.existingRecord;

  const seq = existing ? existing.reference : 9000 + (params.existingCount ?? 0) + 1;
  const id =
    existing?.id ??
    `rp-own-${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const rastreaReference = existing?.rastreaReference ?? `RP-P${seq}`;

  const defaultDesc = `${d.type} en ${d.neighborhood.trim()} (${d.city.trim()}), ${areaSqm} m², ${rooms} ${
    rooms === 1 ? 'habitación' : 'habitaciones'
  } y ${bathrooms} ${bathrooms === 1 ? 'baño' : 'baños'}. Publicado directamente por propietario particular.`;

  return {
    id,
    reference: seq,
    rastreaReference,
    origin: 'owner',
    ownerUid: params.ownerUid,
    ownerEmail: params.ownerEmail,
    ownerStatus: existing?.ownerStatus ?? 'activo',
    type: d.type,
    operation: d.operation,
    availabilityLabel: 'Publicado directamente por propietario',
    neighborhood: d.neighborhood.trim(),
    price,
    previousPrice:
      existing && existing.price !== price ? existing.price : existing?.previousPrice,
    city: d.city.trim(),
    province: d.province.trim() || 'Valencia',
    areaSqm,
    rooms,
    bathrooms,
    hasElevator: d.hasElevator,
    isFurnished: d.isFurnished,
    hasTerrace: d.hasTerrace,
    hasAirConditioning: d.hasAirConditioning,
    publishedDate: existing?.publishedDate ?? formatSpanishDateDDMMYYYY(now),
    lastUpdatedDate: formatSpanishDateDDMMYYYY(now),
    addedAt: existing?.addedAt ?? iso,
    updatedAt: iso,
    daysAgo: 0,
    phoneMasked: maskSpanishPhone(phoneClean),
    phoneFull: phoneClean,
    street: d.street.trim() || d.neighborhood.trim(),
    streetNumber: d.streetNumber.trim() || undefined,
    advertiserName: d.advertiserName.trim(),
    description: d.description.trim() || defaultDesc,
    portal: 'Directo Propietario',
  };
}

/**
 * Unifies imported catalog listings and direct owner-submitted listings into ONE
 * deduplicated collection. Owner listings appear first and never duplicate an id.
 * By default paused/rented owner listings are hidden from the public catalog.
 */
export function mergeUnifiedListings(
  catalogListings: ReadonlyArray<PropertyListing>,
  ownerListings: ReadonlyArray<UnifiedPropertyRecord>,
  options?: { includeInactiveOwner?: boolean }
): UnifiedPropertyRecord[] {
  const includeInactive = Boolean(options?.includeInactiveOwner);
  const byId = new Map<string, UnifiedPropertyRecord>();

  for (const own of ownerListings) {
    if (!includeInactive && own.ownerStatus && own.ownerStatus !== 'activo') {
      continue;
    }
    byId.set(own.id, { ...own, origin: 'owner' });
  }

  for (const item of catalogListings) {
    if (byId.has(item.id)) continue;
    byId.set(item.id, {
      ...item,
      origin: 'catalog',
    });
  }

  return Array.from(byId.values());
}

export function isOwnerDirectListing(
  listing: Partial<UnifiedPropertyRecord> | null | undefined
): boolean {
  if (!listing) return false;
  return (
    listing.origin === 'owner' ||
    listing.portal === 'Directo Propietario' ||
    String(listing.id || '').startsWith('rp-own-')
  );
}

export function loadOwnerProperties(): UnifiedPropertyRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(OWNER_PROPERTIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOwnerProperties(
  items: ReadonlyArray<UnifiedPropertyRecord>
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      OWNER_PROPERTIES_STORAGE_KEY,
      JSON.stringify(items.slice(0, 1000))
    );
  } catch {
    // ignore storage errors
  }
}
