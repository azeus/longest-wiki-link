import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

async function randomArticle(): Promise<string> {
  // Retry up to 3 times in case Wikipedia returns a non-JSON response
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(
        'https://en.wikipedia.org/w/api.php?action=query&list=random&rnnamespace=0&rnlimit=1&format=json',
        {
          headers: { 'User-Agent': 'LongestWikiLink/1.0 (azoodle.com; contact@azoodle.com)' },
          cache: 'no-store',
        },
      )
      if (!res.ok) continue
      const contentType = res.headers.get('content-type') ?? ''
      if (!contentType.includes('json')) continue
      const data = await res.json()
      const title = data?.query?.random?.[0]?.title
      if (title) return title
    } catch {
      // retry
    }
  }
  throw new Error('Could not fetch a random Wikipedia article after 3 attempts')
}

// GET — current active game, or most recent
export async function GET() {
  try {
    const { data, error } = await supabase
      .from('wiki_global_game')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) return NextResponse.json({ error: String(error) }, { status: 500 })
    return NextResponse.json(data)
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}

// POST — start a new global game (only if none is currently playing)
export async function POST() {
  try {
    const { data: active } = await supabase
      .from('wiki_global_game')
      .select('id')
      .eq('status', 'playing')
      .maybeSingle()

    if (active) {
      const { data } = await supabase
        .from('wiki_global_game')
        .select('*')
        .eq('id', active.id)
        .single()
      return NextResponse.json(data)
    }

    const title = await randomArticle()

    const { data, error } = await supabase
      .from('wiki_global_game')
      .insert({
        status: 'playing',
        current_article: title,
        chain: [title],
        player_scores: {},
        ended_by: null,
        ended_on: null,
        ended_at: null,
      })
      .select()
      .single()

    if (error) return NextResponse.json({ error: String(error) }, { status: 500 })
    return NextResponse.json(data)
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
