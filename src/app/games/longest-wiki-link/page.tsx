'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { GlobalGame } from '@/lib/supabase'
import Footer from '@/components/Footer'

// ── Wikipedia CSS ──────────────────────────────────────────────────
const WIKI_CSS = `
.mw-parser-output {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Lato, Helvetica, Arial, sans-serif;
  font-size: 14px;
  line-height: 1.6;
  color: #202122;
}
/* Hide chrome */
.mw-parser-output .mw-editsection,
.mw-parser-output .mw-editsection-like,
.mw-parser-output .coordinates,
.mw-parser-output .noprint,
.mw-parser-output .printfooter,
.mw-parser-output .catlinks,
.mw-parser-output .sistersitebox,
.mw-parser-output .navbox,
.mw-parser-output .navbox-inner,
.mw-parser-output .mw-empty-elt,
.mw-parser-output .toc { display: none !important; }

/* Links — clickable, styled */
.mw-parser-output a[href^="/wiki/"]:not([href*=":"]) {
  color: #3366cc;
  text-decoration: none;
  cursor: pointer;
}
.mw-parser-output a[href^="/wiki/"]:not([href*=":"]):hover {
  text-decoration: underline;
  color: #0645ad;
}
/* Non-article links */
.mw-parser-output a { color: #3366cc; text-decoration: none; }
.mw-parser-output a.external { color: #3366cc; }
.mw-parser-output a.new { color: #ba0000; }

/* Headings */
.mw-parser-output .mw-heading2 {
  border-bottom: 1px solid #a2a9b1;
  margin-top: 1.5em;
  margin-bottom: 0.3em;
}
.mw-parser-output h2 {
  font-family: 'Linux Libertine','Linux Libertine O',Georgia,Times,serif;
  font-size: 1.5em;
  font-weight: normal;
  margin: 0 0 0.25em;
  padding: 0;
}
.mw-parser-output .mw-heading3 { margin-top: 1.2em; margin-bottom: 0.2em; }
.mw-parser-output h3 {
  font-family: 'Linux Libertine','Linux Libertine O',Georgia,Times,serif;
  font-size: 1.2em;
  font-weight: bold;
  margin: 0 0 0.2em;
}
.mw-parser-output h4 { font-size: 1em; font-weight: bold; margin: 1em 0 0.2em; }
.mw-parser-output h5, .mw-parser-output h6 { font-size: 0.9em; font-weight: bold; margin: 0.8em 0 0.2em; }

/* Paragraphs */
.mw-parser-output p { margin: 0.5em 0 1em; }

/* Infobox */
.mw-parser-output .infobox {
  float: right;
  clear: right;
  margin: 0 0 1em 1.4em;
  border: 1px solid #a2a9b1;
  font-size: 88%;
  line-height: 1.5em;
  background: #f8f9fa;
  width: 22em;
  max-width: 100%;
}
.mw-parser-output .infobox-above,
.mw-parser-output .infobox-title {
  background: #cee0f2;
  text-align: center;
  font-weight: bold;
  padding: 0.3em 0.4em;
  font-size: 125%;
}
.mw-parser-output .infobox-subheader { background: #cee0f2; text-align: center; padding: 0.2em; }
.mw-parser-output .infobox-image { text-align: center; padding: 0.5em; }
.mw-parser-output .infobox td,
.mw-parser-output .infobox th { padding: 0.2em 0.5em; vertical-align: top; }
.mw-parser-output .infobox-label { font-weight: bold; padding-right: 0.5em; }
.mw-parser-output .infobox-header { background: #cee0f2; text-align: center; font-weight: bold; padding: 0.2em; }
.mw-parser-output .infobox-data { padding: 0.2em 0.5em; }
.mw-parser-output .infobox-below { text-align: center; padding: 0.4em; border-top: 1px solid #a2a9b1; }

/* Tables */
.mw-parser-output .wikitable {
  background: #f8f9fa;
  border: 1px solid #a2a9b1;
  border-collapse: collapse;
  font-size: 88%;
  margin: 1em 0;
  width: auto;
}
.mw-parser-output .wikitable > * > tr > th,
.mw-parser-output .wikitable > * > tr > td {
  border: 1px solid #a2a9b1;
  padding: 0.2em 0.4em;
  vertical-align: top;
}
.mw-parser-output .wikitable > * > tr > th { background: #eaecf0; font-weight: bold; }
.mw-parser-output .wikitable > caption { caption-side: top; font-weight: bold; margin-bottom: 0.3em; }

/* Images */
.mw-parser-output .thumb { border: 0; background: none; }
.mw-parser-output .thumb.tright,
.mw-parser-output figure.mw-halign-right {
  float: right;
  clear: right;
  margin: 0 0 1em 1.4em;
}
.mw-parser-output .thumb.tleft,
.mw-parser-output figure.mw-halign-left {
  float: left;
  clear: left;
  margin: 0 1.4em 1em 0;
}
.mw-parser-output .thumbinner {
  border: 1px solid #c8ccd1;
  background: #f8f9fa;
  padding: 3px;
  font-size: 94%;
  text-align: center;
  overflow: hidden;
}
.mw-parser-output .thumbcaption {
  border: 0;
  line-height: 1.4em;
  padding: 3px;
  font-size: .8em;
  color: #555;
  text-align: left;
}
.mw-parser-output figure { margin: 0; }
.mw-parser-output figcaption { font-size: .8em; color: #555; line-height: 1.4em; padding: 3px; }
.mw-parser-output img { height: auto; max-width: 100%; }

/* Hatnotes */
.mw-parser-output .hatnote {
  font-style: italic;
  padding-left: 1.6em;
  margin-bottom: 0.5em;
  color: #555;
}

/* References */
.mw-parser-output sup.reference { font-size: 75%; line-height: 1; vertical-align: super; }
.mw-parser-output .reflist { font-size: 90%; column-width: 30em; }
.mw-parser-output .references { font-size: 90%; }

/* Lists */
.mw-parser-output ul { margin: 0.3em 0 0 1.6em; padding: 0; list-style: disc; }
.mw-parser-output ol { margin: 0.3em 0 0 1.6em; padding: 0; list-style: decimal; }
.mw-parser-output li { margin-bottom: 0.1em; }
.mw-parser-output dl { margin: 0.2em 0; }
.mw-parser-output dt { font-weight: bold; }
.mw-parser-output dd { margin-left: 1.6em; }

/* plainlist / hlist */
.mw-parser-output .plainlist ul { list-style: none; margin-left: 0; }
.mw-parser-output .hlist ul,
.mw-parser-output .hlist ol { list-style: none; margin: 0; }
.mw-parser-output .hlist li { display: inline; }
.mw-parser-output .hlist li::after { content: ' · '; }
.mw-parser-output .hlist li:last-child::after { content: ''; }

/* Message / notice boxes */
.mw-parser-output .ambox {
  border: 1px solid #a2a9b1;
  background: #f8f9fa;
  margin: 0.5em 0;
  padding: 0.4em 0.6em;
  font-size: 88%;
  clear: both;
}
.mw-parser-output .ambox-speedy  { border-left: 10px solid #b32424; }
.mw-parser-output .ambox-delete  { border-left: 10px solid #b32424; }
.mw-parser-output .ambox-content { border-left: 10px solid #f28500; }
.mw-parser-output .ambox-style   { border-left: 10px solid #fc3; }
.mw-parser-output .ambox-move    { border-left: 10px solid #9932cc; }
.mw-parser-output .ambox-notice  { border-left: 10px solid #36c; }

/* Quotations */
.mw-parser-output blockquote {
  margin: 0.5em 2em;
  padding: 0.25em 1em;
  border-left: 3px solid #a2a9b1;
  color: #555;
}

/* Clearfix */
.mw-parser-output::after { content: ''; display: table; clear: both; }
`

// ── Helpers ────────────────────────────────────────────────────────
function getOrCreatePlayerId(): string {
  if (typeof window === 'undefined') return ''
  const key = 'lwl_player_id'
  let id = localStorage.getItem(key)
  if (!id) {
    id = Math.random().toString(36).slice(2, 10)
    localStorage.setItem(key, id)
  }
  return id
}

async function fetchArticleHTML(title: string): Promise<string> {
  const params = new URLSearchParams({
    action:               'parse',
    page:                 title,
    prop:                 'text',
    disablelimitreport:   '1',
    disableeditsection:   '1',
    format:               'json',
  })
  const res  = await fetch(`/api/wiki?${params}`, { cache: 'no-store' })
  const data = await res.json()
  let html: string = data.parse?.text?.['*'] ?? '<p>Could not load article.</p>'

  // Upgrade all image URLs to https
  html = html.replace(/src="\/\//g,    'src="https://')
  html = html.replace(/srcset="\/\//g, 'srcset="https://')
  html = html.replace(/src="http:\/\//g,    'src="https://')
  html = html.replace(/srcset="http:\/\//g, 'srcset="https://')

  return html
}

// ── Component ──────────────────────────────────────────────────────
type Phase = 'loading' | 'no-game' | 'playing' | 'ended'

export default function LongestWikiLinkPage() {
  const [phase,       setPhase]       = useState<Phase>('loading')
  const [game,        setGame]        = useState<GlobalGame | null>(null)
  const [articleHTML, setArticleHTML] = useState('')
  const [htmlLoading, setHtmlLoading] = useState(false)
  const [startingNew, setStartingNew] = useState(false)
  const [flash,       setFlash]       = useState<{ msg: string; ok: boolean } | null>(null)

  const playerId   = useRef(getOrCreatePlayerId())
  const articleRef = useRef<HTMLDivElement>(null)
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)

  // ── Load Wikipedia HTML when article changes ──────────────────
  useEffect(() => {
    if (!game?.current_article || game.status === 'ended') return
    let cancelled = false
    setHtmlLoading(true)
    setArticleHTML('')
    fetchArticleHTML(game.current_article)
      .then(html => { if (!cancelled) { setArticleHTML(html); setHtmlLoading(false) } })
      .catch(() => { if (!cancelled) { setArticleHTML('<p>Could not load this article.</p>'); setHtmlLoading(false) } })
    articleRef.current?.scrollTo(0, 0)
    return () => { cancelled = true }
  }, [game?.id, game?.current_article, game?.status])

  // ── Realtime subscription ─────────────────────────────────────
  const subscribeToGame = useCallback((gameId: string) => {
    if (channelRef.current) supabase.removeChannel(channelRef.current)
    const ch = supabase
      .channel(`game:${gameId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'wiki_global_game', filter: `id=eq.${gameId}` },
        (payload) => {
          const updated = payload.new as GlobalGame
          setGame(updated)
          setPhase(updated.status === 'ended' ? 'ended' : 'playing')
        },
      )
      .subscribe()
    channelRef.current = ch
  }, [])

  useEffect(() => () => { if (channelRef.current) supabase.removeChannel(channelRef.current) }, [])

  // ── Initial load ──────────────────────────────────────────────
  useEffect(() => {
    fetch('/api/chain/game')
      .then(r => { if (!r.ok && r.status !== 200) throw new Error('bad response'); return r.json() })
      .then((data: GlobalGame | null) => {
        if (!data) { setPhase('no-game'); return }
        setGame(data)
        setPhase(data.status === 'ended' ? 'ended' : 'playing')
        if (data.status === 'playing') subscribeToGame(data.id)
      })
      .catch(() => setPhase('no-game'))
  }, [subscribeToGame])

  // ── Start new game ────────────────────────────────────────────
  async function startNewGame() {
    setStartingNew(true)
    try {
      const res  = await fetch('/api/chain/game', { method: 'POST' })
      const text = await res.text()
      const g: GlobalGame = JSON.parse(text)
      setGame(g)
      setPhase('playing')
      setFlash(null)
      subscribeToGame(g.id)
    } catch (e) {
      console.error('startNewGame failed', e)
    } finally {
      setStartingNew(false)
    }
  }

  // ── Click a link in the article ───────────────────────────────
  const gameRef = useRef<GlobalGame | null>(null)
  gameRef.current = game

  async function clickLink(target: string) {
    const g = gameRef.current
    if (!g || g.status !== 'playing') return

    try {
      const res = await fetch('/api/chain/move', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ gameId: g.id, playerId: playerId.current, targetArticle: target }),
      })
      const body = await res.json()

      if (!res.ok) {
        if (body.error === 'Game already ended') return
        setFlash({ msg: body.error ?? 'Move failed', ok: false })
        return
      }

      setGame(body.game)
      if (body.result === 'advanced') {
        setFlash({ msg: `+1 — navigated to "${target}"`, ok: true })
        setTimeout(() => setFlash(null), 2500)
      }
      if (body.result === 'ended') {
        setFlash({ msg: `"${target}" was already visited — you broke the chain!`, ok: false })
        setPhase('ended')
      }
    } catch {
      setFlash({ msg: 'Network error — try again', ok: false })
    }
  }

  // ── Intercept Wikipedia link clicks ───────────────────────────
  function handleArticleClick(e: React.MouseEvent<HTMLDivElement>) {
    const anchor = (e.target as HTMLElement).closest('a')
    if (!anchor) return

    // Skip red links (non-existent articles)
    if (anchor.classList.contains('new')) { e.preventDefault(); return }

    const href = anchor.getAttribute('href') ?? ''
    // Only plain article links — strip anchors, exclude namespaces (File:, Talk:, etc.)
    if (href.startsWith('/wiki/') && !href.includes(':')) {
      e.preventDefault()
      const raw   = href.split('#')[0].replace('/wiki/', '')   // strip anchor fragment
      const title = decodeURIComponent(raw).replace(/_/g, ' ')
      if (title) clickLink(title)
    }
  }

  // ── Share ──────────────────────────────────────────────────────
  const [copied, setCopied] = useState(false)

  async function share(endedGame?: GlobalGame) {
    const url  = 'https://azoodle.com/games/longest-wiki-link'
    const site = 'azoodle.com/games/longest-wiki-link'
    const g    = endedGame ?? null

    let text: string
    if (g && g.status === 'ended') {
      const hopsCount = g.chain.length - 1
      const dots  = '🌐'.repeat(Math.max(hopsCount, 0)) + (g.ended_on ? '💥' : '')
      const chain = [...g.chain, ...(g.ended_on ? [`💥 ${g.ended_on}`] : [])].join(' › ')
      text = `Longest WikiLink\n${dots}\n${hopsCount} hop${hopsCount !== 1 ? 's' : ''}\n\n${chain}\n\n${site}`
    } else {
      text = `Can you build the longest Wikipedia chain? Everyone plays together — don't loop back.\n\n${site}`
    }

    let shared = false
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        // Pass only `text` (which already contains the URL) so apps show
        // the full emoji chain rather than stripping it in favour of a link card
        await navigator.share({ title: 'Longest WikiLink', text })
        shared = true
      } catch { /* cancelled or unsupported */ }
    }
    if (!shared) {
      try {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch { /* no clipboard permission */ }
    }
  }

  // ── Derived ───────────────────────────────────────────────────
  const hops = (game?.chain?.length ?? 1) - 1
  const myScore = game?.player_scores?.[playerId.current] ?? 0

  const leaderboard = Object.entries(game?.player_scores ?? {})
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8)

  // ══════════════════════════════════════════════════════════════
  if (phase === 'loading') return (
    <div className="min-h-screen bg-warm-white flex items-center justify-center">
      <p className="font-jost text-[11px] tracking-[0.2em] uppercase text-text-light animate-pulse">Connecting…</p>
    </div>
  )

  if (phase === 'no-game') return (
    <div className="min-h-[100dvh] bg-warm-white flex flex-col">
      <div className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="max-w-[460px] w-full text-center">
          <p className="font-jost text-[10px] tracking-[0.3em] uppercase text-text-light mb-4">Longest WikiLink</p>
          <h1 className="font-playfair text-[clamp(30px,5vw,48px)] font-normal text-deep-brown leading-tight mb-4">
            No chain running.
          </h1>
          <p className="font-cormorant font-light text-[18px] leading-[1.8] text-mid-brown mb-8">
            Start one and share the link. Everyone who visits will join the same chain — click links to navigate,
            earn points for each hop, and try not to loop back.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={startNewGame} disabled={startingNew}
              className="bg-deep-brown text-warm-white font-jost text-[11px] tracking-[0.2em] uppercase px-10 py-4 hover:bg-terracotta transition-colors disabled:opacity-50">
              {startingNew ? 'Starting…' : 'Start a Chain'}
            </button>
            <button onClick={() => share()}
              className="bg-terracotta text-warm-white font-jost text-[11px] tracking-[0.2em] uppercase px-8 py-4 hover:bg-deep-brown transition-colors">
              {copied ? 'Copied!' : 'Share'}
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )

  // ══════════════════════════════════════════════════════════════
  // PLAYING
  // ══════════════════════════════════════════════════════════════
  if (phase === 'playing' && game) return (
    <div className="h-[100dvh] bg-[#f8f9fa] flex flex-col overflow-hidden">
      <style dangerouslySetInnerHTML={{ __html: WIKI_CSS }} />

      {/* ── Top bar ── */}
      <div className="bg-white border-b border-[#a2a9b1] px-3 md:px-6 py-2 md:py-3 flex items-center justify-between gap-2 shrink-0 flex-wrap">
        <div className="flex items-center gap-3 md:gap-5 min-w-0">
          <span className="font-jost text-[9px] md:text-[10px] tracking-[0.2em] uppercase text-text-light hidden sm:block shrink-0">
            Longest WikiLink
          </span>
          <span className="font-jost text-[11px] md:text-[12px] text-mid-brown shrink-0">
            <span className="text-deep-brown font-medium">{hops}</span> hop{hops !== 1 ? 's' : ''}
          </span>
          <span className="font-jost text-[11px] md:text-[12px] text-terracotta font-medium shrink-0">
            You: {myScore}pt
          </span>
          {flash && (
            <p className={`font-jost text-[10px] md:text-[11px] truncate ${flash.ok ? 'text-green-700' : 'text-terracotta'}`}>
              {flash.msg}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => share()}
            className="font-jost text-[9px] md:text-[10px] tracking-[0.15em] uppercase bg-terracotta text-warm-white px-4 py-2.5 hover:bg-deep-brown transition-colors"
          >
            {copied ? 'Copied!' : 'Share'}
          </button>
          <a href={`https://en.wikipedia.org/wiki/${encodeURIComponent(game.current_article.replace(/ /g, '_'))}`}
            target="_blank" rel="noopener noreferrer"
            className="font-jost text-[9px] md:text-[10px] tracking-[0.15em] uppercase text-text-light hover:text-terracotta transition-colors hidden sm:block">
            Wikipedia ↗
          </a>
        </div>
      </div>


      {/* ── Mobile leaderboard strip ── */}
      {leaderboard.length > 0 && (
        <div className="lg:hidden bg-[#f8f9fa] border-b border-[#a2a9b1] px-3 py-1.5 overflow-x-auto shrink-0">
          <div className="flex items-center gap-3 flex-nowrap min-w-max">
            {leaderboard.slice(0, 5).map(([pid, score], i) => {
              const isMe = pid === playerId.current
              return (
                <span key={pid} className={`font-jost text-[10px] whitespace-nowrap ${isMe ? 'text-terracotta font-medium' : 'text-mid-brown'}`}>
                  {i + 1}. {isMe ? 'You' : `P-${pid.slice(0, 3)}`} · {score}pt
                </span>
              )
            })}
          </div>
        </div>
      )}

      {/* ── Main area ── */}
      <div className="flex-1 flex overflow-hidden min-h-0">

        {/* ── Wikipedia article ── */}
        <div
          ref={articleRef}
          className="flex-1 overflow-y-auto bg-white"
          style={{ padding: 'clamp(12px, 3vw, 32px) clamp(14px, 4vw, 48px)' }}
          onClick={handleArticleClick}
        >
          <h1 style={{
            fontFamily: "'Linux Libertine','Linux Libertine O',Georgia,Times,serif",
            fontSize: 'clamp(1.4em, 3vw, 1.95em)',
            fontWeight: 'normal',
            lineHeight: 1.3,
            borderBottom: '1px solid #a2a9b1',
            paddingBottom: '3px',
            marginBottom: '0.5em',
            color: '#202122',
          }}>
            {game.current_article}
          </h1>

          {htmlLoading ? (
            <div className="py-10 flex items-center gap-3">
              <div className="w-4 h-4 border-2 border-[#3366cc] border-t-transparent rounded-full animate-spin" />
              <p className="font-jost text-[12px] text-text-light">Loading article…</p>
            </div>
          ) : (
            <div className="mw-parser-output" dangerouslySetInnerHTML={{ __html: articleHTML }} />
          )}
        </div>

        {/* ── Desktop sidebar ── */}
        <div className="w-[200px] xl:w-[240px] shrink-0 bg-[#f8f9fa] border-l border-[#a2a9b1] overflow-y-auto hidden lg:flex flex-col">
          <div className="p-4 border-b border-[#a2a9b1]">
            <p className="font-jost text-[9px] tracking-[0.2em] uppercase text-text-light mb-3">Leaderboard</p>
            {leaderboard.length === 0 ? (
              <p className="font-jost text-[11px] text-text-light">No clicks yet — go!</p>
            ) : (
              <ol className="space-y-1.5">
                {leaderboard.map(([pid, score], i) => {
                  const isMe = pid === playerId.current
                  return (
                    <li key={pid} className="flex items-center justify-between gap-2">
                      <span className={`font-jost text-[11px] ${isMe ? 'text-terracotta font-medium' : 'text-mid-brown'}`}>
                        {i + 1}. {isMe ? 'You' : `Player ${pid.slice(0, 4)}`}
                      </span>
                      <span className="font-jost text-[11px] text-deep-brown font-medium">{score}pt</span>
                    </li>
                  )
                })}
              </ol>
            )}
          </div>
          <div className="p-4">
            <p className="font-jost text-[9px] tracking-[0.2em] uppercase text-text-light mb-2">How to play</p>
            <p className="font-cormorant font-light text-[13px] leading-[1.7] text-mid-brown">
              Click any blue link to navigate. Each hop earns a point. Land on a visited article and the chain breaks.
            </p>
          </div>
        </div>
      </div>
    </div>
  )

  // ══════════════════════════════════════════════════════════════
  // ENDED
  // ══════════════════════════════════════════════════════════════
  if (phase === 'ended' && game) {
    const iEnded = game.ended_by === playerId.current
    const sortedScores = Object.entries(game.player_scores ?? {}).sort(([, a], [, b]) => b - a)

    return (
      <div className="min-h-screen bg-warm-white flex flex-col">
        <div className="flex-1 max-w-[680px] mx-auto w-full px-5 md:px-8 py-12 md:py-24">
          <p className="font-jost text-[10px] tracking-[0.3em] uppercase text-text-light mb-4">Game over</p>
          <h2 className="font-playfair text-[clamp(28px,5vw,44px)] font-normal text-deep-brown leading-tight mb-3">
            {iEnded ? 'You closed the loop.' : 'The chain broke.'}
          </h2>
          <div className="w-9 h-px bg-terracotta mb-6" />

          <p className="font-cormorant font-light text-[18px] leading-[1.75] text-mid-brown mb-6">
            {iEnded
              ? <>You navigated to <em>{game.ended_on}</em> — already visited. The chain reached <strong>{hops} hop{hops !== 1 ? 's' : ''}</strong>.</>
              : <>Someone navigated to <em>{game.ended_on}</em>, looping the chain. It lasted <strong>{hops} hop{hops !== 1 ? 's' : ''}</strong>.</>
            }
          </p>

          {/* Leaderboard */}
          {sortedScores.length > 0 && (
            <div className="bg-white border border-sand p-6 mb-6">
              <p className="font-jost text-[9px] tracking-[0.2em] uppercase text-text-light mb-4">Final scores</p>
              <ol className="space-y-2">
                {sortedScores.map(([pid, score], i) => {
                  const isMe = pid === playerId.current
                  return (
                    <li key={pid} className="flex items-center justify-between">
                      <span className={`font-jost text-[13px] ${isMe ? 'text-terracotta font-medium' : 'text-mid-brown'}`}>
                        {i === 0 ? '🏆 ' : `${i + 1}. `}{isMe ? 'You' : `Player ${pid.slice(0, 4)}`}
                      </span>
                      <span className="font-jost text-[13px] text-deep-brown font-medium">{score} point{score !== 1 ? 's' : ''}</span>
                    </li>
                  )
                })}
              </ol>
            </div>
          )}

          {/* Full chain */}
          <div className="bg-white border border-sand p-6 mb-8">
            <p className="font-jost text-[9px] tracking-[0.2em] uppercase text-text-light mb-4">
              Chain — {hops} hop{hops !== 1 ? 's' : ''}
            </p>
            <div className="flex flex-wrap gap-x-2 gap-y-2">
              {game.chain.map((t, i) => (
                <span key={i} className="flex items-center gap-1.5">
                  <a href={`https://en.wikipedia.org/wiki/${encodeURIComponent(t.replace(/ /g, '_'))}`}
                    target="_blank" rel="noopener noreferrer"
                    className="font-jost text-[12px] text-mid-brown underline underline-offset-2 decoration-sand hover:decoration-terracotta transition-colors">
                    {t}
                  </a>
                  {i < game.chain.length - 1 && <span className="text-text-light text-[11px]">›</span>}
                </span>
              ))}
              {game.ended_on && (
                <span className="flex items-center gap-1.5">
                  <span className="text-text-light text-[11px]">↩</span>
                  <span className="font-jost text-[12px] text-terracotta line-through">{game.ended_on}</span>
                </span>
              )}
            </div>
          </div>

          <div className="flex gap-3 mt-2">
            <button onClick={startNewGame} disabled={startingNew}
              className="flex-1 bg-deep-brown text-warm-white font-jost text-[11px] tracking-[0.2em] uppercase py-4 hover:bg-terracotta transition-colors disabled:opacity-50">
              {startingNew ? 'Starting…' : 'Start a New Chain'}
            </button>
            <button onClick={() => share(game)}
              className="bg-terracotta text-warm-white font-jost text-[11px] tracking-[0.2em] uppercase px-8 py-4 hover:bg-deep-brown transition-colors">
              {copied ? 'Copied!' : 'Share ↗'}
            </button>
          </div>

        </div>
        <Footer />
      </div>
    )
  }

  return null
}
