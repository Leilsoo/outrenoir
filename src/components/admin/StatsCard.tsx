import { LucideIcon } from 'lucide-react';

interface Props {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: { value: number; label: string };
  accent?: boolean;
}

export default function StatsCard({ title, value, subtitle, icon: Icon, trend, accent }: Props) {
  return (
    <div className={`border p-6 ${accent ? 'border-or/40 bg-or/5' : 'border-blanc/10 bg-anthracite/30'}`}>
      <div className="flex items-start justify-between mb-4">
        <p className="font-inter text-[10px] uppercase tracking-[0.3em] text-blanc/30">{title}</p>
        <Icon size={16} className={accent ? 'text-or' : 'text-blanc/20'} />
      </div>
      <p className={`font-cormorant text-4xl font-light mb-1 ${accent ? 'text-or' : 'text-blanc'}`}>
        {value}
      </p>
      {subtitle && (
        <p className="font-inter text-xs text-blanc/30">{subtitle}</p>
      )}
      {trend && (
        <p className={`font-inter text-[10px] mt-3 ${trend.value >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
          {trend.value >= 0 ? '+' : ''}{trend.value}% {trend.label}
        </p>
      )}
    </div>
  );
}
