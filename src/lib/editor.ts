import { makeFrame } from './ascii';
import { clips, duration } from './project';

export function initEditor() {
  const stage = document.querySelector<HTMLElement>('.stage')!;
  const story = document.getElementById('inicio')!;
  const pitch = document.querySelector<HTMLElement>('.pitch')!;
  const editor = document.getElementById('editor')!;
  const monitor = stage.querySelector<HTMLElement>('.monitor')!;
  const heading = pitch.querySelector('h1')!;
  const compact = matchMedia('(max-width: 760px), (pointer: coarse) and (max-height: 540px)');
  const panels = document.querySelectorAll<HTMLElement>('.demo');
  const choices = document.querySelectorAll<HTMLButtonElement>('[data-shot]');
  const images = Array.from(document.querySelectorAll<HTMLImageElement>('.stills img'));
  const strips = document.querySelectorAll<HTMLCanvasElement>('.strip canvas');
  const ascii = document.querySelector<HTMLCanvasElement>('#ascii')!;
  const seek = document.querySelector<HTMLInputElement>('#seek')!;
  const head = document.getElementById('head')!;
  const sound = document.getElementById('sound')!;
  const clock = document.getElementById('clock')!;
  const toggle = document.getElementById('toggle')!;
  const menu = document.getElementById('menu')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const frames = new Map<number, ReturnType<typeof makeFrame>>();
  const starts = clips.map((_, i) => clips.slice(0, i).reduce((sum, clip) => sum + clip.seconds, 0));
  let time = seek.valueAsNumber;
  let index = -1;
  let progress = 0;
  let visible = true;
  let playing = !reduced.matches;
  let pointer: { x: number; y: number } | null = null;
  let timer: number | undefined;
  let lastTick = 0;

  function draw() {
    const frame = frames.get(clips[index].shot);
    if (frame && progress < 1) frame.draw(ascii, time, pointer);
    ascii.classList.toggle('ready', Boolean(frame));
  }

  function move(value: number) {
    time = value;
    const selected = starts.findLastIndex(start => value >= start);
    if (selected !== index) {
      index = selected;
      const shot = clips[index].shot;
      images.forEach((image, i) => image.hidden = i !== shot);
      choices.forEach((button, i) => button.setAttribute('aria-pressed', String(i === shot)));
      strips.forEach((strip, i) => strip.parentElement?.classList.toggle('selected', i === index));
    }
    seek.value = String(value);
    clock.textContent = '00:' + String(Math.floor(time)).padStart(2, '0') + ':' +
      String(Math.floor((time % 1) * 30)).padStart(2, '0');
    head.style.left = (100 * time / duration) + '%';
    sound.setAttribute('gradientTransform', `translate(${1320 * time / duration} 0)`);
    draw();
  }

  function playback() {
    window.clearInterval(timer);
    toggle.setAttribute('aria-label', playing ? 'Pausar vista previa' : 'Reproducir vista previa');
    stage.classList.toggle('playing', playing);
    if (!visible || !playing || document.hidden) return;
    lastTick = performance.now();
    timer = window.setInterval(() => {
      const now = performance.now();
      move((time + (now - lastTick) / 1000) % duration);
      lastTick = now;
    }, 1000 / 15);
  }

  function jumpTo(value: number) {
    playing = false;
    playback();
    move(value);
  }

  document.querySelector('.inspector')!.addEventListener('focusin', () => {
    if (playing) jumpTo(time);
  });
  toggle.onclick = () => { playing = !playing; playback(); };
  seek.oninput = () => jumpTo(seek.valueAsNumber);
  document.getElementById('prev')!.onclick = () => jumpTo(starts[(index + clips.length - 1) % clips.length]);
  document.getElementById('next')!.onclick = () => jumpTo(starts[(index + 1) % clips.length]);
  choices.forEach((button, i) => {
    button.onclick = () => jumpTo(starts[clips.findIndex(clip => clip.shot === i)]);
  });
  ascii.onpointermove = event => {
    if (reduced.matches || !playing) return;
    pointer = { x: event.offsetX / ascii.clientWidth, y: event.offsetY / ascii.clientHeight };
  };
  ascii.onpointerleave = () => { pointer = null; };

  function paintStrips() {
    strips.forEach((strip, i) => frames.get(clips[i].shot)?.strip(strip));
  }
  images.forEach((image, i) => {
    image.decode().then(() => {
      frames.set(i, makeFrame(image));
      paintStrips();
      draw();
    }).catch(() => { /* The original still remains visible without canvas. */ });
  });

  function setReveal(next: number, showDemo: boolean) {
    if (progress !== next) {
      progress = next;
      stage.style.setProperty('--reveal', String(progress));
      if (progress < 1 && (!playing || !ascii.classList.contains('ready'))) draw();
    }
    stage.classList.toggle('editing', showDemo);
    pitch.toggleAttribute('inert', !compact.matches && showDemo);
    panels.forEach(panel => panel.toggleAttribute('inert', !compact.matches && !showDemo));
  }

  function revealDesktop() {
    const distance = Math.max(1, story.offsetHeight - stage.offsetHeight);
    const fraction = Math.min(1, Math.max(0, -story.getBoundingClientRect().top / distance));
    const showDemo = fraction > .4;
    const next = reduced.matches ? Number(showDemo) : Math.min(1, fraction * 1.25);
    setReveal(next, showDemo);
  }

  const headingObserver = new IntersectionObserver(([entry]) => {
    if (!compact.matches) return;
    const pastTitle = entry.boundingClientRect.bottom <= 0;
    setReveal(Number(pastTitle), pastTitle);
  });

  function layout() {
    if (compact.matches) {
      window.removeEventListener('scroll', revealDesktop);
      monitor.before(editor);
      const pastTitle = heading.getBoundingClientRect().bottom <= 0;
      setReveal(Number(pastTitle), pastTitle);
      headingObserver.observe(heading);
    } else {
      headingObserver.disconnect();
      story.prepend(editor);
      window.addEventListener('scroll', revealDesktop, { passive: true });
      revealDesktop();
    }
  }

  const setMenu = (open: boolean) => {
    menu.setAttribute('aria-expanded', String(open));
    stage.classList.toggle('open', open);
  };
  menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click', e => {
    if (e.target instanceof Node && !menu.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && stage.classList.contains('open')) { setMenu(false); menu.focus(); }
  });

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    playback();
  }).observe(stage);
  document.addEventListener('visibilitychange', playback);
  reduced.addEventListener('change', () => {
    playing = !reduced.matches;
    playback();
    if (!compact.matches) revealDesktop();
  });
  compact.addEventListener('change', layout);
  new ResizeObserver(paintStrips).observe(stage.querySelector('.sequence')!);
  window.addEventListener('resize', () => {
    if (!compact.matches) revealDesktop();
  });
  stage.classList.add('interactive');
  move(time);
  layout();
  playback();
}
