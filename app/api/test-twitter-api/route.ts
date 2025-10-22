import { NextResponse } from 'next/server'
import { twitterAPIService } from '@/lib/twitter-api-io'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const username = (searchParams.get('username') || 'elonmusk').replace('@', '').trim()

  try {
    console.log(`🔍 Test TwitterAPI.io pour @${username}`)
    
    const user = await twitterAPIService.getUserWithLastTweet(username)
    
    if (!user) {
      return NextResponse.json({ 
        error: `Profil @${username} non trouvé`,
        success: false 
      }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      message: `Profil @${username} récupéré avec succès via TwitterAPI.io`,
      data: user,
      api_used: 'TwitterAPI.io',
      cost_info: '~$0.15/1000 profiles (100x moins cher que API officielle)'
    })

  } catch (error) {
    console.error('Erreur test TwitterAPI.io:', error)
    return NextResponse.json({ 
      error: 'Erreur lors du test de l\'API',
      details: error instanceof Error ? error.message : 'Erreur inconnue',
      success: false 
    }, { status: 500 })
  }
}

