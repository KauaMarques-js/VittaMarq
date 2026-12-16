import { cn } from '@/lib/cn';

interface VittaMarqLogoProps {
  compact?: boolean;
  tone?: 'light' | 'dark';
  className?: string;
}

export function VittaMarqLogo({ compact = false, tone = 'light', className }: VittaMarqLogoProps) {
  const isDark = tone === 'dark';

  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x={isDark ? '0.5' : '0'}
          y={isDark ? '0.5' : '0'}
          width={isDark ? '27' : '28'}
          height={isDark ? '27' : '28'}
          rx="7"
          fill={isDark ? 'var(--color-sidebar-elevated)' : 'var(--color-sidebar)'}
          stroke={isDark ? 'var(--color-sidebar-border)' : undefined}
        />
        <path
          d="M7 8.5L12.6 20H15.2L21 8.5H17.9L13.9 16.8L10.1 8.5H7Z"
          fill="var(--color-sidebar-ink)"
        />
        <path d="M16.2 8.5H21L18.4 13.8L16.2 8.5Z" fill="var(--color-accent-warm)" />
      </svg>
      {!compact ? (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'text-[15px] font-semibold tracking-tight',
              isDark ? 'text-sidebar-ink' : 'text-ink',
            )}
          >
            VittaMarq
          </span>
          <span
            className={cn(
              'mt-0.5 text-[10px] font-medium tracking-wider uppercase',
              isDark ? 'text-sidebar-muted' : 'text-ink-muted',
            )}
          >
            CRM · Financeiro
          </span>
        </span>
      ) : null}
    </span>
  );
}
