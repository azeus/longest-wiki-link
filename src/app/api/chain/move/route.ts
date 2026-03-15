import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

export async function POST(req: NextRequest) {
  try {
    const { gameId, playerId, targetArticle } = await req.json()

    if (!gameId || !playerId || !targetArticle) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }

    const { data: game, error: fetchErr } = await supabase
      .from('wiki_global_game')
      .select('*')
      .eq('id', gameId)
      .single()

    if (fetchErr || !game) return NextResponse.json({ error: 'Game not found' }, { status: 404 })
    if (game.status === 'ended') return NextResponse.json({ error: 'Game already ended' }, { status: 409 })

    const chain: string[] = game.chain
    const scores: Record<string, number> = game.player_scores ?? {}
    const alreadyVisited = chain.includes(targetArticle)

    if (alreadyVisited) {
      const { data, error } = await supabase
        .from('wiki_global_game')
        .update({
          status:   'ended',
          ended_by: playerId,
          ended_on: targetArticle,
          ended_at: new Date().toISOString(),
        })
        .eq('id', gameId)
        .select()
        .single()

      if (error) throw error
      return NextResponse.json({ game: data, result: 'ended' })
    }

    // Valid move — award point, advance chain
    const newScores = { ...scores, [playerId]: (scores[playerId] ?? 0) + 1 }

    const { data, error } = await supabase
      .from('wiki_global_game')
      .update({
        current_article: targetArticle,
        chain:           [...chain, targetArticle],
        player_scores:   newScores,
      })
      .eq('id', gameId)
      .select()
      .single()

    if (error) throw error
    return NextResponse.json({ game: data, result: 'advanced' })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
