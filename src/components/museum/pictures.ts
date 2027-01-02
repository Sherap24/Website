import { rooms } from '@/content/gallery';

/**
 * Where the museum's pictures come from, and how hard it tries to get them. Each has a ready-made copy in
 * public/museum/wall (scripts/museum/pictures.ts), so nothing waits for the site to resize it. Phones lose a request
 * now and then, so every one is asked for again, and after that from somewhere else.
 */
const GAMES = ['/projects/basketball-all-net-ai/court.jpg', '/projects/notadegen/pitch.jpg', '/projects/jutsunami/alone.png'];
export const PICTURES = [...new Set([...rooms.flatMap((r) => r.exhibits.flatMap((x) => (x.kind === 'picture' ? [x.src] : []))), ...GAMES])];
export const wallFile = (src: string) => `/museum/wall/${src.slice(1).replace(/\.\w+$/, '').replaceAll('/', '-')}.webp`;

/** The sheet of thumbnails: how many across, and how big each is */
export const COLUMNS = 6;
export const CELL = 96;

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** When a phone is offline or the tab is hidden there is no point in asking */
const awake = () =>
  new Promise<void>((done) => {
    const look = () => {
      if (document.hidden || navigator.onLine === false) return;
      for (const e of ['online', 'visibilitychange'] as const) (e === 'online' ? window : document).removeEventListener(e, look);
      done();
    };
    window.addEventListener('online', look);
    document.addEventListener('visibilitychange', look);
    look();
  });

/** Asks up to six times, over about half a minute, and only while someone is there */
export async function persist<T>(ask: (attempt: number) => Promise<T>, tries = 6): Promise<T> {
  for (let n = 0; ; n++) {
    try {
      return await ask(n);
    } catch (e) {
      if (n + 1 >= tries) throw e;
      await pause(Math.min(8000, 400 * 2.2 ** n));
      await awake();
    }
  }
}

const sources = (src: string) => [wallFile(src), wallFile(src), src];
export const sourceFor = (src: string, attempt: number) => sources(src)[Math.min(attempt, 2)];

const image = (src: string) =>
  new Promise<HTMLImageElement>((done, fail) => {
    const i = new Image();
    const late = setTimeout(() => (fail(new Error(`${src} took too long`)), (i.src = '')), 15_000);
    i.onload = () => (clearTimeout(late), done(i));
    i.onerror = () => (clearTimeout(late), fail(new Error(`${src} failed`)));
    i.src = src;
  });
export const thumbs = () => persist(() => image('/museum/wall/thumbs.webp'), 2);

const held = new Map<string, Promise<HTMLImageElement>>();
/** A picture to draw with. Asked for once, however many want it, and again after it failed. */
export function picture(src: string): Promise<HTMLImageElement> {
  const one = held.get(src);
  if (one) return one;
  const made = persist((n) => image(sourceFor(src, n)));
  held.set(src, made);
  made.catch(() => held.delete(src));
  return made;
}
