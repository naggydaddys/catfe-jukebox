import { Search, X } from 'lucide-react';
import { type ChangeEvent, useCallback } from 'react';

interface SearchBarProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}

export function SearchBar({ value, onChange, placeholder = 'Search…', className = '' }: SearchBarProps) {
  const clear = useCallback(() => onChange(''), [onChange]);

  return (
    <div className={`relative ${className}`}>
      <Search
        size={14}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-cafe-200 pointer-events-none"
        aria-hidden
      />
      <input
        type="search"
        value={value}
        onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
        placeholder={placeholder}
        className="
          w-full bg-cafe-600 border border-cafe-400 text-cafe-50 placeholder-cafe-200
          rounded-lg pl-8 pr-8 py-2 text-sm
          focus:outline-none focus:border-brass-500 focus:ring-1 focus:ring-brass-500/30
          transition-colors
        "
        aria-label={placeholder}
      />
      {value && (
        <button
          onClick={clear}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-cafe-200 hover:text-cafe-50"
          aria-label="Clear search"
        >
          <X size={12} />
        </button>
      )}
    </div>
  );
}
