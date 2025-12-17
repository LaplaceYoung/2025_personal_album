
import { Category } from './types';

export const CATEGORIES: Category[] = [
  // Row 1
  { id: 'fav', label: { zh: '最喜欢的', en: 'Favorites' } },
  { id: 'art', label: { zh: '最艺术的', en: 'Most Artistic' } },
  { id: 'mel', label: { zh: '最动听的', en: 'Best Melody' } },
  { id: 'wst', label: { zh: '最难听的', en: 'Worst / Unlistenable' } },
  { id: 'gor', label: { zh: '最华丽的', en: 'Most Gorgeous' } },
  // Row 2
  { id: 'ava', label: { zh: '最前卫的', en: 'Most Avant-garde' } },
  { id: 'und', label: { zh: '最被低估的', en: 'Underrated' } },
  { id: 'ovr', label: { zh: '最被高估的', en: 'Overrated' } },
  { id: 'abs', label: { zh: '最听不懂的', en: 'Most Abstract' } },
  { id: 'top', label: { zh: '听最多次的', en: 'Top Played' } },
  // Row 3
  { id: 'gui', label: { zh: '我喜欢但很多人觉得一般', en: 'Guilty Pleasure' } },
  { id: 'unp', label: { zh: '我觉得一般但很多人喜欢', en: 'Unpopular Opinion' } },
  { id: 'lyr', label: { zh: '歌词最好的', en: 'Best Lyrics' } },
  { id: 'sgl', label: { zh: '选几首挑着听', en: 'Best Singles' } },
  { id: 'hyp', label: { zh: '最该火的', en: 'Deserves More Hype' } },
  // Row 4
  { id: 'cur', label: { zh: '最近常听的', en: 'Currently Listening' } },
  { id: 'vib', label: { zh: '最有气质的', en: 'Best Vibe' } },
  { id: 'sur', label: { zh: '最惊喜的', en: 'Biggest Surprise' } },
  { id: 'let', label: { zh: '最失望的', en: 'Biggest Letdown' } },
  { id: 'rec', label: { zh: '最想安利的', en: 'Most Recommended' } },
];
