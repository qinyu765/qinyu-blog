import React from 'react';
import Image from 'next/image';
import { Github } from 'lucide-react';
import { SKILLS } from '@/lib/skills';
import { GITHUB_URL } from '@/lib/site';

export function AboutSection() {
  return (
    <section id="about" className="tide-profile">
      <div className="record-heading">
        <h2>ABOUT<span>.</span></h2>
        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" aria-label="访问 HF 的 GitHub 主页">
          <Github size={18} aria-hidden="true" /> GitHub
        </a>
      </div>
      <div className="tide-identity">
        <Image src="/images/user_admin.webp" alt="HF 的头像" width={200} height={200} />
        <div className="profile-copy">
          <p>23到24年打过算法；对agent感兴趣，有参与相关开源项目贡献也有自己做agent项目，当初学长分享agent的底层实现我就觉得很有意思。</p>
          <p>偏好故事性强的游戏或注重游戏性的优秀单机，可能上年纪了没什么PVP之魂，游戏风格很喜欢Persona 3 Reload这种。音乐听的很杂且多，The weeknd、藤井风、鹤The Crane 的歌都不错。</p>
        </div>
      </div>
      <div className="tide-skills">
        {SKILLS.map(skill => (
          <details key={skill.name}>
            <summary>{skill.name}<i aria-hidden="true"><span style={{ width: skill.width }} /></i></summary>
            <p>{skill.desc}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
