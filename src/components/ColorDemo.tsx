import { useEffect, useState } from 'react';
import ClipColorPanel from './ClipColorPanel';
import { DEFAULT_CLIP_COLOR, getPreviewColorFilter, getPreviewVignetteBackground } from '../lib/colorAdjustments';

export default function ColorDemo() {
  const [color, setColor] = useState(DEFAULT_CLIP_COLOR);

  useEffect(() => {
    const preview = document.getElementById('preview');
    preview?.style.setProperty('--filter', getPreviewColorFilter(color) ?? 'none');
    preview?.style.setProperty('--shade', getPreviewVignetteBackground(color.vignette) ?? 'none');
  }, [color]);

  return <ClipColorPanel color={color} onChange={setColor} />;
}
