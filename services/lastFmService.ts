
import { Album } from '../types.ts';

const LAST_FM_API_KEY = 'b25b959554ed76058ac220b7b2e0a026'; // Using a shared/public key for demo purposes

export const searchLastFm = async (keyword: string): Promise<Album[]> => {
    if (!keyword.trim()) return [];

    try {
        const response = await fetch(
            `https://ws.audioscrobbler.com/2.0/?method=album.search&album=${encodeURIComponent(keyword)}&api_key=${LAST_FM_API_KEY}&format=json&limit=30`
        );
        const data = await response.json();

        if (!data.results?.albummatches?.album) return [];

        return data.results.albummatches.album
            .filter((item: any) => item.image && item.image[2]['#text']) // Filter out albums without covers
            .map((item: any) => ({
                id: `lfm-${item.mbid || item.url}`, // Use MBID or URL as unique ID
                title: item.name,
                artist: item.artist,
                coverUrl: item.image[3]['#text'] || item.image[2]['#text'], // Try to get largest image
            }));
    } catch (error) {
        console.error('Error fetching from Last.fm:', error);
        return [];
    }
};
