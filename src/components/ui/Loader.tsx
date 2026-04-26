'use client';

import { motion, AnimatePresence } from 'framer-motion';

interface LoaderProps {
  fullScreen?: boolean;
  label?: string;
}

export default function Loader({ fullScreen = false, label }: LoaderProps) {
  const container = fullScreen
    ? 'fixed inset-0 z-50 flex items-center justify-center bg-noir'
    : 'flex items-center justify-center p-8';

  return (
    <AnimatePresence>
      <motion.div
        className={container}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex flex-col items-center gap-6">
          <div className="relative w-12 h-12">
            <motion.div
              className="absolute inset-0 border border-or/30 rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            />
            <motion.div
              className="absolute inset-1 border-t border-or rounded-full"
              animate={{ rotate: -360 }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-1 h-1 bg-or rounded-full" />
            </div>
          </div>
          {label && (
            <p className="text-[10px] font-inter tracking-[0.3em] uppercase text-blanc/30">
              {label}
            </p>
          )}
          {fullScreen && (
            <motion.p
              className="text-[10px] font-inter tracking-[0.4em] uppercase text-or/60"
              animate={{ opacity: [0.3, 0.8, 0.3] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              OUTRENOIR
            </motion.p>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

export function PageLoader() {
  return <Loader fullScreen label="Chargement" />;
}

export function InlineLoader() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="relative w-8 h-8">
        <motion.div
          className="absolute inset-0 border border-blanc/20 rounded-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="absolute inset-1 border-t border-or/60 rounded-full"
          animate={{ rotate: -360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        />
      </div>
    </div>
  );
}
