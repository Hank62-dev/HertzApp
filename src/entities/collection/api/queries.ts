import { queryOptions } from '@tanstack/react-query'
import { tracksSchema } from '@/entities/track/@x/collection'
import { audius, AudiusError } from '@/shared/api/audius'
import { artistSchema, artistsSchema, mixesSchema } from '../model/collection'

const path = (kind: 'playlists' | 'users', id: string) => `/${kind}/${encodeURIComponent(id)}`

export const trendingMixesQuery = queryOptions({ queryKey: ['mixes', 'trending'], queryFn: ({ signal }) => audius('/playlists/trending', mixesSchema, { limit: '8' }, signal) })
export const mixSearchQuery = (term: string) => queryOptions({ queryKey: ['mixes', 'search', term], queryFn: ({ signal }) => audius('/playlists/search', mixesSchema, { query: term, limit: '8' }, signal), enabled: term !== '' })
export const mixQuery = (id: string) => queryOptions({
  queryKey: ['mixes', id],
  queryFn: async ({ signal }) => {
    const [[mix], tracks] = await Promise.all([audius(path('playlists', id), mixesSchema, {}, signal), audius(`${path('playlists', id)}/tracks`, tracksSchema, {}, signal)])
    if (!mix) throw new AudiusError(404)
    return { mix, tracks }
  },
})
export const artistSearchQuery = (term: string) => queryOptions({ queryKey: ['artists', 'search', term], queryFn: ({ signal }) => audius('/users/search', artistsSchema, { query: term, limit: '6' }, signal), enabled: term !== '' })
export const artistQuery = (id: string) => queryOptions({
  queryKey: ['artists', id],
  queryFn: async ({ signal }) => {
    const [artist, tracks] = await Promise.all([audius(path('users', id), artistSchema, {}, signal), audius(`${path('users', id)}/tracks`, tracksSchema, { limit: '50', sort: 'plays' }, signal)])
    return { artist, tracks }
  },
})
