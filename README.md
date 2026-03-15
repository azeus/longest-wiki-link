# longest-wiki-link

> A global multiplayer Wikipedia chain game — everyone clicks links together, one wrong turn ends it for all.

Live at [azoodle.com](https://azoodle.com/games/longest-wiki-link)

---

## Overview

Longest WikiLink is a global multiplayer Wikipedia chain game. Everyone in the world sees the same Wikipedia article at the same time. Click any blue link to navigate to the next article — but if you click a link that has already been visited in the chain, the game ends for everyone. The chain is shared globally via Supabase Realtime. Players earn points for each hop. Share your result as a Wordle-style emoji chain.

---

## Features

- One global game — everyone in the world plays the same chain simultaneously
- Full Wikipedia article rendering with authentic Wikipedia CSS (Vector skin)
- Click any blue link to extend the chain and earn a point
- Clicking a previously visited article ends the game for all connected players
- Points awarded per hop — anyone who clicks first earns the point
- Supabase Realtime WebSocket sync keeps all players on the same article instantly
- Leaderboard sidebar (desktop) and mobile strip showing live scores
- Wordle-style share card: globe emoji chain, hop count, full article trail
- Web Share API on mobile (WhatsApp, iMessage, AirDrop) with clipboard fallback
- Full-height layout using `h-[100dvh]` for mobile browsers
- Red links (non-existent articles) are ignored

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 App Router |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Realtime sync | Supabase Realtime (PostgreSQL + WebSockets) |
| Database | Supabase PostgreSQL |
| Wikipedia data | MediaWiki `action=parse` API (proxied through Next.js) |

---

## Source Files

```
src/
  app/
    games/
      longest-wiki-link/
        page.tsx          # Main game client component
        layout.tsx        # Next.js metadata (Open Graph, Twitter card)
    api/
      chain/
        game/
          route.ts        # GET current game / POST start new game
        move/
          route.ts        # POST process a player's link click
      wiki/
        route.ts          # Proxy to Wikipedia MediaWiki API
```

---

## Supabase Setup

Create a Supabase project and run the following SQL to create the game table:

```sql
create table wiki_global_game (
  id uuid primary key default gen_random_uuid(),
  status text default 'playing',
  current_article text,
  chain text[],
  player_scores jsonb default '{}',
  ended_by text,
  ended_on text,
  ended_at timestamptz,
  created_at timestamptz default now()
);

alter table wiki_global_game enable row level security;

create policy "public read" on wiki_global_game
  for select using (true);
```

---

## Environment Variables

Create a `.env.local` file in your project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

The `SUPABASE_SERVICE_ROLE_KEY` is used server-side only (in the API routes) to bypass Row Level Security when writing game state.

---

## How to Integrate into a Next.js Project

1. Copy the `src/` directory contents into your Next.js 14 App Router project.
2. Install Supabase client:
   ```bash
   npm install @supabase/supabase-js
   ```
3. Create `lib/supabase.ts` exporting a typed Supabase client and `GlobalGame` type that matches the table schema.
4. Add the environment variables above to `.env.local`.
5. Run the SQL migration in your Supabase dashboard.
6. The `page.tsx` component imports `Footer` from `@/components/Footer` — replace with your own or remove.

### Supabase Client (lib/supabase.ts)

```typescript
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export interface GlobalGame {
  id: string
  status: string
  current_article: string
  chain: string[]
  player_scores: Record<string, number>
  ended_by: string | null
  ended_on: string | null
  ended_at: string | null
  created_at: string
}
```

---

## Wikipedia API Attribution

This project uses the [Wikipedia MediaWiki API](https://www.mediawiki.org/wiki/API:Main_page) (`action=parse`) to render full Wikipedia articles in real time. Wikipedia content is licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

---

## License

MIT License

Copyright (c) 2024 azeus

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
