'use client';

import { useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface CategoryItem { id: string; name: string; }
interface CollectionItem { id: string; name: string; }

interface ImageEntry {
  url: string;        // already-uploaded path (e.g. /uploads/products/…) or external URL
  alt: string;
  position: number;
  file?: File;        // pending local file
  preview?: string;   // blob URL for preview
}

export interface InitialProductData {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDesc: string | null;
  price: number;
  comparePrice: number | null;
  sku: string;
  material: string | null;
  care: string | null;
  categoryId: string;
  collectionId: string | null;
  isFeatured: boolean;
  isNew: boolean;
  isActive: boolean;
  tags: string[];
  images: { url: string; alt: string | null; position: number }[];
}

interface ProductFormProps {
  categories: CategoryItem[];
  collections: CollectionItem[];
  initialData?: InitialProductData;
}

function generateSlug(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export default function ProductForm({ categories, collections, initialData }: ProductFormProps) {
  const router = useRouter();
  const isEdit = !!initialData;
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Form state ──
  const [name, setName] = useState(initialData?.name ?? '');
  const [slug, setSlug] = useState(initialData?.slug ?? '');
  const [slugManual, setSlugManual] = useState(isEdit);
  const [description, setDescription] = useState(initialData?.description ?? '');
  const [shortDesc, setShortDesc] = useState(initialData?.shortDesc ?? '');
  const [price, setPrice] = useState(String(initialData?.price ?? ''));
  const [comparePrice, setComparePrice] = useState(String(initialData?.comparePrice ?? ''));
  const [sku, setSku] = useState(initialData?.sku ?? '');
  const [material, setMaterial] = useState(initialData?.material ?? '');
  const [care, setCare] = useState(initialData?.care ?? '');
  const [categoryId, setCategoryId] = useState(initialData?.categoryId ?? '');
  const [collectionId, setCollectionId] = useState(initialData?.collectionId ?? '');
  const [isFeatured, setIsFeatured] = useState(initialData?.isFeatured ?? false);
  const [isNew, setIsNew] = useState(initialData?.isNew ?? true);
  const [tags, setTags] = useState(initialData?.tags.join(', ') ?? '');
  const [images, setImages] = useState<ImageEntry[]>(
    initialData?.images.map(img => ({
      url: img.url,
      alt: img.alt ?? '',
      position: img.position,
    })) ?? []
  );
  const [saving, setSaving] = useState(false);

  // ── Handlers ──
  function handleNameChange(val: string) {
    setName(val);
    if (!slugManual) setSlug(generateSlug(val));
  }

  function handleSlugChange(val: string) {
    setSlug(generateSlug(val));
    setSlugManual(true);
  }

  function handleFilesAdded(files: FileList | null) {
    if (!files) return;
    Array.from(files).forEach((file) => {
      if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
        toast.error(`${file.name} : format non supporté (JPG, PNG, WebP)`);
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} : fichier trop lourd (max 5 MB)`);
        return;
      }
      const preview = URL.createObjectURL(file);
      setImages(prev => [...prev, {
        url: '',
        alt: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '),
        position: prev.length,
        file,
        preview,
      }]);
    });
  }

  function removeImage(index: number) {
    setImages(prev => {
      const entry = prev[index];
      if (entry.preview) URL.revokeObjectURL(entry.preview);
      return prev.filter((_, i) => i !== index).map((img, i) => ({ ...img, position: i }));
    });
  }

  function updateAlt(index: number, val: string) {
    setImages(prev => prev.map((img, i) => i === index ? { ...img, alt: val } : img));
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    handleFilesAdded(e.dataTransfer.files);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !slug.trim() || !description.trim() || !price || !sku.trim() || !categoryId) {
      toast.error('Remplissez tous les champs obligatoires (*)');
      return;
    }

    setSaving(true);
    try {
      // 1. Upload pending files
      const uploadedImages = await Promise.all(
        images.map(async (img, i) => {
          if (!img.file) {
            return { url: img.url, alt: img.alt, position: i };
          }
          const fd = new FormData();
          fd.append('file', img.file);
          const res = await fetch('/api/upload', { method: 'POST', body: fd });
          if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error ?? 'Upload échoué');
          }
          const { url } = await res.json();
          return { url, alt: img.alt, position: i };
        })
      );

      // 2. Filter valid entries
      const validImages = uploadedImages.filter(img => img.url);

      // 3. Submit product
      const payload = {
        name: name.trim(),
        slug: slug.trim(),
        description: description.trim(),
        shortDesc: shortDesc.trim() || null,
        price: parseFloat(price),
        comparePrice: comparePrice ? parseFloat(comparePrice) : null,
        sku: sku.trim(),
        material: material.trim() || null,
        care: care.trim() || null,
        categoryId,
        collectionId: collectionId || null,
        isFeatured,
        isNew,
        tags: tags.split(',').map(t => t.trim()).filter(Boolean),
        images: validImages,
      };

      const endpoint = isEdit ? `/api/products/${initialData!.id}` : '/api/products';
      const method = isEdit ? 'PUT' : 'POST';
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? 'Erreur serveur');
      }

      toast.success(isEdit ? 'Produit modifié !' : 'Produit créé !');
      router.push('/admin/produits');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-12">

      {/* ── Informations principales ── */}
      <section>
        <p className={sectionLabel}>Informations principales</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <label className={fieldLabel}>Nom du produit *</label>
            <input
              type="text"
              value={name}
              onChange={e => handleNameChange(e.target.value)}
              placeholder="Ex : Chemise Lin Surdimensionnée"
              className={fieldInput}
              required
            />
          </div>
          <div>
            <label className={fieldLabel}>Slug (URL) *</label>
            <input
              type="text"
              value={slug}
              onChange={e => handleSlugChange(e.target.value)}
              placeholder="chemise-lin-surdimensionnee"
              className={fieldInput}
              required
            />
            <p className="font-inter text-[9px] text-blanc/20 mt-1">/boutique/{slug || '…'}</p>
          </div>
          <div>
            <label className={fieldLabel}>SKU *</label>
            <input
              type="text"
              value={sku}
              onChange={e => setSku(e.target.value)}
              placeholder="ON-HAU-001"
              className={fieldInput}
              required
            />
          </div>
        </div>
      </section>

      {/* ── Description ── */}
      <section>
        <p className={sectionLabel}>Description</p>
        <div className="space-y-4">
          <div>
            <label className={fieldLabel}>Description courte</label>
            <input
              type="text"
              value={shortDesc}
              onChange={e => setShortDesc(e.target.value)}
              placeholder="1-2 lignes affichées sur la carte produit"
              className={fieldInput}
            />
          </div>
          <div>
            <label className={fieldLabel}>Description complète *</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={6}
              placeholder="Description longue affichée sur la page produit"
              className={`${fieldInput} resize-none`}
              required
            />
          </div>
        </div>
      </section>

      {/* ── Prix ── */}
      <section>
        <p className={sectionLabel}>Prix</p>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={fieldLabel}>Prix de vente (€) *</label>
            <input
              type="number"
              value={price}
              onChange={e => setPrice(e.target.value)}
              placeholder="490"
              min="0"
              step="0.01"
              className={fieldInput}
              required
            />
          </div>
          <div>
            <label className={fieldLabel}>Prix barré (€)</label>
            <input
              type="number"
              value={comparePrice}
              onChange={e => setComparePrice(e.target.value)}
              placeholder="Optionnel"
              min="0"
              step="0.01"
              className={fieldInput}
            />
          </div>
        </div>
      </section>

      {/* ── Classification ── */}
      <section>
        <p className={sectionLabel}>Classification</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={fieldLabel}>Catégorie *</label>
            <select
              value={categoryId}
              onChange={e => setCategoryId(e.target.value)}
              className={fieldSelect}
              required
            >
              <option value="">— Sélectionner —</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={fieldLabel}>Collection</label>
            <select
              value={collectionId}
              onChange={e => setCollectionId(e.target.value)}
              className={fieldSelect}
            >
              <option value="">— Aucune —</option>
              {collections.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-8 pt-1">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={e => setIsFeatured(e.target.checked)}
                className="w-3.5 h-3.5 accent-or"
              />
              <span className="font-inter text-xs text-blanc/60">Mis en avant</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isNew}
                onChange={e => setIsNew(e.target.checked)}
                className="w-3.5 h-3.5 accent-or"
              />
              <span className="font-inter text-xs text-blanc/60">Badge "Nouveau"</span>
            </label>
          </div>
        </div>
      </section>

      {/* ── Matière & Entretien ── */}
      <section>
        <p className={sectionLabel}>Matière &amp; Entretien</p>
        <div className="space-y-4">
          <div>
            <label className={fieldLabel}>Composition matière</label>
            <input
              type="text"
              value={material}
              onChange={e => setMaterial(e.target.value)}
              placeholder="Ex : 100% Lin naturel — 185 g/m²"
              className={fieldInput}
            />
          </div>
          <div>
            <label className={fieldLabel}>Instructions d'entretien</label>
            <input
              type="text"
              value={care}
              onChange={e => setCare(e.target.value)}
              placeholder="Ex : Lavage machine 30°C retourné."
              className={fieldInput}
            />
          </div>
          <div>
            <label className={fieldLabel}>Tags (séparés par des virgules)</label>
            <input
              type="text"
              value={tags}
              onChange={e => setTags(e.target.value)}
              placeholder="denim, flare, noir, signature"
              className={fieldInput}
            />
          </div>
        </div>
      </section>

      {/* ── Images ── */}
      <section>
        <p className={sectionLabel}>Images produit</p>

        {/* Drop zone */}
        <div
          onDrop={handleDrop}
          onDragOver={e => e.preventDefault()}
          onClick={() => fileInputRef.current?.click()}
          className="border border-dashed border-blanc/20 hover:border-or/50 transition-colors cursor-pointer py-10 px-6 flex flex-col items-center gap-3 mb-6"
        >
          <Upload size={22} className="text-blanc/30" />
          <div className="text-center">
            <p className="font-inter text-xs text-blanc/50">
              Déposer des images ici ou cliquer pour sélectionner
            </p>
            <p className="font-inter text-[9px] text-blanc/20 mt-1">
              JPG, PNG, WebP — max 5 MB par image
            </p>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={e => handleFilesAdded(e.target.files)}
        />

        {/* Previews grid */}
        {images.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {images.map((img, i) => (
              <div key={i} className="relative group border border-blanc/10">
                {/* Thumbnail */}
                <div className="aspect-[3/4] relative bg-anthracite overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.preview || img.url}
                    alt={img.alt || 'Image produit'}
                    className="w-full h-full object-cover"
                  />
                  {i === 0 && (
                    <span className="absolute top-2 left-2 font-inter text-[8px] uppercase tracking-[0.2em] bg-or text-noir px-2 py-0.5">
                      Principale
                    </span>
                  )}
                </div>
                {/* Alt text input */}
                <div className="p-2 bg-anthracite">
                  <input
                    type="text"
                    value={img.alt}
                    onChange={e => updateAlt(i, e.target.value)}
                    placeholder="Texte alternatif (SEO)"
                    className="w-full bg-transparent font-inter text-[10px] text-blanc/50 border-b border-blanc/10 pb-0.5 focus:outline-none focus:border-or/40 placeholder:text-blanc/20"
                  />
                </div>
                {/* Remove button */}
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="absolute top-2 right-2 w-6 h-6 bg-noir/80 hover:bg-noir flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="Supprimer l'image"
                >
                  <X size={12} className="text-blanc" />
                </button>
              </div>
            ))}
          </div>
        )}

        {images.length === 0 && (
          <p className="font-inter text-[10px] text-blanc/20 text-center py-4">
            Aucune image — le produit affichera un placeholder.
          </p>
        )}
      </section>

      {/* ── Actions ── */}
      <div className="flex items-center gap-6 pt-4 border-t border-blanc/10">
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 bg-or text-noir px-8 py-3.5 font-inter text-xs font-semibold uppercase tracking-[0.2em] hover:bg-or-clair transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving && <Loader2 size={14} className="animate-spin" />}
          {saving ? 'Enregistrement…' : isEdit ? 'Enregistrer les modifications' : 'Créer le produit'}
        </button>
        <a
          href="/admin/produits"
          className="font-inter text-xs text-blanc/30 hover:text-blanc transition-colors"
        >
          Annuler
        </a>
      </div>
    </form>
  );
}

// ── Style tokens ──
const sectionLabel = 'font-inter text-[9px] uppercase tracking-[0.4em] text-or/60 mb-6 block';
const fieldLabel = 'block font-inter text-[9px] uppercase tracking-[0.3em] text-blanc/40 mb-2';
const fieldInput = [
  'w-full bg-anthracite border border-blanc/10 px-4 py-3',
  'font-inter text-sm text-blanc placeholder:text-blanc/20',
  'focus:outline-none focus:border-or/40 transition-colors',
].join(' ');
const fieldSelect = [
  'w-full bg-anthracite border border-blanc/10 px-4 py-3',
  'font-inter text-sm text-blanc',
  'focus:outline-none focus:border-or/40 transition-colors cursor-pointer',
].join(' ');
