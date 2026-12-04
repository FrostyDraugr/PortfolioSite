import { describe, it, expect } from 'vitest';
import { youtubeThumb, youtubeEmbed } from '../../src/lib/youtube';

describe('youtube', () => {
  it('builds the thumbnail URL', () => {
    expect(youtubeThumb('1lyBlmm2roU')).toBe('https://i.ytimg.com/vi/1lyBlmm2roU/hqdefault.jpg');
  });
  it('builds a privacy-enhanced autoplay embed URL', () => {
    expect(youtubeEmbed('1lyBlmm2roU')).toBe('https://www.youtube-nocookie.com/embed/1lyBlmm2roU?autoplay=1&rel=0');
  });
  it('rejects ids that are not YouTube ids', () => {
    expect(() => youtubeThumb('bad id/../')).toThrow();
  });
});
