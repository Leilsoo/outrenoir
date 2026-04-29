'use client';

import { useState } from 'react';
import { Trash2, AlertTriangle, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

type Props = {
  productId: string;
  productName: string;
  /** Mode inline (dans le tableau) = icône seule. Mode page édition = bouton texte */
  variant?: 'icon' | 'button';
};

export default function DeleteProductButton({ productId, productName, variant = 'icon' }: Props) {
  const router = useRouter();
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function openConfirm(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setError('');
    setShowConfirm(true);
  }

  function closeConfirm() {
    if (loading) return;
    setShowConfirm(false);
    setError('');
  }

  async function handleDelete() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/products/${productId}?force=true`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Erreur de suppression');
      setShowConfirm(false);
      if (variant === 'button') {
        router.push('/admin/produits');
      }
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
      setLoading(false);
    }
  }

  return (
    <>
      {variant === 'icon' ? (
        <button
          onClick={openConfirm}
          className="p-1 text-blanc/20 hover:text-red-400 transition-colors"
          title="Supprimer définitivement"
          type="button"
        >
          <Trash2 size={14} />
        </button>
      ) : (
        <button
          onClick={openConfirm}
          type="button"
          className="flex items-center gap-2 font-inter text-[10px] uppercase tracking-[0.2em] text-blanc/30 hover:text-red-400 border border-blanc/10 hover:border-red-900/60 px-4 py-2 transition-colors"
        >
          <Trash2 size={13} />
          Supprimer le produit
        </button>
      )}

      {showConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-noir/80 backdrop-blur-sm"
          onClick={closeConfirm}
        >
          <div
            className="bg-anthracite border border-blanc/10 p-8 max-w-sm w-full mx-4"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-5">
              <AlertTriangle size={16} className="text-red-400 flex-shrink-0" />
              <h3 className="font-cormorant text-xl text-blanc font-light tracking-wide">
                Supprimer définitivement
              </h3>
            </div>

            <p className="font-inter text-xs text-blanc/50 leading-relaxed mb-2">
              Vous êtes sur le point de supprimer le produit :
            </p>
            <p className="font-inter text-sm text-blanc font-medium mb-4 line-clamp-2">
              &laquo;{productName}&raquo;
            </p>
            <p className="font-inter text-[11px] text-red-400/80 leading-relaxed mb-6">
              Cette action est <span className="font-semibold">irréversible</span>. Toutes les données
              associées (images, variantes, stocks) seront supprimées.
            </p>

            {error && (
              <p className="font-inter text-[11px] text-red-400 bg-red-900/20 border border-red-700/30 px-3 py-2 mb-4 leading-relaxed">
                {error}
              </p>
            )}

            <div className="flex items-center gap-3">
              <button
                onClick={closeConfirm}
                disabled={loading}
                type="button"
                className="flex-1 border border-blanc/10 text-blanc/40 hover:text-blanc hover:border-blanc/30 px-4 py-2.5 font-inter text-[10px] uppercase tracking-[0.2em] transition-colors disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                onClick={handleDelete}
                disabled={loading}
                type="button"
                className="flex-1 bg-red-900/60 hover:bg-red-800/80 border border-red-700/50 text-red-200 hover:text-red-100 px-4 py-2.5 font-inter text-[10px] uppercase tracking-[0.2em] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
