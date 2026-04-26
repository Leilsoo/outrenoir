import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'gold' | 'new' | 'sale' | 'limited' | 'outline';
  className?: string;
}

export default function Badge({ children, variant = 'default', className }: BadgeProps) {
  const variants = {
    default: 'bg-anthracite text-blanc/70 border border-blanc/10',
    gold: 'bg-or text-noir',
    new: 'bg-noir border border-or text-or',
    sale: 'bg-red-900/80 text-blanc',
    limited: 'bg-or/10 text-or border border-or/30',
    outline: 'border border-blanc/20 text-blanc/60',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 text-[10px] font-inter font-semibold tracking-[0.15em] uppercase',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
