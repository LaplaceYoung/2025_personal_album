
export type Language = 'zh' | 'en';

export interface Album {
  id: string;
  title: string;
  artist: string;
  coverUrl: string;
}

export interface Category {
  id: string;
  label: {
    zh: string;
    en: string;
  };
}

export interface ChartData {
  [categoryId: string]: Album[];
}
