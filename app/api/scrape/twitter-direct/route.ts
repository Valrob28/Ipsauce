import { NextResponse } from 'next/server'
import axios from 'axios'
import * as cheerio from 'cheerio'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const username = (searchParams.get('username') || 'Dark_Emi_').replace('@', '').trim()

  try {
    console.log(`🔍 Scraping direct Twitter pour @${username}`)
    
    // URL du profil Twitter
    const profileUrl = `https://twitter.com/${username}`
    
    const response = await axios.get(profileUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'gzip, deflate, br',
        'DNT': '1',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
      },
      timeout: 15000
    })

    const $ = cheerio.load(response.data)
    
    // Extraction des données du profil
    const name = $('h1[data-testid="UserName"]').text().trim() || 
                 $('div[data-testid="UserName"] h1').text().trim() ||
                 $('h1').first().text().trim()
    
    const bio = $('div[data-testid="UserDescription"]').text().trim() ||
                $('div[data-testid="UserBio"]').text().trim() ||
                $('div[dir="ltr"]').first().text().trim()
    
    const avatar = $('img[data-testid="UserAvatar-Image-"]').attr('src') ||
                   $('img[alt*="profile picture"]').attr('src') ||
                   $('img[alt*="Profile picture"]').attr('src')
    
    // Métriques (followers, following, etc.)
    const metrics = $('a[href*="/followers"] span').text().trim()
    const following = $('a[href*="/following"] span').text().trim()
    const tweets = $('a[href*="/media"] span').text().trim() || 
                   $('a[href*="/status"] span').text().trim()
    
    // Vérifié ?
    const verified = $('svg[data-testid="icon-verified"]').length > 0 ||
                     $('div[data-testid="icon-verified"]').length > 0 ||
                     $('span[data-testid="icon-verified"]').length > 0

    // Dernier tweet
    const lastTweet = $('div[data-testid="tweet"]').first()
    const lastTweetText = lastTweet.find('div[data-testid="tweetText"]').text().trim()
    const lastTweetDate = lastTweet.find('time').attr('datetime') || 
                         lastTweet.find('time').text().trim()

    const profileData = {
      id: `twitter_${username}`,
      username: username,
      name: name || username,
      description: bio || '',
      profile_image_url: avatar || '',
      verified: verified,
      public_metrics: {
        followers_count: parseNumber(metrics) || 0,
        following_count: parseNumber(following) || 0,
        tweet_count: parseNumber(tweets) || 0,
        listed_count: 0
      },
      last_tweet: {
        text: lastTweetText || '',
        date: lastTweetDate || '',
        url: `https://twitter.com/${username}/status/`
      },
      source: 'twitter_direct_scraping',
      scraped_at: new Date().toISOString()
    }

    console.log(`✅ Profil @${username} récupéré avec succès`)
    console.log(`📊 Données:`, JSON.stringify(profileData, null, 2))

    return NextResponse.json({
      success: true,
      message: `Profil @${username} récupéré avec succès`,
      data: profileData
    })

  } catch (error) {
    console.error(`❌ Erreur scraping pour @${username}:`, error)
    
    return NextResponse.json({
      success: false,
      error: `Impossible de récupérer le profil @${username}`,
      details: error instanceof Error ? error.message : 'Erreur inconnue'
    }, { status: 500 })
  }
}

function parseNumber(str: string): number {
  if (!str) return 0
  
  // Convertir K, M, B en nombres
  const cleanStr = str.replace(/[^\d.KMB]/g, '')
  
  if (cleanStr.includes('K')) {
    return Math.floor(parseFloat(cleanStr.replace('K', '')) * 1000)
  } else if (cleanStr.includes('M')) {
    return Math.floor(parseFloat(cleanStr.replace('M', '')) * 1000000)
  } else if (cleanStr.includes('B')) {
    return Math.floor(parseFloat(cleanStr.replace('B', '')) * 1000000000)
  }
  
  return parseInt(cleanStr) || 0
}

