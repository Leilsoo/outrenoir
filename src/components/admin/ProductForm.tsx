'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import toast from 'react-hot-toast';

// ─── Types ────────────────────────────────────────────────────────────────────

type RefSize = { id: string; name: string; label: string };
type RefColor = { id: string; name: string; label: string; hex: string };
type RefCategory = { id: string; name: string };
type RefCollection = { id: string; name: string };

export type ReferenceData = {
  categories: RefCategory[];
  collections: RefCollection[];
  sizes: RefSize[];
  colors: RefColor[];
};

type ImageRow = {
  tempId: string;
  url: string;
  alt: string;
  position: number;
};

type VariantRow = {
  tempId: string;
  sizeId: string;
  colorId: string;
  sku: string;
  price: string;
  quantity: number;
};

export type ProductData = {
  id: string;
  name: string;
  description: string;
  shortDesc: string;
  price: number;
  comparePrice: number | null;
  sku: string;
  categoryId: string;
  collectionId: string | null;
  material: string;
  care: string;
  tags: string[];
  isActive: boolean;
  isFeatured: boolean;
  isNew: boolean;
  images: { url: string; alt: string; position: number }[];
  variants: {
    sizeId: string | null;
    colorId: string | null;
    sku: string;
    price: number | null;
    quantity: number;
  }[];
};

type Props = {
  refData: ReferenceData;
  product?: ProductData;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

function slugify(str: string) {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function autoSku(name: string) {
  return slugify(name).replace(/-/g, '').toUpperCase().slice(0, 12);
}

function variantSku(baseSku: string, sizeName: string, colorName: string) {
  const parts = [baseSku, sizeName, colorName].filter(Boolean);
  return parts.join('-').toUpperCase().slice(0, 24);
}

// ─── Component ───────────────────────────────────────────────────────────────

const TABS = [
  { id: 'info', label: 'Informations' },
  { id: 'images', label: 'Images' },
  { id: 'variants', label: 'Variantes & Stocks' },
  { id: 'recap', label: 'Récapitulatif' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export default function ProductForm({ refData, product }: Props) {
  const router = useRouter();
  const isEdit = !!product;

  // ─── General info state ───────────────────────────────────────────────────
  const [name, setName] = useState(product?.name ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [shortDesc, setShortDesc] = useState(product?.shortDesc ?? '');
  const [price, setPrice] = useState(product?.price?.toString() ?? '');
  const [comparePrice, setComparePrice] = useState(product?.comparePrice?.toString() ?? '');
  const [sku, setSku] = useState(product?.sku ?? '');
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? '');
  const [collectionId, setCollectionId] = useState(product?.collectionId ?? '');
  const [material, setMaterial] = useState(product?.material ?? '');
  const [care, setCare] = useState(product?.care ?? '');
  const [tagsInput, setTagsInput] = useState(product?.tags.join(', ') ?? '');
  const [isActive, setIsActive] = useState(product?.isActive ?? true);
  const [isFeatured, setIsFeatured] = useState(product?.isFeatured ?? false);
  const [isNew, setIsNew] = useState(product?.isNew ?? true);

  // ─── Images state ─────────────────────────────────────────────────────────
  const [images, setImages] = useState<ImageRow[]>(
    product?.images.map((img) => ({ tempId: uid(), url: img.url, alt: img.alt, position: img.position })) ?? []
  );

  // ─── Variants state ───────────────────────────────────────────────────────
  const [variants, setVariants] = useState<VariantRow[]>(
    product?.variants.map((v) => ({
      tempId: uid(),
      sizeId: v.sizeId ?? '',
      colorId: v.colorId ?? '',
      sku: v.sku,
      price: v.price?.toString() ?? '',
      quantity: v.quantity,
    })) ?? []
  );

  const [tab, setTab] = useState<TabId>('info');
  const [saving, setSaving] = useState(false);

  // ─── Name → SKU auto-fill (only when creating) ────────────────────────────
  const handleNameChange = useCallback(
    (val: string) => {
      setName(val);
      if (!isEdit && sku === autoSku(name)) {
        setSku(autoSku(val));
      }
    },
    [isEdit, name, sku]
  );

  // ─── Image helpers ────────────────────────────────────────────────────────
  const addImage = () =>
    setImages((prev) => [
      ...prev,
      { tempId: uid(), url: '', alt: '', position: prev.length },
    ]);

  const removeImage = (tempId: string) =>
    setImages((prev) =>
      prev
        .filter((img) => img.tempId !== tempId)
        .map((img, i) => ({ ...img, position: i }))
    );

  const updateImage = (tempId: string, field: keyof ImageRow, value: string | number) =>
    setImages((prev) =>
      prev.map((img) => (img.tempId === tempId ? { ...img, [field]: value } : img))
    );

  const setPrimary = (tempId: string) =>
    setImages((prev) => {
      const reordered = [
        prev.find((img) => img.tempId === tempId)!,
        ...prev.filter((img) => img.tempId !== tempId),
      ];
      return reordered.map((img, i) => ({ ...img, position: i }));
    });

  // ─── Variant helpers ──────────────────────────────────────────────────────
  const addVariant = () => {
    const defaultSku = variantSku(sku, '', '');
    setVariants((prev) => [
      ...prev,
      { tempId: uid(), sizeId: '', colorId: '', sku: defaultSku, price: '', quantity: 0 },
    ]);
  };

  const removeVariant = (tempId: string) =>
    setVariants((prev) => prev.filter((v) => v.tempId !== tempId));

  const updateVariant = (tempId: string, field: keyof VariantRow, value: string | number) => {
    setVariants((prev) =>
      prev.map((v) => {
        if (v.tempId !== tempId) return v;
        const updated = { ...v, [field]: value };
        if ((field === 'sizeId' || field === 'colorId') && !isEdit) {
          const sizeName = refData.sizes.find((s) => s.id === updated.sizeId)?.name ?? '';
          const colorName = refData.colors.find((c) => c.id === updated.colorId)?.name ?? '';
          updated.sku = variantSku(sku, sizeName, colorName);
        }
        return updated;
      })
    );
  };

  // ─── Submit ───────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!name.trim() || !description.trim() || !price || !sku.trim() || !categoryId) {
      toast.error('Remplissez les champs obligatoires (nom, description, prix, SKU, catégorie)');
      setTab('info');
      return;
    }

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      name: name.trim(),
      description: description.trim(),
      shortDesc: shortDesc.trim(),
      price: parseFloat(price),
      comparePrice: comparePrice ? parseFloat(comparePrice) : undefined,
      sku: sku.trim(),
      categoryId,
      collectionId: collectionId || undefined,
      material: material.trim(),
      care: care.trim(),
      tags,
      isActive,
      isFeatured,
      isNew,
      images: images
        .filter((img) => img.url.trim())
        .map((img) => ({ url: img.url.trim(), alt: img.alt.trim(), position: img.position })),
      variants: variants.map((v) => ({
        sizeId: v.sizeId || undefined,
        colorId: v.colorId || undefined,
        sku: v.sku.trim(),
        price: v.price ? parseFloat(v.price) : undefined,
        quantity: v.quantity,
      })),
    };

    setSaving(true);
    try {
      const url = isEdit ? `/api/admin/products/${product.id}` : '/api/admin/products';
      const method = isEdit ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? 'Erreur lors de la sauvegarde');
        return;
      }
      toast.success(isEdit ? 'Produit mis à jour' : 'Produit créé');
      router.push('/admin/produits');
    } catch {
      toast.error('Erreur réseau');
    } finally {
      setSaving(false);
    }
  };

  // ─── Render ───────────────────────────────────────────────────────────────

  const inputCls =
    'w-full bg-noir border border-blanc/10 text-blanc/80 font-inter text-sm px-3 py-2 focus:outline-none focus:border-or/40 placeholder:text-blanc/20';
  const labelCls = 'block font-inter text-[10px] tracking-[0.2em] uppercase text-blanc/40 mb-1.5';
  const toggleCls = (on: boolean) =>
    `relative w-10 h-5 rounded-full transition-colors cursor-pointer flex-shrink-0 ${on ? 'bg-or' : 'bg-blanc/10'}`;

  return (
    <div>
      {/* Tab nav */}
      <div className="flex gap-0 mb-8 border-b border-blanc/10">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-5 py-3 font-inter text-xs tracking-[0.2em] uppercase transition-colors border-b-2 -mb-px ${
              tab === t.id
                ? 'text-or border-or'
                : 'text-blanc/30 border-transparent hover:text-blanc/60'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── TAB 1 : Informations ── */}
      {tab === 'info' && (
        <div className="space-y-6 max-w-2xl">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className={labelCls}>Nom du produit *</label>
              <input
                className={inputCls}
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Ex. Veste Tailored"
              />
            </div>

            <div>
              <label className={labelCls}>Prix (€) *</label>
              <input
                className={inputCls}
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div>
              <label className={labelCls}>Prix barré (€)</label>
              <input
                className={inputCls}
                type="number"
                min="0"
                step="0.01"
                value={comparePrice}
                onChange={(e) => setComparePrice(e.target.value)}
                placeholder="0.00"
              />
            </div>

            <div>
              <label className={labelCls}>SKU produit *</label>
              <input
                className={inputCls}
                value={sku}
                onChange={(e) => setSku(e.target.value.toUpperCase())}
                placeholder="Ex. VJKTLRD001"
              />
            </div>
            <div>
              <label className={labelCls}>Catégorie *</label>
              <select
                className={inputCls}
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="">— Sélectionner —</option>
                {refData.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>Collection</label>
              <select
                className={inputCls}
                value={collectionId ?? ''}
                onChange={(e) => setCollectionId(e.target.value)}
              >
                <option value="">— Aucune —</option>
                {refData.collections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Accroche courte</label>
              <input
                className={inputCls}
                value={shortDesc}
                onChange={(e) => setShortDesc(e.target.value)}
                placeholder="Une ligne de description courte"
              />
            </div>

            <div className="col-span-2">
              <label className={labelCls}>Description *</label>
              <textarea
                className={`${inputCls} resize-none`}
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description détaillée du produit (min. 10 caractères)"
              />
            </div>

            <div>
              <label className={labelCls}>Matière</label>
              <input
                className={inputCls}
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                placeholder="Ex. 100% laine vierge"
              />
            </div>
            <div>
              <label className={labelCls}>Entretien</label>
              <input
                className={inputCls}
                value={care}
                onChange={(e) => setCare(e.target.value)}
                placeholder="Ex. Lavage à la main 30°"
              />
            </div>

            <div className="col-span-2">
              <label className={labelCls}>Tags (séparés par virgule)</label>
              <input
                className={inputCls}
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Ex. hiver, casual, bestseller"
              />
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap gap-6 pt-2">
            {[
              { label: 'Actif', value: isActive, set: setIsActive },
              { label: 'Nouveau', value: isNew, set: setIsNew },
              { label: 'Vedette', value: isFeatured, set: setIsFeatured },
            ].map(({ label, value, set }) => (
              <button
                key={label}
                type="button"
                onClick={() => set(!value)}
                className="flex items-center gap-3"
              >
                <span className={toggleCls(value)}>
                  <span
                    className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${value ? 'translate-x-5' : ''}`}
                  />
                </span>
                <span className="font-inter text-xs text-blanc/60">{label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── TAB 2 : Images ── */}
      {tab === 'images' && (
        <div className="space-y-4 max-w-2xl">
          {images.length === 0 && (
            <p className="font-inter text-xs text-blanc/30 py-6 text-center border border-blanc/10">
              Aucune image — ajoutez des URLs ci-dessous
            </p>
          )}

          {images.map((img, idx) => (
            <div key={img.tempId} className="border border-blanc/10 p-4 space-y-3">
              <div className="flex items-center justify-between mb-1">
                <span className="font-inter text-[10px] tracking-widest uppercase text-blanc/30">
                  {img.position === 0 ? 'Image principale' : `Image ${idx + 1}`}
                </span>
                <div className="flex items-center gap-3">
                  {img.position !== 0 && (
                    <button
                      onClick={() => setPrimary(img.tempId)}
                      className="font-inter text-[10px] tracking-widest uppercase text-or/60 hover:text-or"
                    >
                      Définir principale
                    </button>
                  )}
                  <button
                    onClick={() => removeImage(img.tempId)}
                    className="font-inter text-[10px] tracking-widest uppercase text-blanc/20 hover:text-red-400"
                  >
                    Supprimer
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className={labelCls}>URL *</label>
                  <input
                    className={inputCls}
                    value={img.url}
                    onChange={(e) => updateImage(img.tempId, 'url', e.target.value)}
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <label className={labelCls}>Texte alt</label>
                  <input
                    className={inputCls}
                    value={img.alt}
                    onChange={(e) => updateImage(img.tempId, 'alt', e.target.value)}
                    placeholder="Description"
                  />
                </div>
              </div>

              {img.url && (
                <div className="relative w-16 h-20 overflow-hidden bg-anthracite mt-2">
                  <Image src={img.url} alt={img.alt || 'preview'} fill className="object-cover" sizes="64px" />
                </div>
              )}
            </div>
          ))}

          <button
            onClick={addImage}
            className="w-full h-10 border border-blanc/10 font-inter text-xs tracking-widest uppercase text-blanc/30 hover:text-blanc/60 hover:border-blanc/20 transition-colors"
          >
            + Ajouter une image
          </button>
        </div>
      )}

      {/* ── TAB 3 : Variantes ── */}
      {tab === 'variants' && (
        <div className="space-y-4">
          {variants.length === 0 && (
            <p className="font-inter text-xs text-blanc/30 py-6 text-center border border-blanc/10">
              Aucune variante — le stock global sera géré au niveau produit
            </p>
          )}

          {variants.map((v, idx) => (
            <div key={v.tempId} className="border border-blanc/10 p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="font-inter text-[10px] tracking-widest uppercase text-blanc/30">
                  Variante {idx + 1}
                </span>
                <button
                  onClick={() => removeVariant(v.tempId)}
                  className="font-inter text-[10px] tracking-widest uppercase text-blanc/20 hover:text-red-400"
                >
                  Supprimer
                </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                <div>
                  <label className={labelCls}>Taille</label>
                  <select
                    className={inputCls}
                    value={v.sizeId}
                    onChange={(e) => updateVariant(v.tempId, 'sizeId', e.target.value)}
                  >
                    <option value="">—</option>
                    {refData.sizes.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Couleur</label>
                  <select
                    className={inputCls}
                    value={v.colorId}
                    onChange={(e) => updateVariant(v.tempId, 'colorId', e.target.value)}
                  >
                    <option value="">—</option>
                    {refData.colors.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>SKU variante *</label>
                  <input
                    className={inputCls}
                    value={v.sku}
                    onChange={(e) => updateVariant(v.tempId, 'sku', e.target.value.toUpperCase())}
                    placeholder="SKU"
                  />
                </div>
                <div>
                  <label className={labelCls}>Prix (€)</label>
                  <input
                    className={inputCls}
                    type="number"
                    min="0"
                    step="0.01"
                    value={v.price}
                    onChange={(e) => updateVariant(v.tempId, 'price', e.target.value)}
                    placeholder="Hérite du produit"
                  />
                </div>
                <div>
                  <label className={labelCls}>Quantité *</label>
                  <input
                    className={inputCls}
                    type="number"
                    min="0"
                    value={v.quantity}
                    onChange={(e) => updateVariant(v.tempId, 'quantity', parseInt(e.target.value) || 0)}
                  />
                </div>
              </div>
            </div>
          ))}

          <button
            onClick={addVariant}
            className="w-full h-10 border border-blanc/10 font-inter text-xs tracking-widest uppercase text-blanc/30 hover:text-blanc/60 hover:border-blanc/20 transition-colors"
          >
            + Ajouter une variante
          </button>
        </div>
      )}

      {/* ── TAB 4 : Récapitulatif ── */}
      {tab === 'recap' && (
        <div className="max-w-lg space-y-4">
          <div className="border border-blanc/10 p-6 space-y-3">
            {[
              ['Nom', name || '—'],
              ['SKU', sku || '—'],
              ['Prix', price ? `${parseFloat(price).toFixed(2)} €` : '—'],
              ['Prix barré', comparePrice ? `${parseFloat(comparePrice).toFixed(2)} €` : '—'],
              [
                'Catégorie',
                refData.categories.find((c) => c.id === categoryId)?.name ?? '—',
              ],
              [
                'Collection',
                refData.collections.find((c) => c.id === collectionId)?.name ?? '—',
              ],
              ['Images', `${images.filter((i) => i.url).length}`],
              ['Variantes', `${variants.length}`],
              ['Statut', isActive ? 'Actif' : 'Inactif'],
              ['Tags', tagsInput || '—'],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between text-sm">
                <span className="font-inter text-[10px] tracking-[0.2em] uppercase text-blanc/30 w-28 flex-shrink-0">
                  {label}
                </span>
                <span className="font-inter text-xs text-blanc/70 text-right">{value}</span>
              </div>
            ))}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => router.push('/admin/produits')}
              className="h-10 px-6 font-inter text-xs tracking-widest uppercase border border-blanc/10 text-blanc/40 hover:text-blanc/60 hover:border-blanc/20 transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={handleSubmit}
              disabled={saving}
              className="h-10 px-8 font-inter text-xs tracking-widest uppercase bg-or text-noir hover:bg-or-clair transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Enregistrement…' : isEdit ? 'Mettre à jour' : 'Créer le produit'}
            </button>
          </div>
        </div>
      )}

      {/* Bottom action bar (always visible on non-recap tabs) */}
      {tab !== 'recap' && (
        <div className="flex justify-end gap-3 mt-10 pt-6 border-t border-blanc/10">
          <button
            onClick={() => router.push('/admin/produits')}
            className="h-10 px-6 font-inter text-xs tracking-widest uppercase border border-blanc/10 text-blanc/40 hover:text-blanc/60 transition-colors"
          >
            Annuler
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="h-10 px-8 font-inter text-xs tracking-widest uppercase bg-or text-noir hover:bg-or-clair transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Enregistrement…' : isEdit ? 'Mettre à jour' : 'Créer le produit'}
          </button>
        </div>
      )}
    </div>
  );
}
