import type React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'ghost';
export type ButtonSize = 'md' | 'lg' | 'tv';

export interface TactileButtonProps {
  variant: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  shortcutHint?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  ariaLabel?: string;
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'btn-tactile-primary',
  secondary: 'btn-tactile-secondary',
  success: 'btn-tactile-success',
  warning: 'btn-tactile-warning',
  danger: 'btn-tactile-danger',
  ghost: 'btn-tactile-ghost',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'px-5 py-2.5 text-base min-h-[44px]',
  lg: 'px-7 py-3.5 text-lg min-h-[54px]',
  tv: 'px-9 py-5 text-2xl min-h-[72px] rounded-2xl',
};

export function TactileButton({
  variant,
  size = 'md',
  disabled = false,
  shortcutHint,
  onClick,
  type = 'button',
  className = '',
  ariaLabel,
  children,
}: TactileButtonProps) {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick?.();
    }
  };

  return (
    <button
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={disabled ? undefined : onClick}
      onKeyDown={handleKeyDown}
      className={`btn-tactile ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim()}
    >
      <span>{children}</span>
      {shortcutHint ? (
        <span
          aria-hidden="true"
          className="ml-1 inline-flex items-center justify-center rounded-lg bg-black/15 px-2 py-0.5 text-xs font-bold tracking-wide"
        >
          {shortcutHint}
        </span>
      ) : null}
    </button>
  );
}
