# Rewatched

A film and series diary with a social side. Log what you watch, rate and review it, follow people, build lists, and name the hidden film of the day.

![Rewatched home page with a 3D carousel of trending films](docs/home.jpg)

| Film page | Browse |
|---|---|
| ![Film page with backdrop, ratings and cast](docs/film.jpg) | ![Browsing popular films by genre](docs/browse.jpg) |

## Features

- **Log and review:** half-star ratings, watch dates, rewatches and spoiler warnings. Each title can be logged once, and every log lands in your diary.
- **Find anything:** press `Ctrl K` (`Cmd K` on Mac) from any page, or browse trending, popular and upcoming titles by genre.
- **Film and series pages:** cast, trailer, community rating chart, similar titles, and background facts from Wikipedia.
- **People:** follow members to see their logs on your home page, and like reviews.
- **Likes:** give films a thumbs up, find them under your avatar, and get suggestions based on them.
- **Lists and top fives:** ranked or unranked lists with an optional genre, plus top films and series on your profile.
- **Watchlist:** save titles for later. If you can't decide, "Pick for me" chooses one.
- **Daily guess:** one hidden film a day. The poster starts as a mosaic and sharpens with every miss, with hints, streaks and a weekly leaderboard.
- **Cinema touches:** slide the theatre dimmer to log a film, pull the rope for theater mode, flip poster cards, scroll the film strip, and watch buttons lean toward your cursor.
- **Hold to delete:** nothing disappears from a stray click.
- **Motion with manners:** a 3D cover flow, posters that tilt toward the cursor and light taken from each poster's own colours. All of it respects the reduced-motion setting.

## Built with

Next.js 16 (App Router), TypeScript, Prisma with Postgres, Better Auth, Tailwind CSS, Framer Motion, and the [Trakt API](https://trakt.tv) for film and series data.

## Run it locally

You need Node.js 20.9 or later a free Trakt Client ID from [trakt.tv/oauth/applications](https://trakt.tv/oauth/applications), and a Postgres database such as a free one from [Neon](https://neon.tech).

```bash
npm install
cp .env.example .env   # then fill in the values
npm run db:migrate     # create the tables
npm run dev
```

Open http://localhost:3000.

| Variable | What it is |
|---|---|
| `TRAKT_CLIENT_ID` | Your Trakt app's Client ID |
| `BETTER_AUTH_SECRET` | A random secret: `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | The site's address, `http://localhost:3000` in development |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | The Gmail account that sends password reset emails, and an [app password](https://myaccount.google.com/apppasswords) for it. Without them, the link is printed in the terminal in development |
| `DATABASE_URL` | Your Postgres address (Neon's pooled one) |
| `DATABASE_URL_UNPOOLED` | The direct address, used to update tables. The same as above if there is only one |

## Put it online

The site runs on [Vercel](https://vercel.com) with a Neon database:

1. Import this repository in Vercel.
2. Add a Neon database from the project's Storage tab. It fills in both database addresses.
3. Add `TRAKT_CLIENT_ID`, `BETTER_AUTH_SECRET`, `GMAIL_USER` and `GMAIL_APP_PASSWORD` under Environment Variables, then deploy.

Each deploy updates the database tables by itself. `vercel.json` runs the site in Singapore, so create the database there too.

## Project layout

```
app/                Pages, and the API routes in app/api
components/
  cinema/           Curtain, dimmer, rope, film strip and flip cards
  films/            Posters, carousels, lists, likes and the watchlist button
  guess/            The daily guess game
  layout/           Navigation and search
  profile/          Avatar, bio and follow button
  reviews/          Log form, star rating and review cards
  ui/               Small shared pieces
lib/
  email.ts          Password reset emails
  api.ts            Sign-in check, input checks and errors shared by every API route
  trakt.ts          Film and series data
  guess.ts          Rules, streaks and scores of the daily game
  famous-films.ts   The 100 films the daily game picks from
prisma/             Data model
```

## Good to know

- Trakt doesn't allow hotlinked images, so `/api/images` fetches artwork once and serves it from `.cache/posters`.
- Trakt allows 500 requests per 5 minutes. Responses are cached for an hour.
- The daily film changes at midnight UTC. The server only sends a poster a few pixels wide until the game is over, so the answer can't be found in the browser's tools.

Rewatched uses Trakt but is not endorsed or certified by Trakt.
