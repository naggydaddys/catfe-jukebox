import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { forwardRef } from 'react';

type Size = 'sm' | 'md' | 'lg' | 'xl';
type Variant = 'ghost' | 'solid' | 'brass' | 'neon';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  size?: Size;
  variant?: Variant;
  active?: boolean;
  children: ReactNode;
}

const SIZE_CLASSES: Record<Size, string> = {
  sm: 'w-7 h-7',
  md: 'w-9 h-9',
  lg: 'w-11 h-11',
  xl: 'w-14 h-14',
};

const ICON_SIZE_CLASSES: Record<Size, string> = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
  xl: 'text-xl',
};

const VARIANT_CLASSES: Record<Variant, string> = {
  ghost: 'text-cafe-100 hover:text-brass-300 hover:bg-cafe-500 disabled:opacity-40',
  solid: 'bg-cafe-500 text-cafe-50 hover:bg-cafe-400 disabled:opacity-40',
  brass: 'bg-brass-600 text-cafe-900 hover:bg-brass-500 shadow-sm disabled:opacity-40',
  neon: 'text-neon-teal hover:text-white hover:bg-neon-teal/20 disabled:opacity-40',
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ label, size = 'md', variant = 'ghost', active = false, children, className = '', ...rest }, ref) => {
    return (
      <button
        ref={ref}
        aria-label={label}
        title={label}
        className={`
          inline-flex items-center justify-center rounded-lg transition-all duration-150
          focus-visible:outline focus-visible:outline-2 focus-visible:outline-brass-500 focus-visible:outline-offset-2
          ${SIZE_CLASSES[size]}
          ${ICON_SIZE_CLASSES[size]}
          ${VARIANT_CLASSES[variant]}
          ${active ? 'text-brass-400 bg-cafe-400' : ''}
          ${className}
        `}
        {...rest}
      >
        {children}
      </button>
    );
  }
);

IconButton.displayName = 'IconButton';
