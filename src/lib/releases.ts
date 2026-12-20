import { repository } from './project';

export const platforms = [
  { id: 'windows', name: 'Windows', arch: 'x64', formats: ['exe', 'msi'] },
  { id: 'macos', name: 'macOS', arch: 'Apple Silicon', formats: ['dmg'] },
  { id: 'linux', name: 'Linux', arch: 'x64', formats: ['AppImage', 'deb', 'rpm'] },
  { id: 'android', name: 'Android', arch: 'ARM64', formats: ['apk'] },
] as const;

export interface Asset { name: string; size: number }
export interface Release { tag_name: string; published_at: string | null; assets: Asset[] }

export const snapshot: Release = {
  tag_name: 'v0.20.4',
  published_at: '2026-12-18T22:44:43Z',
  assets: [
    { name: 'SiwoCut_0.20.4_x64-setup.exe', size: 106012111 },
    { name: 'SiwoCut_0.20.4_x64_en-US.msi', size: 136060928 },
    { name: 'SiwoCut_0.20.4_aarch64.dmg', size: 139592810 },
    { name: 'SiwoCut_0.20.4_amd64.AppImage', size: 265771512 },
    { name: 'SiwoCut_0.20.4_amd64.deb', size: 203598614 },
    { name: 'SiwoCut-0.20.4-1.x86_64.rpm', size: 203600523 },
    { name: 'siwocut-android-arm64-release-signed.apk', size: 32739748 },
    { name: 'SHA256SUMS.txt', size: 671 },
  ],
};

export function fileUrl(release: Release, asset: Asset) {
  return `${repository}/releases/download/${encodeURIComponent(release.tag_name)}/${encodeURIComponent(asset.name)}`;
}

export function installer(release: Release, format: string) {
  return release.assets.find(({name}) => {
    if (format === 'apk') return name === 'siwocut-android-arm64-release-signed.apk';
    const arch = format === 'dmg' ? /_(aarch64|arm64)\./i : /[._-](x64|amd64|x86_64)[._-]/i;
    return /^siwocut[-_]/i.test(name) && arch.test(name) && name.endsWith('.' + format);
  });
}


const endpoint = 'https://api.github.com/repos/Kokeeu/SiwoCut/releases';

function supportsDownloads(release: Release) {
  return /^v[0-9][\w.-]*$/.test(release.tag_name) &&
    Array.isArray(release.assets) &&
    release.assets.every(asset => typeof asset.name === 'string' && Number.isFinite(asset.size)) &&
    platforms.some(platform => platform.formats.some(format => installer(release, format)));
}

export async function latestRelease(signal: AbortSignal): Promise<Release> {
  const response = await fetch(endpoint + '/latest', { signal });
  if (!response.ok) throw new Error('No se pudo consultar GitHub');
  const release: Release = await response.json();
  if (!supportsDownloads(release)) throw new Error('No hay instaladores compatibles');
  return release;
}

export async function releaseHistory(signal: AbortSignal): Promise<Release[]> {
  const response = await fetch(endpoint + '?per_page=30', { signal });
  if (!response.ok) throw new Error('No se pudo consultar el historial');
  const releases: Array<Release & { draft: boolean; prerelease: boolean }> = await response.json();
  return releases.filter(item => !item.draft && !item.prerelease && supportsDownloads(item));
}

export function detectSystem() {
  const agent = navigator.userAgent;
  if (/Android/.test(agent)) return 'android';
  if (/iPhone|iPad|iPod|CrOS/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1)) return;
  if (/Windows/.test(agent)) return 'windows';
  if (/Macintosh/.test(agent)) return 'macos';
  if (/Linux/.test(agent)) return 'linux';
}
