import { NextResponse } from 'next/server'
import axios from 'axios'

const API_KEY = 'new1_8ecb178d99314f299146e0c57c03758d'
const RULES_ID = 'a30086a7bd0d4ee88832262fee90cc8c'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const username = (searchParams.get('username') || 'Dark_Emi_').replace('@', '').trim()

  try {
    console.log(`🔍 Test direct TwitterAPI.io pour @${username}`)
    console.log(`🔑 API Key: ${API_KEY.substring(0, 10)}...`)
    console.log(`📋 Rules ID: ${RULES_ID}`)

    // Test 1: Endpoint user/show
    const userShowUrl = `https://twitterapi.io/api/1.1/user/show.json`
    console.log(`🌐 URL: ${userShowUrl}`)
    
    const response = await axios.get(userShowUrl, {
      params: {
        screen_name: username,
        key: API_KEY,
        rules_id: RULES_ID
      },
      timeout: 15000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; CryptoVote/1.0)',
        'X-API-Key': API_KEY
      }
    })

    console.log(`📊 Status: ${response.status}`)
    console.log(`📋 Headers:`, response.headers)
    console.log(`📋 Data:`, JSON.stringify(response.data, null, 2))

    return NextResponse.json({
      success: true,
      message: `Test réussi pour @${username}`,
      status: response.status,
      data: response.data,
      api_key: API_KEY.substring(0, 10) + '...',
      rules_id: RULES_ID
    })

  } catch (error) {
    console.error(`❌ Erreur test direct:`, error)
    
    const errorDetails = {
      message: error instanceof Error ? error.message : 'Erreur inconnue',
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      url: error.config?.url,
      params: error.config?.params
    }

    return NextResponse.json({
      success: false,
      error: 'Test échoué',
      details: errorDetails,
      api_key: API_KEY.substring(0, 10) + '...',
      rules_id: RULES_ID
    }, { status: 500 })
  }
}

