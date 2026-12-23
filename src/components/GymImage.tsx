import { useState } from 'react';
import { Dumbbell } from 'lucide-react';

interface GymImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'eager' | 'lazy';
}

export function GymImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  loading = 'lazy',
}: GymImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#1C1B1B] via-[#161616] to-[#261A00] text-primary/80 border border-outline-gold/40 ${className}`}
      >
        <Dumbbell className="w-7 h-7" aria-hidden="true" />
        <span className="font-mono text-[11px] uppercase tracking-wider text-on-surface-variant px-3 text-center">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
