
import { Album } from '../types.ts';

export const searchAlbums = async (keyword: string, region: string = 'US'): Promise<Album[]> => {
  if (!keyword.trim()) return [];

  const fetchFromItunes = async (entity: string) => {
    const response = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(keyword)}&entity=${entity}&country=${region}&limit=30`
    );
    return response.json();
  };

  try {
    // First try searching for albums
    let data = await fetchFromItunes('album');

    // If no albums found, try searching for songs (some releases are single-only)
    if (!data.results || data.results.length === 0) {
      data = await fetchFromItunes('song');
    }

    return (data.results || []).map((item: any) => ({
      id: String(item.collectionId || item.trackId),
      title: item.collectionName || item.trackName,
      artist: item.artistName,
      coverUrl: (item.artworkUrl100 || '').replace('100x100bb', '600x600bb'),
    })).filter((item: Album) => item.id && item.coverUrl); // Ensure valid items
  } catch (error) {
    console.error('Error fetching from iTunes API:', error);
    return [];
  }
};
