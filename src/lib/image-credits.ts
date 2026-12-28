import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

// Data for /beeldbronnen/ (#205): reads every `public/images/<folder>/sources.json`
// at build time and lists, per chapter, the images that chapter really uses.
//
// "Uses" is read from the source files, not from the frontmatter: header images,
// component backgrounds and deck-only images count too, and an image nobody
// refers to is left out.

interface ManifestEntry {
  description?: string;
  source?: string;
  license?: string;
  license_url?: string;
  author?: string;
  page_url?: string;
  // `note` (internal remarks) is deliberately not in here: it is never shown.
}

export interface CreditLink {
  label: string;
  url: string | null;
}

export interface ImageCredit {
  description: string;
  author: string | null;
  license: CreditLink;
  source: CreditLink;
  /** Number of images this line stands for; more than 1 for a merged series. */
  count: number;
}

const root = process.cwd();
const imagesDir = resolve(root, 'public', 'images');

// Image folders that do not carry the id of their chapter.
const FOLDER_THEME: Record<string, string> = {
  architectuur: 'architectuur-en-bouwprincipes',
  perspectief: 'perspectief-en-ruimte',
};

// ---- Which images are used where ----

const SOURCE_FILE = /\.(mdx?|astro|tsx?|css|vue)$/;
const SKIP_DIRS = new Set(['node_modules', 'dist', '.slidev']);
const IMAGE_REF = /images\/([\w-]+)\/([^\s"'`()<>]+?\.(?:jpe?g|png|webp|gif|svg|avif))/gi;
// `${…}` in a template literal and `{n}` in a deck pattern: part of a file name
// that is only known at runtime (the Muybridge frames).
const PLACEHOLDER = /\$\{[^}]*\}|\{n\}/g;

function* sourceFilesUnder(dir: string): Generator<string> {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) yield* sourceFilesUnder(path);
    } else if (SOURCE_FILE.test(entry.name)) {
      yield path;
    }
  }
}

function matcherFor(name: string): (key: string) => boolean {
  if (!name.includes('*')) return key => key === name;
  const pattern = name
    .split('*')
    .map(part => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
    .join('[^/]*');
  const regex = new RegExp(`^${pattern}$`);
  return key => regex.test(key);
}

/** The chapter a source file belongs to, or null for shared files. */
function themeOfFile(path: string): string | null {
  const relative = path.slice(root.length + 1).split('\\').join('/');
  const match =
    /^src\/content\/themes\/([^/]+)\.mdx$/.exec(relative) ??
    /^src\/components\/themes\/([^/]+)\//.exec(relative) ??
    /^src\/styles\/themes\/([^/]+)\.css$/.exec(relative) ??
    /^slides\/([^/]+)\//.exec(relative);
  return match && match[1] !== 'theme' ? match[1] : null;
}

// ---- What to show ----

function hostOf(url: string): string {
  return new URL(url).hostname.replace(/^www\./, '');
}

/** One spelling per kind of licence; whatever the manifest adds to it stays. */
function licenseLabel(raw = ''): string {
  if (raw === '' || /^onbekend/i.test(raw)) return 'onbekend';
  return raw
    .replace(/ — (gebruikt onder )?citaatrecht.*$/i, '')
    .replace(/^In Copyright/i, 'Auteursrechtelijk beschermd')
    .replace(/^Public domain/i, 'Publiek domein');
}

function sourceLink(source = '', pageUrl = ''): CreditLink {
  const url = pageUrl || null;
  const host = url ? hostOf(url) : null;
  if (source === 'screenshot (eigenaar)') {
    return { label: ['eigen schermafdruk', host].filter(Boolean).join(', '), url };
  }
  if (/^onbekend/i.test(source)) {
    return { label: source.replace(/^onbekend — /i, 'onbekend, '), url };
  }
  // "directe URL" says how the file was downloaded, not where it comes from.
  const named = source !== '' && source !== 'directe URL';
  return { label: named ? source.replace(/^www\./, '') : host ?? 'onbekend', url };
}

function creditOf(key: string, entry: ManifestEntry): ImageCredit {
  const author = entry.author?.trim();
  return {
    description: entry.description?.trim() || key,
    // "onbekend": the licence asks for a name, but the source gives none.
    author: author === 'onbekend' ? 'niet vermeld door de bron' : author || null,
    license: { label: licenseLabel(entry.license?.trim()), url: entry.license_url || null },
    source: sourceLink(entry.source?.trim(), entry.page_url?.trim()),
    count: 1,
  };
}

/**
 * Merges a series: same maker, licence and source, and a description that is
 * equal except for its numbers. "opname 1 van 12", "opname 2 van 12", … becomes
 * "opname 1 tot 12 van 12".
 */
function mergeSeries(credits: ImageCredit[]): ImageCredit[] {
  const series = new Map<string, ImageCredit[]>();
  for (const credit of credits) {
    const { description, author, license, source } = credit;
    const key = JSON.stringify([description.replace(/\d+/g, '#'), author, license, source]);
    series.set(key, [...(series.get(key) ?? []), credit]);
  }
  return [...series.values()].map(members => {
    const numbers = members.map(m => m.description.match(/\d+/g) ?? []);
    let index = 0;
    const description = members[0].description.replace(/\d+/g, first => {
      const values = numbers.map(row => Number(row[index]));
      index++;
      const low = Math.min(...values);
      const high = Math.max(...values);
      return low === high ? first : `${low} tot ${high}`;
    });
    return { ...members[0], description, count: members.length };
  });
}

/** Credits per chapter id, for every chapter that uses at least one image. */
export function imageCreditsByTheme(themeIds: string[]): Map<string, ImageCredit[]> {
  const manifests = new Map<string, Record<string, ManifestEntry>>();
  for (const folder of readdirSync(imagesDir)) {
    const file = join(imagesDir, folder, 'sources.json');
    if (existsSync(file)) manifests.set(folder, JSON.parse(readFileSync(file, 'utf8')).images);
  }

  const usedBy = new Map<string, Set<string>>(themeIds.map(id => [id, new Set<string>()]));
  const shared = new Set<string>();

  for (const dir of ['src', 'slides']) {
    for (const path of sourceFilesUnder(join(root, dir))) {
      const text = readFileSync(path, 'utf8').replace(PLACEHOLDER, '*');
      const used = usedBy.get(themeOfFile(path) ?? '') ?? shared;
      for (const [, folder, name] of text.matchAll(IMAGE_REF)) {
        const entries = manifests.get(folder);
        if (!entries) continue;
        const keys = Object.keys(entries).filter(matcherFor(name));
        // An image without an entry is still listed, as "onbekend".
        if (keys.length === 0 && existsSync(join(imagesDir, folder, name))) keys.push(name);
        for (const key of keys) used.add(`${folder}/${key}`);
      }
    }
  }

  // A shared file (a deck theme, a layout) names no chapter: the image goes to
  // the chapter of its folder, unless a chapter already lists it.
  const listed = new Set([...usedBy.values()].flatMap(paths => [...paths]));
  for (const path of shared) {
    if (listed.has(path)) continue;
    const folder = path.slice(0, path.indexOf('/'));
    const owner = usedBy.get(FOLDER_THEME[folder] ?? folder);
    if (!owner) throw new Error(`public/images/${folder}/: no chapter for this folder, add it to FOLDER_THEME`);
    owner.add(path);
  }

  const credits = new Map<string, ImageCredit[]>();
  for (const [themeId, paths] of usedBy) {
    if (paths.size === 0) continue;
    const sorted = [...paths].sort((a, b) => a.localeCompare(b, 'nl', { numeric: true }));
    credits.set(themeId, mergeSeries(sorted.map(path => {
      const slash = path.indexOf('/');
      const key = path.slice(slash + 1);
      return creditOf(key, manifests.get(path.slice(0, slash))?.[key] ?? {});
    })));
  }
  return credits;
}
