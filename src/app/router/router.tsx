import { lazy } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import HomePage from '@/pages/home'
import { CrashPage, MissingPage } from '@/pages/missing'
import { Shell } from '../layout/Shell'

const SearchPage = lazy(() => import('@/pages/search'))
const ArtistPage = lazy(() => import('@/pages/artist'))
const MixPage = lazy(() => import('@/pages/mix'))
const LibraryPage = lazy(() => import('@/pages/library'))
const LikedPage = lazy(() => import('@/pages/playlist').then((m) => ({ default: m.LikedPage })))
const PlaylistPage = lazy(() => import('@/pages/playlist').then((m) => ({ default: m.PlaylistPage })))

export const router = createBrowserRouter([{
  element: <Shell />,
  errorElement: <CrashPage />,
  children: [{
    // Catches a page's error without taking the player down.
    errorElement: <CrashPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'tim-kiem', element: <SearchPage /> },
      { path: 'nghe-si/:id', element: <ArtistPage /> },
      { path: 'tuyen-tap/:id', element: <MixPage /> },
      { path: 'thu-vien', element: <LibraryPage /> },
      { path: 'thu-vien/da-thich', element: <LikedPage /> },
      { path: 'thu-vien/:id', element: <PlaylistPage /> },
      { path: '*', element: <MissingPage /> },
    ],
  }],
}])
