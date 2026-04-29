'use client';

import { useState, useRef, useTransition } from 'react';
import Image from 'next/image';
import { Save, Upload, Eye, EyeOff, Check, X, Loader2, ChevronDown, ChevronUp, Type, ImageIcon, Link2 } from 'lucide-react';

type ContentItem = {
  id: string;
  key: string;
  value: string;
  type: string;
  label: string;
  section: string;
  order: number;
};

type SectionLabels = Record<string, string>;
const SECTION_LABELS: SectionLabels = {
  hero: 'Section Hero — Bannière principale',
  collections: 'Section Collections',
  manifeste: 'Section Manifeste',
  histoire: 'Page Histoire — Notre histoire',
  footer: 'Pied de page',
};

type Props = {
  sections: Record<string, ContentItem[]>;
};

export default function ContentEditor({ sections }: Props) {
  const [values, setValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const items of Object.values(sections)) {
      for (const item of items) {
        init[item.key] = item.value;
      }
    }
    return init;
  });

  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<Record<string, string>>({});
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [preview, setPreview] = useState(true);
  const [isPending, startTransition] = useTransition();
  const fileRefs = useRef<Record<string, HTMLInputElement>>({});

  function toggleSection(section: string) {
    setCollapsed(prev => ({ ...prev, [section]: !prev[section] }));
  }

  async function saveField(key: string, value: string) {
    setSaving(prev => ({ ...prev, [key]: true }));
    setError(prev => ({ ...prev, [key]: '' }));
    try {
      const res = await fetch(`/api/content/${encodeURIComponent(key)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? 'Erreur de sauvegarde');
      }
      setSaved(prev => ({ ...prev, [key]: true }));
      setTimeout(() => setSaved(prev => ({ ...prev, [key]: false })), 2500);
    } catch (e) {
      setError(prev => ({ ...prev, [key]: (e as Error).message }));
    } finally {
      setSaving(prev => ({ ...prev, [key]: false }));
    }
  }

  async function saveSection(sectionItems: ContentItem[]) {
    startTransition(() => {});
    for (const item of sectionItems) {
      await saveField(item.key, values[item.key] ?? item.value);
    }
  }

  async function handleImageUpload(key: string, file: File, sectionKey: string) {
    setSaving(prev => ({ ...prev, [key]: true }));
    setError(prev => ({ ...prev, [key]: '' }));
    try {
      const form = new FormData();
      form.append('file', file);
      // Détermine le dossier de destination selon la section
      const folder = sectionKey === 'histoire' ? 'story' : 'products';
      form.append('folder', folder);
      const res = await fetch('/api/upload', { method: 'POST', body: form });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? 'Erreur upload');
      }
      const { url } = await res.json();
      setValues(prev => ({ ...prev, [key]: url }));
      await saveField(key, url);
    } catch (e) {
      setError(prev => ({ ...prev, [key]: (e as Error).message }));
      setSaving(prev => ({ ...prev, [key]: false }));
    }
  }

  function typeIcon(type: string) {
    if (type === 'IMAGE') return <ImageIcon size={11} className="text-or/60" />;
    if (type === 'URL') return <Link2 size={11} className="text-or/60" />;
    return <Type size={11} className="text-or/60" />;
  }

  const sortedSectionKeys = Object.keys(sections).sort((a, b) => {
    const order = ['hero', 'collections', 'manifeste', 'footer'];
    return (order.indexOf(a) ?? 99) - (order.indexOf(b) ?? 99);
  });

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-cormorant text-3xl text-blanc font-light tracking-wide">
            Éditeur de contenu
          </h1>
          <p className="font-inter text-xs text-blanc/30 tracking-[0.15em] uppercase mt-1">
            Modifiez les textes et images du site en temps réel
          </p>
        </div>
        <button
          onClick={() => setPreview(v => !v)}
          className="flex items-center gap-2 px-4 py-2 border border-blanc/10 text-blanc/40 hover:text-blanc hover:border-blanc/30 transition-all font-inter text-xs tracking-[0.1em] uppercase"
        >
          {preview ? <EyeOff size={13} /> : <Eye size={13} />}
          {preview ? 'Masquer aperçu' : 'Aperçu'}
        </button>
      </div>

      {/* Sections */}
      <div className="space-y-4">
        {sortedSectionKeys.map(sectionKey => {
          const items = sections[sectionKey];
          const label = SECTION_LABELS[sectionKey] ?? sectionKey;
          const isCollapsed = collapsed[sectionKey];
          const isSavingSection = isPending;

          return (
            <div key={sectionKey} className="border border-blanc/10 bg-anthracite/20">
              {/* Section header */}
              <button
                className="w-full flex items-center justify-between px-6 py-4 text-left group"
                onClick={() => toggleSection(sectionKey)}
              >
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 bg-or/60 block" />
                  <span className="font-cormorant text-lg text-blanc font-light tracking-wide group-hover:text-or transition-colors">
                    {label}
                  </span>
                  <span className="font-inter text-[9px] text-blanc/20 tracking-[0.2em] uppercase">
                    {items.length} champ{items.length > 1 ? 's' : ''}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  {!isCollapsed && (
                    <button
                      onClick={e => { e.stopPropagation(); saveSection(items); }}
                      disabled={isSavingSection}
                      className="flex items-center gap-2 px-4 py-1.5 bg-or/10 border border-or/30 text-or hover:bg-or/20 transition-all font-inter text-[10px] tracking-[0.15em] uppercase"
                    >
                      {isSavingSection ? <Loader2 size={11} className="animate-spin" /> : <Save size={11} />}
                      Tout sauvegarder
                    </button>
                  )}
                  {isCollapsed ? <ChevronDown size={14} className="text-blanc/30" /> : <ChevronUp size={14} className="text-blanc/30" />}
                </div>
              </button>

              {/* Fields */}
              {!isCollapsed && (
                <div className="border-t border-blanc/10 divide-y divide-blanc/5">
                  {items.map(item => {
                    const val = values[item.key] ?? item.value;
                    const isSavingThis = saving[item.key];
                    const isSavedThis = saved[item.key];
                    const err = error[item.key];

                    return (
                      <div key={item.key} className="px-6 py-5 group">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {typeIcon(item.type)}
                            <label className="font-inter text-xs text-blanc/60 tracking-[0.1em]">
                              {item.label}
                            </label>
                          </div>
                          <div className="flex items-center gap-2">
                            {isSavedThis && (
                              <span className="flex items-center gap-1 text-[10px] text-green-400/70 font-inter">
                                <Check size={10} /> Sauvegardé
                              </span>
                            )}
                            {err && (
                              <span className="flex items-center gap-1 text-[10px] text-red-400/70 font-inter">
                                <X size={10} /> {err}
                              </span>
                            )}
                            <span className="font-inter text-[9px] text-blanc/15 tracking-[0.15em]">
                              {item.key}
                            </span>
                          </div>
                        </div>

                        {/* IMAGE field */}
                        {item.type === 'IMAGE' ? (
                          <div className="flex items-start gap-4">
                            {preview && val && (
                              <div className="relative w-24 h-20 flex-shrink-0 overflow-hidden border border-blanc/10">
                                <Image
                                  src={val}
                                  alt={item.label}
                                  fill
                                  className="object-cover"
                                  unoptimized={val.startsWith('http')}
                                />
                              </div>
                            )}
                            <div className="flex-1 space-y-2">
                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={val}
                                  onChange={e => setValues(prev => ({ ...prev, [item.key]: e.target.value }))}
                                  className="flex-1 bg-noir/50 border border-blanc/10 text-blanc/80 font-inter text-xs px-3 py-2 focus:outline-none focus:border-or/40 placeholder:text-blanc/20"
                                  placeholder="URL de l'image ou /fichier.png"
                                />
                                <button
                                  onClick={() => saveField(item.key, val)}
                                  disabled={isSavingThis}
                                  className="px-3 py-2 bg-or/10 border border-or/20 text-or hover:bg-or/20 transition-all"
                                >
                                  {isSavingThis ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
                                </button>
                              </div>
                              <div>
                                <input
                                  ref={el => { if (el) fileRefs.current[item.key] = el; }}
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp"
                                  className="hidden"
                                  onChange={e => {
                                    const file = e.target.files?.[0];
                                    if (file) handleImageUpload(item.key, file, sectionKey);
                                  }}
                                />
                                <button
                                  onClick={() => fileRefs.current[item.key]?.click()}
                                  disabled={isSavingThis}
                                  className="flex items-center gap-2 px-3 py-1.5 border border-blanc/10 text-blanc/30 hover:text-blanc hover:border-blanc/30 transition-all font-inter text-[10px] tracking-[0.1em] uppercase"
                                >
                                  {isSavingThis ? <Loader2 size={10} className="animate-spin" /> : <Upload size={10} />}
                                  Uploader une image
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : item.type === 'RICHTEXT' ? (
                          // RICHTEXT field
                          <div className="space-y-2">
                            <textarea
                              value={val}
                              onChange={e => setValues(prev => ({ ...prev, [item.key]: e.target.value }))}
                              rows={4}
                              className="w-full bg-noir/50 border border-blanc/10 text-blanc/80 font-inter text-sm px-3 py-2 focus:outline-none focus:border-or/40 resize-y placeholder:text-blanc/20"
                              placeholder="Saisir le texte..."
                            />
                            <div className="flex justify-end">
                              <button
                                onClick={() => saveField(item.key, val)}
                                disabled={isSavingThis}
                                className="flex items-center gap-2 px-4 py-2 bg-or/10 border border-or/20 text-or hover:bg-or/20 transition-all font-inter text-[10px] tracking-[0.15em] uppercase"
                              >
                                {isSavingThis ? <Loader2 size={11} className="animate-spin" /> : <Save size={11} />}
                                Sauvegarder
                              </button>
                            </div>
                          </div>
                        ) : (
                          // TEXT / URL field
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={val}
                              onChange={e => setValues(prev => ({ ...prev, [item.key]: e.target.value }))}
                              onKeyDown={e => { if (e.key === 'Enter') saveField(item.key, val); }}
                              className="flex-1 bg-noir/50 border border-blanc/10 text-blanc/80 font-inter text-sm px-3 py-2 focus:outline-none focus:border-or/40 placeholder:text-blanc/20"
                              placeholder="Saisir une valeur..."
                            />
                            <button
                              onClick={() => saveField(item.key, val)}
                              disabled={isSavingThis}
                              className="px-3 py-2 bg-or/10 border border-or/20 text-or hover:bg-or/20 transition-all flex-shrink-0"
                            >
                              {isSavingThis ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Preview link */}
      <div className="mt-8 pt-6 border-t border-blanc/10 flex items-center justify-between">
        <p className="font-inter text-xs text-blanc/20 tracking-[0.1em]">
          Les modifications sont appliquées immédiatement après sauvegarde.
        </p>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 font-inter text-xs text-or/60 hover:text-or transition-colors tracking-[0.1em] uppercase"
        >
          <Eye size={12} />
          Voir le site
        </a>
      </div>
    </div>
  );
}
