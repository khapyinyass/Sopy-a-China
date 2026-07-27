// src/components/ui/select.tsx
import * as React from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, hint, options, placeholder, id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-semibold text-text-body mb-1.5">
            {label}
            {props.required && <span className="text-gold ml-0.5">*</span>}
          </label>
        )}
        <div className="relative">
          <select
            id={inputId}
            className={cn(
              'w-full appearance-none rounded-lg border bg-white px-4 py-3 pr-10 text-sm text-text-body',
              'transition-all duration-200',
              'focus:outline-none focus:ring-2 focus:ring-navy/15 focus:border-navy/40',
              error
                ? 'border-red-300 focus:ring-red-100 focus:border-red-400'
                : 'border-gray-200 hover:border-gray-300',
              !props.value && 'text-text-muted',
              className
            )}
            ref={ref}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted pointer-events-none" />
        </div>
        {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
        {hint && !error && <p className="mt-1.5 text-xs text-text-muted">{hint}</p>}
      </div>
    );
  }
);
Select.displayName = 'Select';

export { Select };
