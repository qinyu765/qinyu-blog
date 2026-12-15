import assert from 'node:assert/strict';
import test from 'node:test';
import { HERO_SCENES, HERO_SCENE_KEY, pickHeroScene, rememberHeroScene, resolveHeroScene } from '../src/lib/hero-scenes';

test('首访在五种场景间均等选择', () => {
  const buckets = Object.fromEntries(HERO_SCENES.map(scene => [scene.id, 0]));
  for (let slot = 0; slot < 100; slot++) buckets[pickHeroScene(null, () => (slot + .5) / 100)]++;
  assert.deepEqual(Object.values(buckets), [20, 20, 20, 20, 20]);
});

test('同一会话恢复已选场景，不重抽或自动重播', () => {
  const storage = new Map<string, string>();
  const fake = { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => { storage.set(key, value); } };
  assert.deepEqual(resolveHeroScene(fake, undefined, () => .99), { id: 'train', first: true });
  rememberHeroScene('shard', fake);
  assert.equal(storage.get(HERO_SCENE_KEY), 'shard');
  assert.deepEqual(resolveHeroScene(fake, undefined, () => { throw Error('should not reroll'); }), { id: 'shard', first: false });
  storage.set(HERO_SCENE_KEY, 'missing');
  assert.deepEqual(resolveHeroScene(fake, undefined, () => 0), { id: 'drift', first: true });
});

test('存储不可用时，同一文档仍保留选择', () => {
  const blocked = { getItem: () => { throw Error('blocked'); }, setItem: () => { throw Error('blocked'); } };
  assert.deepEqual(resolveHeroScene(blocked, 'hall', () => { throw Error('should not reroll'); }), { id: 'hall', first: false });
});
