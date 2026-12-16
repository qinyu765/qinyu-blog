import type { HeroScene } from '@/lib/hero-scenes';

type SceneArtProps = { scene: HeroScene; onReady: () => void };

const bits = [
  [66, 22, 17, 9], [78, 28, 10, 11], [89, 57, 18, 8],
  [80, 79, 8, 7], [57, 82, 12, 10], [94, 70, 7, 11],
];

export function HeroSceneArt({ scene, onReady }: SceneArtProps) {
  return (
    <div className="hero-scene-art" aria-hidden="true" data-treatment={scene.id}>
      {scene.id === 'drift' && (
        <svg className="hero-scene-filters" width="0" height="0" focusable="false">
          <defs>
            <filter id="hero-drift-key" colorInterpolationFilters="sRGB" x="-6%" y="-6%" width="112%" height="112%">
              <feColorMatrix type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 3.1 -0.82 -2.28 1 0.09" />
              <feColorMatrix type="saturate" values="0.13" />
            </filter>
          </defs>
        </svg>
      )}
      {scene.id === 'shard' ? (
        <svg className="hero-scene-shard" viewBox="0 0 1920 1080" preserveAspectRatio="xMaxYMid slice" focusable="false">
          <defs>
            <linearGradient id="hero-shard-feather">
              {/* 遮去左侧 STATS 原菜单区；不重绘、保留右侧人物与镜片。 */}
              <stop offset="44%" stopColor="white" stopOpacity="0" />
              <stop offset="56%" stopColor="white" />
            </linearGradient>
            <mask id="hero-shard-mask"><rect width="1920" height="1080" fill="url(#hero-shard-feather)" /></mask>
          </defs>
          <image href={scene.src} width="1920" height="1080" mask="url(#hero-shard-mask)" onLoad={onReady} onError={onReady} />
        </svg>
      ) : (
        <picture key={scene.id}>
          {'mobileSrc' in scene && <source media="(max-width: 740px), (max-aspect-ratio: 4/5)" srcSet={scene.mobileSrc} />}
          <img src={scene.src} alt="" fetchPriority="high" decoding="async" onLoad={onReady} onError={onReady} />
        </picture>
      )}
      {scene.id === 'hall' && (
        <div className="hero-scene-bits">
          {bits.map(([left, top, width, speed], i) => (
            <i key={i} style={{ left: left + '%', top: top + '%', width, animationDuration: speed + 's', animationDelay: -i * 1.1 + 's' }} />
          ))}
        </div>
      )}
    </div>
  );
}
