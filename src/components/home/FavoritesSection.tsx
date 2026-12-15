import React, { useState } from 'react';
import Image from 'next/image';
import type { CategoryGroup, FavoriteGroup } from '@/lib/favorites';

function Sleeve({ group }: { group: FavoriteGroup }) {
  const [index, setIndex] = useState(0);
  const { images, prefix } = group;
  const artwork = (
    <Image key={images[index]} src={images[index]} alt={prefix} width={300} height={300}
      loading="lazy" className="sleeve-art" />
  );

  if (images.length === 1) return <div className="sleeve">{artwork}</div>;
  return (
    <button type="button" className="sleeve" onClick={() => setIndex((index + 1) % images.length)}
      aria-label={`${prefix}，第 ${index + 1} 张，共 ${images.length} 张，点击切换`}>
      {artwork}<span>{index + 1} / {images.length} →</span>
    </button>
  );
}

export function FavoritesSection({ favorites }: { favorites: CategoryGroup[] }) {
  return (
    <section id="favorites" className="tide-favorites">
      <div className="record-heading">
        <h2>FAVORITES<span>.</span></h2>
      </div>
      {favorites.map(({ category, groups }) => (
        <div key={category}>
          <h3>{category.toUpperCase()}</h3>
          <div className="tide-gallery">
            {groups.map(group => <Sleeve key={group.prefix} group={group} />)}
          </div>
        </div>
      ))}
    </section>
  );
}
