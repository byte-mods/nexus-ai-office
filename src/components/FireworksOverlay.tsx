import { memo, type CSSProperties } from 'react';

type Burst = {
  top: string;
  left: string;
  size: number;
  color: string;
  color2: string;
  delay: number;
  rays: number;
};

const BURSTS: Burst[] = [
  { top: '17%', left: '69%', size: 176, color: '#ffcf5c', color2: '#ff6b6b', delay: 0, rays: 24 },
  { top: '31%', left: '86%', size: 148, color: '#6be4ff', color2: '#f9a8ff', delay: 1.7, rays: 20 },
  { top: '33%', left: '57%', size: 126, color: '#f9a8ff', color2: '#ffd166', delay: 3.1, rays: 18 },
  { top: '13%', left: '47%', size: 122, color: '#8dff9e', color2: '#6be4ff', delay: 4.2, rays: 18 },
];

/**
 * Lightweight CSS fireworks for Diwali and New Year. Drawn over the canvas (under the UI),
 * so bursts stay visible around the floating office instead of hiding behind the top bar.
 */
export const FireworksOverlay = memo(function FireworksOverlay({ still = false }: { still?: boolean }) {
  if (still) return null;
  return (
    <div className="stage__fireworks" aria-hidden="true">
      {BURSTS.map((b, bi) => (
        <div
          key={bi}
          className="fw-burst"
          style={
            {
              top: b.top,
              left: b.left,
              width: b.size,
              height: b.size,
              '--fw-delay': `${b.delay}s`,
              '--fw-color': b.color,
              '--fw-color2': b.color2,
            } as CSSProperties
          }
        >
          <span className="fw-bloom" />
          {Array.from({ length: b.rays }, (_, i) => {
            const inner = i % 2 === 1;
            return (
              <i
                key={i}
                style={
                  {
                    '--fw-angle': `${(i / b.rays) * 360 + (inner ? 7.5 : 0)}deg`,
                    '--fw-dist': `${b.size * (inner ? 0.19 + (i % 3) * 0.035 : 0.37 + (i % 5) * 0.032)}px`,
                    '--fw-len': `${b.size * (inner ? 0.09 : i % 4 === 0 ? 0.17 : 0.13)}px`,
                    '--fw-c': i % 3 === 0 ? b.color2 : b.color,
                  } as CSSProperties
                }
              />
            );
          })}
          <span className="fw-core" />
        </div>
      ))}
    </div>
  );
});
