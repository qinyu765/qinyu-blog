import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: '首页画面来源' };

export default function AboutMedia() {
  return (
    <article className="record-archive">
      <Link href="/" className="plain-back-link">返回首页</Link>
      <header className="record-cover record-cover--detail"><h1>首页画面来源</h1></header>
      <div className="article-surface p-5 leading-relaxed space-y-4">
        <p>这是非官方的个人博客。首页画面用于呼应《女神异闻录3 Reload》的视觉主题；角色及其相关素材的权利归各自权利人。</p>
        <p>水下漂浮、镜片折光、倒影入水、沉没大厅：使用此次提供的 P3R 画面。页面只做遮罩、取景、光影和动效，没有重画角色。</p>
        <p>海边列车：沿用闭眼、车窗与飞鸟的原构图，在 <a className="underline" href="https://www.bilibili.com/read/cv31350260/">公开图集</a> 找到 3840 × 2160 的同构图版本。该链接记录图像出处，不代表官方母档。<a className="underline" href="https://p3re.jp/en/">《女神异闻录3 Reload》官网</a></p>
      </div>
    </article>
  );
}
