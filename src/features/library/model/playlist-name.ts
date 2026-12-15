import { z } from 'zod'

export const playlistNameSchema = z.object({ name: z.string().trim().min(1, 'Nhập tên playlist').max(60, 'Tên dài tối đa 60 ký tự') })
export type PlaylistName = z.infer<typeof playlistNameSchema>
