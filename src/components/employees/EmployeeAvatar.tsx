import { useState } from 'react';

interface EmployeeAvatarProps {
  src?: string;
  name: string;
  sizeClass?: string;
  roundedClass?: string;
  textSizeClass?: string;
  className?: string;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function EmployeeAvatar({
  src,
  name,
  sizeClass = 'h-10 w-10',
  roundedClass = 'rounded-full',
  textSizeClass = 'text-xs',
  className = '',
}: EmployeeAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src) && failedSrc !== src;
  const initials = getInitials(name) || '?';

  if (showImage && src) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setFailedSrc(src)}
        className={`shrink-0 object-cover object-center ${sizeClass} ${roundedClass} ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`flex shrink-0 items-center justify-center bg-emerald-50 font-bold text-emerald-700 ring-1 ring-emerald-200/80 ${sizeClass} ${roundedClass} ${textSizeClass} ${className}`}
    >
      {initials}
    </div>
  );
}
