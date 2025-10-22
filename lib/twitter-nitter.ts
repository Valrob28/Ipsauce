import axios from 'axios'

export async function fetchUserFromNitter(username: string) {
  const url = `/api/scrape/nitter?username=${encodeURIComponent(username)}`
  const res = await axios.get(url, { timeout: 10000 })
  return res.data
}




