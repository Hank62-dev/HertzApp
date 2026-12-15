import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { audius } from '@/shared/api/audius'
import { aboutUrl, searchUrl, youtube } from '@/shared/api/youtube'
import { tracksSchema, type Genre } from '../model/track'
import { aboutSchema, trackOfVideo, videosSchema } from '../model/video'

export const trendingQuery = (genre: Genre | null) => queryOptions({
  queryKey: ['tracks', 'trending', genre],
  queryFn: ({ signal }) => audius('/tracks/trending', tracksSchema, { limit: '30', time: 'week', ...(genre && { genre }) }, signal),
  placeholderData: keepPreviousData,
})
export const undergroundQuery = queryOptions({
  queryKey: ['tracks', 'underground'],
  queryFn: ({ signal }) => audius('/tracks/trending/underground', tracksSchema, { limit: '12' }, signal),
})
export const trackSearchQuery = (term: string) => queryOptions({
  queryKey: ['tracks', 'search', term],
  queryFn: ({ signal }) => audius('/tracks/search', tracksSchema, { query: term, limit: '20' }, signal),
  enabled: term !== '',
})
export const videoSearchQuery = (term: string) => queryOptions({
  queryKey: ['videos', 'search', term.toLowerCase()],
  queryFn: ({ signal }) => youtube(searchUrl(term), videosSchema, signal),
  enabled: term !== '',
  retry: false, // each try uses up one of the day's searches
  staleTime: Infinity,
})
export const videoQuery = (id: string) => queryOptions({
  queryKey: ['videos', id],
  queryFn: async ({ signal }) => { const { title, author_name } = await youtube(aboutUrl(id), aboutSchema, signal); return [trackOfVideo({ id, title, channel: author_name })] },
  retry: false,
  staleTime: Infinity,
})
