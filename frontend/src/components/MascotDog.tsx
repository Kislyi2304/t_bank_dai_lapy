import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';

interface MascotDogProps {
  variant?: 'hero' | 'intro';
  excitedTrigger?: number;
  className?: string;
}

interface BurstHeart {
  id: number;
  x: number;
  delay: number;
  size: number;
}

export function MascotDog({
  variant = 'hero',
  excitedTrigger = 0,
  className = '',
}: MascotDogProps) {
  const isHero = variant === 'hero';
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [jumping, setJumping] = useState(false);
  const [hearts, setHearts] = useState<BurstHeart[]>([]);

  useEffect(() => {
    if (!isHero) return;
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      setTilt({
        rx: Number((-ny * 6.5).toFixed(2)),
        ry: Number((nx * 9.5).toFixed(2)),
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [isHero]);

  useEffect(() => {
    if (!isHero || excitedTrigger === 0) return;
    setJumping(true);
    const batchId = Date.now();
    const spawned: BurstHeart[] = [
      { id: batchId + 1, x: -58, delay: 0, size: 18 },
      { id: batchId + 2, x: -16, delay: 70, size: 22 },
      { id: batchId + 3, x: 34, delay: 40, size: 16 },
      { id: batchId + 4, x: 68, delay: 110, size: 20 },
    ];
    setHearts((prev) => [...prev.slice(-8), ...spawned]);

    const t1 = window.setTimeout(() => setJumping(false), 620);
    const t2 = window.setTimeout(() => {
      setHearts((prev) => prev.filter((h) => !spawned.some((s) => s.id === h.id)));
    }, 1150);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [excitedTrigger, isHero]);

  return (
    <div
      className={`mascot-rig mascot-rig--${variant} ${jumping ? 'mascot-rig--jump' : ''} ${className}`.trim()}
      style={
        isHero
          ? {
              transform: `perspective(950px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }
          : undefined
      }
    >
      <div className="mascot-rig__inner">
        <img
          src="/brand/mascot-3d-tail.png"
          alt=""
          aria-hidden="true"
          className="mascot-rig__layer mascot-rig__tail"
          draggable={false}
        />
        <img
          src="/brand/mascot-3d-paw.png"
          alt=""
          aria-hidden="true"
          className="mascot-rig__layer mascot-rig__paw"
          draggable={false}
        />
        <img
          src="/brand/mascot-3d-body.png"
          alt="Маскот Дай Лапу — 3D пёсик в жёлтой кепке машет лапкой"
          className="mascot-rig__layer mascot-rig__body"
          draggable={false}
        />
      </div>

      {isHero && hearts.length > 0 && (
        <div className="mascot-hearts" aria-hidden="true">
          {hearts.map((h) => (
            <span
              key={h.id}
              className="mascot-heart"
              style={{
                left: `calc(50% + ${h.x}px)`,
                animationDelay: `${h.delay}ms`,
              }}
            >
              <Heart size={h.size} fill="currentColor" />
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
