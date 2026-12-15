import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'motion/react'
import { RouterProvider } from 'react-router-dom'
import { AudiusError } from '@/shared/api/audius'
import { Toaster } from '@/shared/ui/sonner'
import { router } from './router/router'

const MINUTE = 60_000
const queries = new QueryClient({ defaultOptions: { queries: {
  staleTime: 10 * MINUTE, gcTime: 30 * MINUTE, refetchOnWindowFocus: false,
  retry: (count, error) => count < 2 && !(error instanceof AudiusError && error.status < 500 && error.status !== 429),
} } })

export function App() {
  return <QueryClientProvider client={queries}><MotionConfig reducedMotion="user"><RouterProvider router={router} /><Toaster /></MotionConfig></QueryClientProvider>
}
