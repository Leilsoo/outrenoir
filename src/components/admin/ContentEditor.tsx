'use client';

import { useState, useCallback } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  arrayMove,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Eye, EyeOff, GripVertical, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';

type SectionField = {
  id: string;
  key: string;
  value: string;
  type: string;
  label: string;
  order: number;
};

type Section = {
  id: string;
  type: string;
  title: string;
  order: number;
  isVisible: boolean;
  fields: SectionField[];
};

type PageData = {
  id: string;
  slug: string;
  title: string;
  isPublished: boolean;
  sections: Section[];
};

// ─── Field editor ─────────────────────────────────────────────────────────────

function FieldEditor({
  field,
  value,
  onChange,
}: {
  field: SectionField;
  value: string;
  onChange: (key: string, val: string) => void;
}) {
  const inputClass =
    'w-full bg-noir border border-blanc/10 px-3 py-2 font-inter text-sm text-blanc ' +
    'placeholder:text-blanc/20 focus:outline-none focus:border-or transition-colors duration-200';

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[9px] font-inter uppercase tracking-[0.3em] text-blanc/40">
        {field.label}
      </label>

      {field.type === 'textarea' ? (
        <textarea
          value={value}
          onChange={(e) => onChange(field.key, e.target.value)}
          rows={4}
          className={inputClass}
        />
      ) : field.type === 'color' ? (
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={value || '#000000'}
            onChange={(e) => onChange(field.key, e.target.value)}
            className="w-12 h-10 border border-blanc/10 bg-transparent cursor-pointer"
          />
          <span className="font-inter text-xs text-blanc/40 font-mono">{value || '#000000'}</span>
        </div>
      ) : field.type === 'image' ? (
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(field.key, e.target.value)}
              placeholder="https://..."
              className={`${inputClass} flex-1`}
            />
            <button
              type="button"
              onClick={() => toast('Bientôt disponible', { icon: '🔜' })}
              className="px-3 border border-blanc/10 font-inter text-xs text-blanc/40 hover:text-blanc/60 hover:border-blanc/20 transition-colors whitespace-nowrap"
            >
              Uploader
            </button>
          </div>
          {value && (
            <div className="relative w-full h-20 overflow-hidden border border-blanc/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={value} alt="" className="w-full h-full object-cover" />
            </div>
          )}
        </div>
      ) : (
        <input
          type={field.type === 'url' ? 'url' : 'text'}
          value={value}
          onChange={(e) => onChange(field.key, e.target.value)}
          className={inputClass}
        />
      )}
    </div>
  );
}

// ─── Sortable section ──────────────────────────────────────────────────────────

function SortableSection({
  section,
  fieldValues,
  isVisible,
  saving,
  onFieldChange,
  onSave,
  onToggleVisibility,
}: {
  section: Section;
  fieldValues: Record<string, string>;
  isVisible: boolean;
  saving: boolean;
  onFieldChange: (sectionId: string, key: string, val: string) => void;
  onSave: (sectionId: string) => void;
  onToggleVisibility: (sectionId: string, newVisible: boolean) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: section.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    position: isDragging ? ('relative' as const) : undefined,
    zIndex: isDragging ? 10 : undefined,
  };

  return (
    <div ref={setNodeRef} style={style} className="border border-blanc/10 bg-anthracite/20">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-blanc/10 bg-anthracite/40">
        <button
          {...attributes}
          {...listeners}
          className="text-blanc/20 hover:text-blanc/50 cursor-grab active:cursor-grabbing touch-none"
          aria-label="Déplacer la section"
        >
          <GripVertical size={14} />
        </button>
        <span className="flex-1 font-inter text-xs uppercase tracking-[0.25em] text-blanc/60">
          {section.title}
        </span>
        <span className="font-inter text-[9px] text-or/30 tracking-[0.2em] uppercase px-2 py-0.5 border border-or/10">
          {section.type}
        </span>
        <button
          type="button"
          onClick={() => onToggleVisibility(section.id, !isVisible)}
          title={isVisible ? 'Masquer la section' : 'Afficher la section'}
          className="text-blanc/30 hover:text-or transition-colors"
        >
          {isVisible ? <Eye size={13} /> : <EyeOff size={13} />}
        </button>
      </div>

      {/* Fields */}
      <div className="p-4 space-y-4">
        {section.fields.map((field) => (
          <FieldEditor
            key={field.key}
            field={field}
            value={fieldValues[field.key] ?? field.value}
            onChange={(key, val) => onFieldChange(section.id, key, val)}
          />
        ))}
        <div className="pt-2 border-t border-blanc/5 flex justify-end">
          <Button size="sm" variant="gold" loading={saving} onClick={() => onSave(section.id)}>
            Enregistrer
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────

export default function ContentEditor({ page }: { page: PageData }) {
  const [sections, setSections] = useState<Section[]>(page.sections);

  const [fieldValues, setFieldValues] = useState<Record<string, Record<string, string>>>(() => {
    const init: Record<string, Record<string, string>> = {};
    for (const s of page.sections) {
      init[s.id] = {};
      for (const f of s.fields) init[s.id][f.key] = f.value;
    }
    return init;
  });

  const [visibility, setVisibility] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const s of page.sections) init[s.id] = s.isVisible;
    return init;
  });

  const [isPublished, setIsPublished] = useState(page.isPublished);
  const [savingSection, setSavingSection] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleFieldChange = useCallback((sectionId: string, key: string, val: string) => {
    setFieldValues((prev) => ({
      ...prev,
      [sectionId]: { ...prev[sectionId], [key]: val },
    }));
  }, []);

  const handleSaveSection = useCallback(
    async (sectionId: string) => {
      setSavingSection(sectionId);
      const section = sections.find((s) => s.id === sectionId);
      if (!section) { setSavingSection(null); return; }

      const fields = section.fields.map((f) => ({
        key: f.key,
        value: fieldValues[sectionId]?.[f.key] ?? f.value,
      }));

      try {
        const res = await fetch(`/api/admin/content/${page.slug}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sectionId, fields }),
        });
        if (!res.ok) throw new Error();
        toast.success('Section enregistrée');
      } catch {
        toast.error('Erreur lors de la sauvegarde');
      } finally {
        setSavingSection(null);
      }
    },
    [sections, fieldValues, page.slug]
  );

  const handleToggleVisibility = useCallback(
    async (sectionId: string, newVisible: boolean) => {
      setVisibility((prev) => ({ ...prev, [sectionId]: newVisible }));
      const section = sections.find((s) => s.id === sectionId);
      if (!section) return;

      try {
        const res = await fetch(`/api/admin/content/${page.slug}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sections: [{ id: sectionId, order: section.order, isVisible: newVisible }],
          }),
        });
        if (!res.ok) throw new Error();
      } catch {
        setVisibility((prev) => ({ ...prev, [sectionId]: !newVisible }));
        toast.error('Erreur lors de la mise à jour');
      }
    },
    [sections, page.slug]
  );

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      const oldIndex = sections.findIndex((s) => s.id === active.id);
      const newIndex = sections.findIndex((s) => s.id === over.id);
      const reordered = arrayMove(sections, oldIndex, newIndex).map((s, i) => ({
        ...s,
        order: i + 1,
      }));
      setSections(reordered);

      try {
        const res = await fetch(`/api/admin/content/${page.slug}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sections: reordered.map(({ id, order }) => ({ id, order })),
          }),
        });
        if (!res.ok) throw new Error();
        toast.success('Ordre mis à jour');
      } catch {
        setSections(sections);
        toast.error('Erreur lors du réordonnancement');
      }
    },
    [sections, page.slug]
  );

  const handleTogglePublish = useCallback(async () => {
    setPublishing(true);
    const newState = !isPublished;
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: page.slug, isPublished: newState }),
      });
      if (!res.ok) throw new Error();
      setIsPublished(newState);
      toast.success(newState ? 'Page publiée' : 'Page dépubliée');
    } catch {
      toast.error('Erreur lors de la publication');
    } finally {
      setPublishing(false);
    }
  }, [isPublished, page.slug]);

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <Link
            href="/admin/contenu"
            className="inline-flex items-center gap-1.5 font-inter text-[9px] uppercase tracking-[0.3em] text-blanc/30 hover:text-or transition-colors mb-3"
          >
            <span>←</span> Contenu des pages
          </Link>
          <h1 className="font-cormorant text-display-sm text-blanc font-light">{page.title}</h1>
          <p className="font-inter text-xs text-blanc/30 mt-1 tracking-[0.1em] font-mono">
            /{page.slug}
          </p>
        </div>
        <div className="flex items-center gap-3 mt-2">
          <span
            className={`font-inter text-[9px] tracking-[0.3em] uppercase px-2 py-1 border ${
              isPublished
                ? 'text-emerald-400 border-emerald-400/30 bg-emerald-400/5'
                : 'text-blanc/30 border-blanc/10'
            }`}
          >
            {isPublished ? 'Publié' : 'Brouillon'}
          </span>
          <Button
            size="sm"
            variant={isPublished ? 'outline' : 'gold'}
            loading={publishing}
            onClick={handleTogglePublish}
          >
            {isPublished ? 'Dépublier' : 'Publier'}
          </Button>
        </div>
      </div>

      {sections.length === 0 ? (
        <p className="font-inter text-xs text-blanc/20 py-12 text-center">
          Aucune section configurée pour cette page.
        </p>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={sections.map((s) => s.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-3">
              {sections.map((section) => (
                <SortableSection
                  key={section.id}
                  section={section}
                  fieldValues={fieldValues[section.id] ?? {}}
                  isVisible={visibility[section.id] ?? section.isVisible}
                  saving={savingSection === section.id}
                  onFieldChange={handleFieldChange}
                  onSave={handleSaveSection}
                  onToggleVisibility={handleToggleVisibility}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}
