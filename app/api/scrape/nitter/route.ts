import { NextResponse } from 'next/server'
import axios from 'axios'
import * as cheerio from 'cheerio'

// Liste d'instances Nitter publiques. On fera un simple round-robin
const NITTER_INSTANCES = [
  'https://nitter.net',
  'https://nitter.poast.org',
  'https://nitter.fdn.fr',
  'https://nitter.cz',
]

function pickInstance(): string {
  const index = Math.floor(Math.random() * NITTER_INSTANCES.length)
  return NITTER_INSTANCES[index]
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const username = (searchParams.get('username') || '').replace('@', '').trim()

  if (!username) {
    return NextResponse.json({ error: 'username manquant' }, { status: 400 })
  }

  // Essayer plusieurs instances en cas d'échec
  const tried: string[] = []
  for (let i = 0; i < NITTER_INSTANCES.length; i++) {
    const base = pickInstance()
    if (tried.includes(base)) continue
    tried.push(base)

    try {
      const profileUrl = `${base}/${username}`
      const res = await axios.get(profileUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36'
        },
        timeout: 10000,
      })

      const $ = cheerio.load(res.data)

      const name = $('div.profile-card-fullname').text().trim() || $('a.profile-card-fullname').text().trim()
      const usernameText = $('a.profile-card-username').text().replace('@', '').trim() || username
      const bio = $('div.profile-bio').text().trim()
      const avatar = $('a.profile-card-avatar img').attr('src') || ''
      const avatarUrl = avatar.startsWith('http') ? avatar : (avatar ? `${base}${avatar}` : '')

      // Métriques (followers/following/tweets)
      const counts = $('div.profile-statistics .profile-stat-num')
      const tweetCount = parseInt($(counts.get(0)).text().replace(/[^0-9]/g, '')) || 0
      const followingCount = parseInt($(counts.get(1)).text().replace(/[^0-9]/g, '')) || 0
      const followersCount = parseInt($(counts.get(2)).text().replace(/[^0-9]/g, '')) || 0

      // Vérifié ? Nitter affiche souvent une icône
      const verified = $('i.icon-ok').length > 0 || $('span.verified-icon').length > 0

      // Dernier tweet (texte, url, date)
      let lastTweetText = ''
      let lastTweetUrl = ''
      let lastTweetDate = ''

      // Plusieurs thèmes/instances Nitter existent; on tente plusieurs sélecteurs compatibles
      const firstTimelineItem = $('div.timeline .timeline-item').first()
      const firstTweet = firstTimelineItem.length ? firstTimelineItem : $('div.timeline .tweet').first()
      if (firstTweet && firstTweet.length) {
        // Contenu texte
        const content = firstTweet.find('.tweet-content, .tweet-body, .status-content').first()
        lastTweetText = (content.text() || '').trim()

        // Lien + date
        const dateLink = firstTweet.find('a.tweet-date, a.status-link, a.time').first()
        const href = dateLink.attr('href') || ''
        if (href) {
          lastTweetUrl = href.startsWith('http') ? href : `${base}${href}`
        }
        // Certains thèmes mettent un <span> ou <time>
        const timeEl = dateLink.find('time').first()
        lastTweetDate = (timeEl.attr('datetime') || dateLink.attr('title') || dateLink.text() || '').trim()
      }

      return NextResponse.json({
        id: `nitter_${usernameText}`,
        username: usernameText,
        name: name || usernameText,
        description: bio,
        profile_image_url: avatarUrl,
        verified,
        public_metrics: {
          followers_count: followersCount,
          following_count: followingCount,
          tweet_count: tweetCount,
          listed_count: 0,
        },
        source: base,
        last_tweet: {
          text: lastTweetText,
          url: lastTweetUrl,
          date: lastTweetDate,
        },
      })
    } catch (err) {
      // Essayer l'instance suivante
      continue
    }
  }

  return NextResponse.json({ error: 'Impossible de récupérer le profil via Nitter' }, { status: 502 })
}


