'use client';

import Giscus from '@giscus/react';
import { useSiteTheme } from '@/components/SiteThemeToggle';

interface GiscusWidgetProps {
  term: string;
}

export default function GiscusWidget({ term }: GiscusWidgetProps) {
  const theme = useSiteTheme();
  return (
    <Giscus
      repo={process.env.NEXT_PUBLIC_GISCUS_REPO as `${string}/${string}`}
      repoId={process.env.NEXT_PUBLIC_GISCUS_REPO_ID!}
      category={process.env.NEXT_PUBLIC_GISCUS_CATEGORY}
      categoryId={process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID!}
      mapping="specific"
      term={term}
      reactionsEnabled="1"
      emitMetadata="0"
      inputPosition="top"
      theme={theme === 'light' ? 'light' : 'dark_dimmed'}
      lang="zh-CN"
    />
  );
}
