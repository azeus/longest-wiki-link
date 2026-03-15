import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Longest WikiLink — azoodle',
  description:
    'A global Wikipedia chain game. Click any link to navigate. Everyone sees the same article. Each hop earns a point. Loop back — and the chain breaks.',
  openGraph: {
    title:       'Longest WikiLink',
    description: 'Click links. Build the chain. Don\'t loop back. Everyone in the world plays together.',
    url:         'https://azoodle.com/games/longest-wiki-link',
    siteName:    'azoodle',
    type:        'website',
    images: [{
      url:    '/games/longest-wiki-link/opengraph-image',
      width:  1200,
      height: 630,
      alt:    'Longest WikiLink — a global Wikipedia chain game',
    }],
  },
  twitter: {
    card:        'summary_large_image',
    title:       'Longest WikiLink',
    description: 'Click links. Build the chain. Don\'t loop back.',
    images:      ['/games/longest-wiki-link/opengraph-image'],
  },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
