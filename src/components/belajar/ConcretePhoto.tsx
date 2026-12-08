import { useEffect, useState } from 'react';

interface ConcretePhotoProps {
  src?: string;
  label: string;
  hideLabelInFallback?: boolean;
}

export function ConcretePhoto({
  src,
  label,
  hideLabelInFallback = false,
}: ConcretePhotoProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={hideLabelInFallback ? 'Ilustrasi konsep sedang disiapkan' : label}
        className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-ink/20 bg-[#FDF8EC] px-6 text-center"
      >
        <span className="rounded-full bg-brand-purple/12 px-3.5 py-1 font-display text-xs font-extrabold uppercase tracking-wider text-brand-purple-dark">
          Simbol Visual
        </span>
        <p className="mt-3 font-display text-xl font-extrabold text-ink sm:text-2xl">
          {hideLabelInFallback ? 'Amati petunjuk & huruf di bawah' : label}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-ink/10 bg-[#FDF8EC]">
      <img
        src={src}
        alt={hideLabelInFallback ? 'Simbol objek latihan ejaan' : label}
        width={640}
        height={480}
        onError={() => setFailed(true)}
        className="aspect-[4/3] w-full object-contain p-4"
      />
    </div>
  );
}
