import { InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={id}
            className="text-xs font-inter font-medium tracking-widest uppercase text-blanc/60"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          className={cn(
            'h-12 w-full bg-anthracite border border-blanc/10 px-4 font-inter text-sm text-blanc placeholder:text-blanc/30',
            'focus:outline-none focus:border-or transition-colors duration-200',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            error && 'border-red-500 focus:border-red-400',
            className
          )}
          {...props}
        />
        {error && (
          <p className="text-xs font-inter text-red-400">{error}</p>
        )}
        {hint && !error && (
          <p className="text-xs font-inter text-blanc/40">{hint}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
