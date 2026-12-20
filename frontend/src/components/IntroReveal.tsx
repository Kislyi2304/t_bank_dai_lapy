import { useEffect, useState } from 'react';

interface IntroRevealProps {
  photos: string[];
  onDone: () => void;
}

export function IntroReveal({ photos, onDone }: IntroRevealProps) {
  const [progress, setProgress] = useState(0);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [exiting, setExiting] = useState(false);

  const previewPhotos = photos.slice(0, 4);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      onDone();
      return;
    }

    const duration = 1050;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Smooth cubic ease-out for perceived speed
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      if (previewPhotos.length > 1) {
        const nextIdx = Math.min(
          previewPhotos.length - 1,
          Math.floor(t * previewPhotos.length)
        );
        setPhotoIdx(nextIdx);
      }

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    const exitTimer = window.setTimeout(() => setExiting(true), 1180);
    const doneTimer = window.setTimeout(() => onDone(), 1820);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onDone, previewPhotos.length]);

  const handleSkip = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(onDone, 480);
  };

  return (
    <div
      className={`editorial-intro ${exiting ? 'editorial-intro--exit' : ''}`}
      onClick={handleSkip}
      role="status"
      aria-label="Открытие платформы Дай Лапу"
    >
      <div className="editorial-intro__top">
        <div className="editorial-intro__mark">
          <img src="/brand/dai-lapu-logo.svg" alt="" width={28} height={28} />
          <span>Дай Лапу</span>
        </div>
        <span className="editorial-intro__hint">Нажмите, чтобы пропустить</span>
      </div>

      <div className="editorial-intro__center">
        <div className="editorial-intro__lockup">
          <span className="editorial-intro__mask">
            <span className="editorial-intro__word editorial-intro__word--left">Дай</span>
          </span>

          <div className="editorial-intro__frame" aria-hidden="true">
            {previewPhotos.map((src, i) => (
              <img
                key={src}
                src={src}
                alt=""
                className={`editorial-intro__photo ${i === photoIdx ? 'editorial-intro__photo--active' : ''}`}
              />
            ))}
          </div>

          <span className="editorial-intro__mask">
            <span className="editorial-intro__word editorial-intro__word--right">Лапу</span>
          </span>
        </div>

        <span className="editorial-intro__mask">
          <p className="editorial-intro__caption">
            Помощь приютам и поиск дома для животных Беларуси
          </p>
        </span>
      </div>

      <div className="editorial-intro__bottom">
        <span className="editorial-intro__meta">Беларусь · 2026</span>
        <span className="editorial-intro__counter tabular">
          {String(progress).padStart(2, '0')}
        </span>
      </div>

      <div className="editorial-intro__line-track" aria-hidden="true">
        <div
          className="editorial-intro__line-fill"
          style={{ transform: `scaleX(${progress / 100})` }}
        />
      </div>
    </div>
  );
}
