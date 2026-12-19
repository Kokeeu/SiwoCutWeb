const columns = 81;
const rows = 92;
const cellWidth = 8;
const cellHeight = 12;
const glyphs = ' .:;-=+!*co$8#%@';
const palette = [
  '#070a10', '#142740', '#154e99', '#1468ca', '#047aff', '#1687ff', '#209aff', '#35a4ff',
  '#4daeff', '#6ebaff', '#90c9ff', '#a6d5ff', '#c1e0ff', '#d8edff', '#e2f7ff', '#f6fbff',
];

function context(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d')!;
}

function makeAtlas() {
  const atlas = context(cellWidth * glyphs.length, cellHeight * palette.length);
  atlas.font = 'bold 13px monospace';
  atlas.textBaseline = 'top';
  palette.forEach((color, row) => {
    for (let col = 0; col < glyphs.length; col++) {
      const x = col * cellWidth, y = row * cellHeight;
      atlas.fillStyle = color;
      atlas.globalAlpha = .2;
      atlas.fillRect(x, y, cellWidth, cellHeight);
      atlas.globalAlpha = 1;
      atlas.fillText(glyphs[col], x, y);
    }
  });
  return atlas.canvas;
}

export function makeFrame(image: HTMLImageElement) {
  const sampler = context(columns, rows);
  sampler.imageSmoothingQuality = 'high';
  sampler.drawImage(image, 0, 0, columns, rows);
  const pixels = sampler.getImageData(0, 0, columns, rows).data;
  const atlas = makeAtlas();
  const width = columns * cellWidth, height = rows * cellHeight;
  const base = context(width, height);
  const tones = new Uint8Array(rows * columns);

  function stamp(ctx: CanvasRenderingContext2D, i: number, tone: number, glyph: number) {
    const x = (i % columns) * cellWidth, y = Math.floor(i / columns) * cellHeight;
    ctx.fillStyle = '#05080d';
    ctx.fillRect(x, y, cellWidth, cellHeight);
    ctx.drawImage(atlas, glyph * cellWidth, tone * cellHeight, cellWidth, cellHeight,
      x, y, cellWidth, cellHeight);
  }

  for (let i = 0; i < tones.length; i++) {
    const r = pixels[i * 4], g = pixels[i * 4 + 1], b = pixels[i * 4 + 2];
    const value = (.34 * r + .4 * g + .26 * b) / 255;
    const tone = Math.round(15 * value);
    tones[i] = tone;
    const grain = Math.round(1.5 * Math.sin(i * i * 17));
    stamp(base, i, tone, Math.max(0, Math.min(15, tone + grain)));
  }

  return {
    strip(canvas: HTMLCanvasElement) {
      const w = canvas.clientWidth;
      if (!w) return;
      canvas.width = w * 2;
      canvas.height = canvas.clientHeight * 2;
      const ctx = canvas.getContext('2d')!;
      const tile = Math.ceil(canvas.width / Math.max(1, Math.round(w / 78)));
      for (let x = 0; x < canvas.width; x += tile) {
        ctx.drawImage(base.canvas, 0, height * .23, width, height * .38, x, 0, tile, canvas.height);
      }
    },
    draw(canvas: HTMLCanvasElement, time: number, pointer: { x: number; y: number } | null) {
      if (canvas.width !== width) {
        canvas.width = width;
        canvas.height = height;
      }
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(base.canvas, 0, 0);
      const scan = (time * 14) % (rows + 10) - 5;
      for (let i = 0; i < tones.length; i++) {
        const x = i % columns, y = Math.floor(i / columns);
        const hover = pointer && (x - pointer.x * columns) ** 2 + (y - pointer.y * rows) ** 2 < 60;
        const shine = Math.abs(y - scan) < 1.3;
        if (!hover && !shine && (i * 71 + Math.floor(time * 12)) % 19 !== 0) continue;
        const boost = hover ? 4 : shine ? 2 : 0;
        const tone = Math.min(15, tones[i] + boost);
        const glyph = Math.max(0, Math.min(15, tone + Math.round(2 * Math.sin(i + time * 10))));
        stamp(ctx, i, tone, glyph);
      }
    },
  };
}
