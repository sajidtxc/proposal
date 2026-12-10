import { useEffect, useState, type ImgHTMLAttributes } from 'react';

interface ResilientImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  fallbackLabel?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  ...rest
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackLabel || 'Photo placeholder'}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#6E1620] via-[#4E000E] to-[#3A1818] text-parchment/90 p-3 text-center ${className}`}
      >
        <span className="material-symbols-outlined text-2xl opacity-80" aria-hidden="true">
          photo_camera
        </span>
        {(fallbackLabel || alt) && (
          <span className="text-[11px] font-medium mt-1 line-clamp-2 opacity-90">
            {fallbackLabel || alt}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
}
