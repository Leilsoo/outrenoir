'use client';

import { useState, useCallback } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, X, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FilterGroup {
  label: string;
  key: string;
  options: { value: string; label: string }[];
}

const sortOptions = [
  { value: 'newest', label: 'Nouveautés' },
  { value: 'price-asc', label: 'Prix croissant' },
  { value: 'price-desc', label: 'Prix décroissant' },
  { value: 'popular', label: 'Popularité' },
];

interface ProductFiltersProps {
  categories: { slug: string; name: string }[];
  collections: { slug: string; name: string }[];
  colors: { name: string; label: string; hex: string }[];
  sizes: { name: string; label: string }[];
  total: number;
}

export default function ProductFilters({
  categories,
  collections,
  colors,
  sizes,
  total,
}: ProductFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<string[]>(['category', 'collection']);

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (params.get(key) === value) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
      params.delete('page');
      router.push(`${pathname}?${params.toString()}`);
    },
    [router, pathname, searchParams]
  );

  const updateSort = useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set('sort', value);
      router.push(`${pathname}?${params.toString()}`);
    },
    [router, pathname, searchParams]
  );

  const clearAll = useCallback(() => {
    router.push(pathname);
  }, [router, pathname]);

  const activeFilters = ['category', 'collection', 'color', 'size'].filter(
    (key) => searchParams.has(key)
  );

  const toggleGroup = (key: string) => {
    setExpandedGroups((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const filterGroups: FilterGroup[] = [
    { label: 'Catégories', key: 'category', options: categories.map((c) => ({ value: c.slug, label: c.name })) },
    { label: 'Collections', key: 'collection', options: collections.map((c) => ({ value: c.slug, label: c.name })) },
    { label: 'Tailles', key: 'size', options: sizes.map((s) => ({ value: s.name, label: s.label })) },
  ];

  const FiltersContent = () => (
    <div className="space-y-0">
      {/* Sort */}
      <div className="border-b border-blanc/10 pb-6 mb-0">
        <p className="text-[9px] font-inter tracking-[0.3em] uppercase text-blanc/40 mb-4">
          Trier par
        </p>
        <div className="space-y-2">
          {sortOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => updateSort(opt.value)}
              className={cn(
                'block text-left font-inter text-sm transition-colors w-full',
                searchParams.get('sort') === opt.value
                  ? 'text-or'
                  : 'text-blanc/50 hover:text-blanc'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filter groups */}
      {filterGroups.map((group) => (
        <div key={group.key} className="border-b border-blanc/10 py-5">
          <button
            onClick={() => toggleGroup(group.key)}
            className="flex items-center justify-between w-full text-left mb-0"
          >
            <p className="text-[9px] font-inter tracking-[0.3em] uppercase text-blanc/40">
              {group.label}
            </p>
            <ChevronDown
              size={14}
              className={cn(
                'text-blanc/30 transition-transform',
                expandedGroups.includes(group.key) ? 'rotate-180' : ''
              )}
            />
          </button>
          <AnimatePresence initial={false}>
            {expandedGroups.includes(group.key) && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="pt-4 space-y-2">
                  {group.options.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => updateFilter(group.key, opt.value)}
                      className={cn(
                        'flex items-center gap-2.5 text-sm font-inter transition-colors w-full text-left',
                        searchParams.get(group.key) === opt.value
                          ? 'text-or'
                          : 'text-blanc/50 hover:text-blanc'
                      )}
                    >
                      <span
                        className={cn(
                          'w-3 h-3 border flex-shrink-0 flex items-center justify-center',
                          searchParams.get(group.key) === opt.value
                            ? 'border-or bg-or/20'
                            : 'border-blanc/20'
                        )}
                      >
                        {searchParams.get(group.key) === opt.value && (
                          <span className="w-1.5 h-1.5 bg-or block" />
                        )}
                      </span>
                      {opt.label}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}

      {/* Colors */}
      <div className="pt-5">
        <p className="text-[9px] font-inter tracking-[0.3em] uppercase text-blanc/40 mb-4">
          Couleurs
        </p>
        <div className="flex flex-wrap gap-2">
          {colors.map((color) => (
            <button
              key={color.name}
              onClick={() => updateFilter('color', color.name)}
              title={color.label}
              className={cn(
                'w-7 h-7 rounded-full border-2 transition-all',
                searchParams.get('color') === color.name
                  ? 'border-or scale-110'
                  : 'border-transparent hover:border-blanc/40'
              )}
              style={{ backgroundColor: color.hex }}
              aria-label={color.label}
            />
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-60 flex-shrink-0">
        <div className="sticky top-28">
          <div className="flex items-center justify-between mb-6">
            <p className="font-cormorant text-lg text-blanc">Filtres</p>
            {activeFilters.length > 0 && (
              <button
                onClick={clearAll}
                className="text-[10px] font-inter text-blanc/40 hover:text-blanc tracking-wider flex items-center gap-1"
              >
                <X size={10} />
                Tout effacer
              </button>
            )}
          </div>
          <FiltersContent />
        </div>
      </aside>

      {/* Mobile filter button */}
      <div className="lg:hidden">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => setMobileOpen(true)}
            className="flex items-center gap-2 border border-blanc/20 px-4 py-2.5 text-xs font-inter tracking-widest uppercase text-blanc/70 hover:border-blanc/50 transition-colors"
          >
            <SlidersHorizontal size={14} />
            Filtres{activeFilters.length > 0 ? ` (${activeFilters.length})` : ''}
          </button>
          <p className="font-inter text-xs text-blanc/30">
            {total} résultats
          </p>
        </div>

        {/* Mobile drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div
                className="fixed inset-0 z-50 bg-noir/70 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileOpen(false)}
              />
              <motion.div
                className="fixed left-0 top-0 bottom-0 z-50 w-80 bg-noir border-r border-blanc/10 overflow-y-auto"
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex items-center justify-between px-6 py-5 border-b border-blanc/10">
                  <p className="font-cormorant text-lg text-blanc">Filtres</p>
                  <button onClick={() => setMobileOpen(false)}>
                    <X size={18} className="text-blanc/50" />
                  </button>
                </div>
                <div className="px-6 py-6">
                  <FiltersContent />
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
