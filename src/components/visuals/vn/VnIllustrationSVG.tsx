import { type ReactElement, useEffect, useState } from 'react';
import {
  VN_AVAILABLE_IMAGE_IDS,
  VN_IMAGE_BASE_PATH,
} from '@/engine/vietnamese/imageManifest';
import type { VnSvgId } from '@/engine/vietnamese/svgIds';
import { ANIMAL_SVGS } from './animals';
import { FOOD_SVGS } from './food';
import { NATURE_SVGS } from './nature';
import { OBJECT_SVGS } from './objects';

const VN_ILLUSTRATION_MAP: Record<VnSvgId, () => ReactElement> = {
  ...ANIMAL_SVGS,
  ...FOOD_SVGS,
  ...OBJECT_SVGS,
  ...NATURE_SVGS,
};

interface VnIllustrationSVGProps {
  svgId: string;
  alt?: string;
  className?: string;
}

export function VnIllustrationSVG({
  svgId,
  alt,
  className = 'h-28 w-28 sm:h-32 sm:w-32',
}: VnIllustrationSVGProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [svgId]);

  if (VN_AVAILABLE_IMAGE_IDS.has(svgId) && !imgFailed) {
    return (
      <img
        src={`${VN_IMAGE_BASE_PATH}/${svgId}.webp`}
        alt={alt ?? ''}
        aria-hidden={alt ? undefined : true}
        loading="eager"
        decoding="async"
        draggable={false}
        onError={() => setImgFailed(true)}
        className={`shrink-0 select-none rounded-3xl border-2 border-amber-200/80 bg-[#fffbf5] object-cover shadow-xs ${className}`}
      />
    );
  }

  const Renderer =
    VN_ILLUSTRATION_MAP[svgId as VnSvgId] ?? VN_ILLUSTRATION_MAP.star;

  return (
    <svg
      viewBox="0 0 120 120"
      className={`shrink-0 select-none ${className}`}
      role={alt ? 'img' : undefined}
      aria-label={alt}
      aria-hidden={alt ? undefined : true}
    >
      <rect
        x="4"
        y="4"
        width="112"
        height="112"
        rx="26"
        fill="#fffbf5"
        stroke="#fde68a"
        strokeWidth="2.5"
      />
      <Renderer />
    </svg>
  );
}
