import { useEffect, useState } from 'react';
import { detectSystem, fileUrl, installer, latestRelease, platforms, releaseHistory, snapshot, type Release } from '../lib/releases';
import { repository } from '../lib/project';

const dateFormat = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium', timeZone: 'UTC' });

function releaseDate({ published_at }: Release) {
  if (typeof published_at !== 'string') return;
  const timestamp = Date.parse(published_at);
  if (Number.isFinite(timestamp)) return dateFormat.format(timestamp);
}

function versionLabel(release: Release) {
  const date = releaseDate(release);
  return date ? release.tag_name + ' · ' + date : release.tag_name;
}

export default function Downloads() {
  const [system, setSystem] = useState<string>();
  const [latest, setLatest] = useState(snapshot);
  const [versions, setVersions] = useState<Release[]>([]);
  const [selection, select] = useState('');
  const [historyState, setHistoryState] = useState<'idle' | 'loading' | 'ready' | 'failed'>('idle');
  const release = versions.find(item => item.tag_name === selection) ?? latest;
  const latestDate = releaseDate(latest);
  const previous = versions.filter(item => item.tag_name !== latest.tag_name);
  const [online, setOnline] = useState(false);
  const hash = release.assets.find(asset => asset.name === 'SHA256SUMS.txt');

  useEffect(() => {
    setSystem(detectSystem());
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    latestRelease(controller.signal).then(data => {
      setLatest(data);
      setOnline(true);
    }).catch(() => setOnline(false)).finally(() => clearTimeout(timeout));
    return () => { clearTimeout(timeout); controller.abort(); };
  }, []);

  async function loadHistory() {
    setHistoryState('loading');
    try {
      setVersions(await releaseHistory(AbortSignal.timeout(6500)));
      setHistoryState('ready');
    } catch {
      setHistoryState('failed');
    }
  }

  return (
    <div className="downloads">
      <div className="release-meta">
        <div className="version-picker" aria-live="polite">
          {previous.length ? (
            <select aria-label="Versión para descargar" value={selection} onChange={event => select(event.target.value)}>
              <option value="">{versionLabel(latest)}{online ? ' · Última' : ''}</option>
              {previous.map(item => (
                <option key={item.tag_name} value={item.tag_name}>{versionLabel(item)}</option>
              ))}
            </select>
          ) : (
            <>
              <span>
                <b>{latest.tag_name}</b>
                {latestDate && <> · <time dateTime={latest.published_at ?? undefined} title="Fecha de publicación">{latestDate}</time></>}
              </span>
              {historyState === 'idle' && <button onClick={loadHistory}>Cambiar versión ↓</button>}
              {historyState === 'loading' && <span>Buscando versiones…</span>}
              {(historyState === 'failed' || historyState === 'ready') &&
                <a href={repository + '/releases'}>Ver historial ↗</a>}
            </>
          )}
        </div>
        <a href={repository + '/releases/tag/' + release.tag_name}>Novedades ↗</a>
      </div>
      {platforms.map(({ id, name, arch, formats }) => {
        const packages = formats.flatMap(format => {
          const asset = installer(release, format);
          return asset ? [{ format, asset }] : [];
        });
        return (
          <div className="platform" key={id} data-detected={id === system}>
            <div>
              <h3>{name} {id === system && <small>[ Tu sistema ]</small>}</h3>
              <span>{arch}</span>
            </div>
            <div className="packages">
              {packages.map(({format, asset}) =>
                <a key={format} href={fileUrl(release, asset)} aria-label={`Descargar SiwoCut para ${name}, ${format}, ${arch}`}>
                  .{format} <span>{Math.round(asset.size / 1e6)} MB</span>
                  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <path d="M8 1v10m-4-4 4 4 4-4M2 11v3h12v-3"/>
                  </svg>
                </a>)}
              {!packages.length && <span>Sin instalador en esta versión</span>}
            </div>
          </div>
        );
      })}
      <div className="release-meta">
        <a href={repository + '/releases'}>Todas las versiones ↗</a>
        {hash && <a href={fileUrl(release, hash)}>SHA256SUMS.txt ↓</a>}
      </div>
    </div>
  );
}
