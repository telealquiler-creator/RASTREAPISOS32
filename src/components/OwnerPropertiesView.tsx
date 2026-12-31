import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Database,
  Edit3,
  Eye,
  Home,
  PauseCircle,
  PlayCircle,
  Plus,
  Trash2,
} from 'lucide-react';
import { ListingOperation, PropertyType } from '../types';
import {
  type OwnerPropertyDraft,
  type OwnerPropertyStatus,
  type UnifiedPropertyRecord,
  createEmptyOwnerPropertyDraft,
  createOwnerPropertyRecord,
  validateOwnerPropertyDraft,
} from '../lib/unifiedProperties';

interface OwnerPropertiesViewProps {
  currentUserUid: string;
  currentUserName: string;
  currentUserEmail: string;
  isAdmin: boolean;
  ownerProperties: UnifiedPropertyRecord[];
  catalogCount: number;
  unifiedActiveCount: number;
  onSaveOwnerProperty: (record: UnifiedPropertyRecord) => void;
  onChangeOwnerPropertyStatus: (id: string, status: OwnerPropertyStatus) => void;
  onDeleteOwnerProperty: (id: string) => void;
  onBackToSearch: () => void;
}

const STATUS_BADGES: Record<
  OwnerPropertyStatus,
  { label: string; className: string }
> = {
  activo: {
    label: 'Activo',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  },
  pausado: {
    label: 'Pausado',
    className: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  alquilado: {
    label: 'Alquilado',
    className: 'border-slate-200 bg-slate-100 text-slate-700',
  },
};

export function OwnerPropertiesView({
  currentUserUid,
  currentUserName,
  currentUserEmail,
  isAdmin,
  ownerProperties,
  catalogCount,
  unifiedActiveCount,
  onSaveOwnerProperty,
  onChangeOwnerPropertyStatus,
  onDeleteOwnerProperty,
  onBackToSearch,
}: OwnerPropertiesViewProps) {
  const [editingRecord, setEditingRecord] = useState<UnifiedPropertyRecord | null>(null);
  const [showForm, setShowForm] = useState<boolean>(true);
  const [draft, setDraft] = useState<OwnerPropertyDraft>(() =>
    createEmptyOwnerPropertyDraft(currentUserName)
  );
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const myProperties = useMemo(() => {
    if (isAdmin) return ownerProperties;
    return ownerProperties.filter(
      (item) => item.ownerUid === currentUserUid || item.ownerEmail === currentUserEmail
    );
  }, [ownerProperties, isAdmin, currentUserUid, currentUserEmail]);

  const activeOwnerCount = useMemo(
    () =>
      ownerProperties.filter(
        (item) => !item.ownerStatus || item.ownerStatus === 'activo'
      ).length,
    [ownerProperties]
  );

  const resetForm = () => {
    setEditingRecord(null);
    setDraft(createEmptyOwnerPropertyDraft(currentUserName));
    setError('');
  };

  const handleEdit = (record: UnifiedPropertyRecord) => {
    setEditingRecord(record);
    setDraft({
      operation: record.operation || 'Alquiler',
      type: record.type,
      price: String(record.price),
      city: record.city,
      province: record.province,
      neighborhood: record.neighborhood,
      street: record.street,
      streetNumber: record.streetNumber || '',
      areaSqm: String(record.areaSqm),
      rooms: String(record.rooms),
      bathrooms: String(record.bathrooms),
      hasElevator: record.hasElevator,
      isFurnished: record.isFurnished,
      hasTerrace: Boolean(record.hasTerrace),
      hasAirConditioning: Boolean(record.hasAirConditioning),
      advertiserName: record.advertiserName,
      phoneFull: record.phoneFull,
      description: record.description,
      confirmParticular: true,
    });
    setShowForm(true);
    setError('');
    setFeedback('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationError = validateOwnerPropertyDraft(draft);
    if (validationError) {
      setError(validationError);
      setFeedback('');
      return;
    }

    const record = createOwnerPropertyRecord({
      draft,
      ownerUid: editingRecord?.ownerUid ?? currentUserUid,
      ownerEmail: editingRecord?.ownerEmail ?? currentUserEmail,
      existingCount: ownerProperties.length,
      existingRecord: editingRecord,
    });

    onSaveOwnerProperty(record);
    setFeedback(
      editingRecord
        ? `Propiedad ${record.rastreaReference} actualizada.`
        : `¡Propiedad ${record.rastreaReference} publicada! Ya está visible para los usuarios.`
    );
    resetForm();
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dce3ec] bg-white px-5 py-4 shadow-xs">
        <div>
          <button
            type="button"
            onClick={onBackToSearch}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4f6278] transition-colors hover:text-[#06143d]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Volver al listado</span>
          </button>
          <h1 className="mt-1 font-display text-xl font-extrabold text-[#06143d] sm:text-2xl">
            CRM Propietario · Publicar piso
          </h1>
          <p className="mt-0.5 text-xs text-[#4f6278]">
            Da de alta tu inmueble una sola vez y aparecerá visible en el listado, el mapa y los filtros.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showForm && !editingRecord) {
              setShowForm(false);
            } else {
              resetForm();
              setShowForm(true);
            }
          }}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#ff4d36] px-4 text-xs font-extrabold text-white transition-colors hover:bg-[#e53e28]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{editingRecord ? 'Nueva propiedad' : 'Dar de alta propiedad'}</span>
        </button>
      </div>

      {/* Unified Database Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[#dce3ec] bg-white p-3.5">
          <p className="flex items-center gap-1 text-[11px] font-bold text-[#4f6278]">
            <Database className="h-3.5 w-3.5 text-[#0f2342]" aria-hidden="true" />
            <span>Total publicados</span>
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#06143d] tabular-nums">
            {unifiedActiveCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#dce3ec] bg-white p-3.5">
          <p className="text-[11px] font-bold text-[#4f6278]">Del listado importado</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0f2342] tabular-nums">
            {catalogCount}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
          <p className="text-[11px] font-bold text-[#065f46]">Altas de propietario activas</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0b7a4b] tabular-nums">
            {activeOwnerCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#dce3ec] bg-white p-3.5">
          <p className="text-[11px] font-bold text-[#4f6278]">Mis propiedades</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0073b7] tabular-nums">
            {myProperties.length}
          </p>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-900"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0b7a4b]" aria-hidden="true" />
            <span>{feedback}</span>
          </span>
          <button
            type="button"
            onClick={onBackToSearch}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#0b7a4b] px-3 py-1.5 text-[11px] font-extrabold text-white hover:bg-[#09623d]"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ver en el buscador</span>
          </button>
        </div>
      )}

      {/* Create / Edit Property Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-2xl border border-[#dce3ec] bg-white p-5 shadow-xs sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e6ecf2] pb-3">
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-[#06143d]">
              <Building2 className="h-5 w-5 text-[#ff4d36]" aria-hidden="true" />
              <span>
                {editingRecord
                  ? `Editar propiedad ${editingRecord.rastreaReference}`
                  : 'Alta directa de propiedad'}
              </span>
            </h2>
            {editingRecord && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-bold text-[#4f6278] hover:text-[#06143d]"
              >
                Cancelar edición
              </button>
            )}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="own-op" className="block text-xs font-bold text-[#0f2342]">
                Operación
              </label>
              <select
                id="own-op"
                value={draft.operation}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    operation: e.target.value as ListingOperation,
                  }))
                }
                className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#06143d]"
              >
                <option value="Alquiler">Alquiler</option>
                <option value="Venta">Venta</option>
              </select>
            </div>

            <div>
              <label htmlFor="own-type" className="block text-xs font-bold text-[#0f2342]">
                Tipo de inmueble
              </label>
              <select
                id="own-type"
                value={draft.type}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    type: e.target.value as PropertyType,
                  }))
                }
                className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#06143d]"
              >
                <option value="Piso">Piso</option>
                <option value="Habitación">Habitación</option>
                <option value="Estudio">Estudio</option>
                <option value="Ático">Ático</option>
              </select>
            </div>

            <div>
              <label htmlFor="own-price" className="block text-xs font-bold text-[#0f2342]">
                Precio (€) *
              </label>
              <input
                id="own-price"
                type="number"
                min={50}
                value={draft.price}
                onChange={(e) => setDraft((prev) => ({ ...prev, price: e.target.value }))}
                placeholder="Ej. 850"
                className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm text-[#06143d]"
              />
            </div>

            <div>
              <label htmlFor="own-city" className="block text-xs font-bold text-[#0f2342]">
                Localidad *
              </label>
              <input
                id="own-city"
                type="text"
                value={draft.city}
                onChange={(e) => setDraft((prev) => ({ ...prev, city: e.target.value }))}
                placeholder="Ej. València"
                className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm text-[#06143d]"
              />
            </div>

            <div>
              <label htmlFor="own-neighborhood" className="block text-xs font-bold text-[#0f2342]">
                Barrio / zona *
              </label>
              <input
                id="own-neighborhood"
                type="text"
                value={draft.neighborhood}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, neighborhood: e.target.value }))
                }
                placeholder="Ej. Russafa"
                className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm text-[#06143d]"
              />
            </div>

            <div>
              <label htmlFor="own-street" className="block text-xs font-bold text-[#0f2342]">
                Calle (opcional)
              </label>
              <input
                id="own-street"
                type="text"
                value={draft.street}
                onChange={(e) => setDraft((prev) => ({ ...prev, street: e.target.value }))}
                placeholder="Ej. Calle Sueca"
                className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm text-[#06143d]"
              />
            </div>

            <div>
              <label htmlFor="own-area" className="block text-xs font-bold text-[#0f2342]">
                Superficie (m²) *
              </label>
              <input
                id="own-area"
                type="number"
                min={8}
                value={draft.areaSqm}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, areaSqm: e.target.value }))
                }
                placeholder="Ej. 78"
                className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm text-[#06143d]"
              />
            </div>

            <div>
              <label htmlFor="own-rooms" className="block text-xs font-bold text-[#0f2342]">
                Habitaciones *
              </label>
              <input
                id="own-rooms"
                type="number"
                min={1}
                value={draft.rooms}
                onChange={(e) => setDraft((prev) => ({ ...prev, rooms: e.target.value }))}
                className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm text-[#06143d]"
              />
            </div>

            <div>
              <label htmlFor="own-baths" className="block text-xs font-bold text-[#0f2342]">
                Baños
              </label>
              <input
                id="own-baths"
                type="number"
                min={1}
                value={draft.bathrooms}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, bathrooms: e.target.value }))
                }
                className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm text-[#06143d]"
              />
            </div>

            <div>
              <label htmlFor="own-contact-name" className="block text-xs font-bold text-[#0f2342]">
                Nombre de contacto *
              </label>
              <input
                id="own-contact-name"
                type="text"
                value={draft.advertiserName}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, advertiserName: e.target.value }))
                }
                placeholder="Ej. Ana"
                className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm text-[#06143d]"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-2">
              <label htmlFor="own-phone" className="block text-xs font-bold text-[#0f2342]">
                Teléfono / WhatsApp directo *
              </label>
              <input
                id="own-phone"
                type="tel"
                value={draft.phoneFull}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, phoneFull: e.target.value }))
                }
                placeholder="Ej. 612 345 678"
                className="mt-1 h-10 w-full rounded-lg border border-[#cbd5e1] px-3 text-sm text-[#06143d]"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold text-[#0f2342]">
            {[
              { key: 'isFurnished' as const, label: 'Amueblado' },
              { key: 'hasElevator' as const, label: 'Ascensor' },
              { key: 'hasTerrace' as const, label: 'Terraza' },
              { key: 'hasAirConditioning' as const, label: 'Aire acondicionado' },
            ].map((feat) => (
              <label key={feat.key} className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={draft[feat.key]}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, [feat.key]: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-[#cbd5e1] accent-[#0f2342]"
                />
                <span>{feat.label}</span>
              </label>
            ))}
          </div>

          <div className="mt-4">
            <label htmlFor="own-desc" className="block text-xs font-bold text-[#0f2342]">
              Descripción y condiciones básicas
            </label>
            <textarea
              id="own-desc"
              rows={3}
              value={draft.description}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, description: e.target.value }))
              }
              placeholder="Ej. Luminoso piso recién pintado, estancia mínima 1 año, fianza 1 mes, se admiten visitas esta semana."
              className="mt-1 w-full rounded-lg border border-[#cbd5e1] px-3 py-2 text-sm text-[#06143d]"
            />
          </div>

          <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#4f6278]">
            <input
              type="checkbox"
              checked={draft.confirmParticular}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, confirmParticular: e.target.checked }))
              }
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#cbd5e1] accent-[#0b7a4b]"
            />
            <span>
              Confirmo que soy el propietario particular o gestor directo sin comisión de
              agencia y autorizo que esta ficha se unifique con el listado público de
              RastreaPisos.
            </span>
          </label>

          {error && (
            <p
              role="alert"
              className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800"
            >
              {error}
            </p>
          )}

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#0b7a4b] px-5 text-sm font-extrabold text-white transition-colors hover:bg-[#09623d]"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>
                {editingRecord ? 'Guardar cambios' : 'Publicar anuncio'}
              </span>
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-[#dce3ec] bg-white px-4 text-xs font-bold text-[#4f6278] hover:text-[#06143d]"
            >
              Limpiar formulario
            </button>
          </div>
        </form>
      )}

      {/* Owner's published properties list */}
      <section className="rounded-2xl border border-[#dce3ec] bg-white p-5">
        <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-[#06143d]">
          <Home className="h-5 w-5 text-[#0b7a4b]" aria-hidden="true" />
          <span>
            {isAdmin
              ? `Altas directas de propietarios (${myProperties.length})`
              : `Tus propiedades publicadas (${myProperties.length})`}
          </span>
        </h2>

        {myProperties.length === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed border-[#cbd5e1] bg-[#f8fafc] px-4 py-6 text-center text-xs text-[#4f6278]">
            Todavía no hay propiedades dadas de alta directamente. Completa el formulario
            superior para publicarla.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {myProperties.map((prop) => {
              const status = prop.ownerStatus || 'activo';
              const badge = STATUS_BADGES[status];
              return (
                <article
                  key={prop.id}
                  className="flex flex-col gap-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[#0f2342] px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                        {prop.rastreaReference}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-sm font-extrabold text-[#06143d]">
                      {prop.type} en {prop.neighborhood}, {prop.city} ·{' '}
                      <span className="tabular-nums">{prop.price} €</span>
                    </h3>
                    <p className="mt-0.5 text-xs text-[#4f6278]">
                      {prop.areaSqm} m² · {prop.rooms} hab. · {prop.advertiserName} ·{' '}
                      {prop.phoneFull}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {status !== 'activo' ? (
                      <button
                        type="button"
                        onClick={() => onChangeOwnerPropertyStatus(prop.id, 'activo')}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                      >
                        <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Activar</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onChangeOwnerPropertyStatus(prop.id, 'pausado')}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 text-xs font-bold text-amber-800 hover:bg-amber-100"
                      >
                        <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Pausar</span>
                      </button>
                    )}
                    {status !== 'alquilado' && (
                      <button
                        type="button"
                        onClick={() => onChangeOwnerPropertyStatus(prop.id, 'alquilado')}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-bold text-[#0f2342] hover:bg-slate-100"
                      >
                        <span>Alquilado</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleEdit(prop)}
                      aria-label={`Editar ${prop.rastreaReference}`}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-bold text-[#0f2342] hover:bg-slate-100"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Editar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteOwnerProperty(prop.id)}
                      aria-label={`Eliminar ${prop.rastreaReference}`}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Eliminar</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
