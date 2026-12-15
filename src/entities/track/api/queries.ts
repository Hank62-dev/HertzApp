import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { audius } from '@/shared/api/audius'
import { tracksSchema, type Genre } from '../model/track'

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
