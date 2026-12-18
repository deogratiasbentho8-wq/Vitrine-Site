import React, { useState } from 'react';
import { Layers } from 'lucide-react';

interface MediaFrameProps {
  src?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  aspectClass?: string;
  fallbackLabel?: string;
}

export function MediaFrame({
  src,
  alt,
  className = '',
  imgClassName = '',
  aspectClass = 'aspect-[4/3]',
  fallbackLabel,
}: MediaFrameProps) {
  const [failed, setFailed] = useState(false);

  const showFallback = !src || failed;

  return (
    <div
      className={`relative overflow-hidden bg-[var(--brand-surface-alt)] ${aspectClass} ${className}`}
    >
      {showFallback ? (
        <div
          className="flex h-full w-full flex-col items-center justify-center p-6 text-center"
          style={{
            background:
              'linear-gradient(135deg, color-mix(in srgb, var(--brand-primary) 10%, var(--brand-surface-alt)) 0%, var(--brand-surface) 100%)',
          }}
        >
          <Layers className="mb-3 h-7 w-7 text-[var(--brand-accent)]" strokeWidth={1.5} />
          <span className="font-display text-lg font-medium text-[var(--brand-ink)]">
            {fallbackLabel || alt}
          </span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-transform duration-500 ease-out ${imgClassName}`}
        />
      )}
    </div>
  );
}
