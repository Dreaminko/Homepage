import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import photoData from '../generated/photos.json';

type Photo = { id: string; src: string; lines: string[] };
const photos: Photo[] = photoData;

const desktopQuery = () => window.matchMedia('(min-width: 769px)');
const subscribe = (callback: () => void) => {
  const query = desktopQuery();
  query.addEventListener('change', callback);
  return () => query.removeEventListener('change', callback);
};
export function Photography() {
  const [index, setIndex] = useState(() => Math.floor(Math.random() * photos.length));
  const [displayed, setDisplayed] = useState<Photo | null>(null);
  const [busy, setBusy] = useState(true);
  const photo = photos[index];
  const visible = useSyncExternalStore(subscribe, () => desktopQuery().matches, () => false);
  function showPhoto(step: number) {
    if (busy) return;
    setBusy(true);
    setIndex(current => (current + step + photos.length) % photos.length);
  }
  function displayPhoto() {
    setDisplayed(photo);
    setBusy(false);
  }
  return visible && photo ? <aside className="left" aria-label="摄影背景">
    {displayed && <img className="background-photo ready" src={displayed.src} alt="" aria-hidden="true" />}
    <DesktopPhotography key={photo.id} photo={photo} animate={Boolean(displayed && displayed.id !== photo.id)} onDisplay={displayPhoto} onError={() => setBusy(false)} />
    {displayed && <div className="exif"><p>{displayed.lines.length ? displayed.lines.map((line, i) => <span key={i}>{line}<br /></span>) : '暂无拍摄信息'}</p></div>}
    {photos.length > 1 && <>
      <button className="photo-nav photo-prev" type="button" disabled={busy} onClick={() => showPhoto(-1)} aria-label="上一张" title="上一张">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
      </button>
      <button className="photo-nav photo-next" type="button" disabled={busy} onClick={() => showPhoto(1)} aria-label="下一张" title="下一张">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
      </button>
    </>}
  </aside> : null;
}
function DesktopPhotography({ photo, animate, onDisplay, onError }: { photo: Photo; animate: boolean; onDisplay: () => void; onError: () => void }) {
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const imageRef = useRef<HTMLImageElement>(null);
  const imageClass = state === 'ready' ? `ready${animate ? ' dissolve' : ''}` : '';
  useEffect(() => {
    const image = imageRef.current!;
    image.addEventListener('animationcancel', onDisplay);
    return () => image.removeEventListener('animationcancel', onDisplay);
  }, [onDisplay]);
  function loaded() {
    setState('ready');
    if (!animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) onDisplay();
  }
  return <>
    {state === 'loading' && <div className="pace" role="status" aria-label="正在加载照片"><div className="pace-progress" style={{ right: '20%' }} /></div>}
    <img ref={imageRef} className={`background-photo ${imageClass}`} src={photo.src} alt="ゆめ的摄影作品" fetchPriority="high" onLoad={loaded} onAnimationEnd={onDisplay} onError={() => { setState('error'); onError(); }} />
    {state === 'error' && <p className="photo-error">照片暂时无法加载</p>}
  </>;
}
