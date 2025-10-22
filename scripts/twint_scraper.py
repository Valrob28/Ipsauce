#!/usr/bin/env python3
"""
Script Twint pour récupérer les données de profil Twitter
Usage: python3 scripts/twint_scraper.py <username>
"""

import sys
import json
import twint
import asyncio
from datetime import datetime

def get_user_profile(username):
    """Récupère les données de profil d'un utilisateur Twitter avec Twint"""
    
    # Configuration Twint
    c = twint.Config()
    c.Username = username
    c.Store_object = True
    c.Hide_output = True
    c.Pandas = False
    
    try:
        # Récupération du profil (sans await)
        twint.run.Lookup(c)
        
        if not twint.output.users_list:
            return None
            
        user = twint.output.users_list[0]
        
        # Formatage des données
        profile_data = {
            "id": str(user.id),
            "username": user.username,
            "name": user.name,
            "description": user.bio or "",
            "profile_image_url": user.avatar or "",
            "verified": user.verified,
            "public_metrics": {
                "followers_count": user.followers,
                "following_count": user.following,
                "tweet_count": user.tweets,
                "listed_count": 0
            },
            "source": "twint",
            "scraped_at": datetime.now().isoformat()
        }
        
        return profile_data
        
    except Exception as e:
        print(f"Erreur Twint pour @{username}: {e}", file=sys.stderr)
        return None

def get_user_tweets(username, limit=5):
    """Récupère les derniers tweets d'un utilisateur"""
    
    c = twint.Config()
    c.Username = username
    c.Limit = limit
    c.Store_object = True
    c.Hide_output = True
    c.Pandas = False
    
    try:
        twint.run.Search(c)
        
        tweets = []
        for tweet in twint.output.tweets_list:
            tweets.append({
                "id": str(tweet.id),
                "text": tweet.tweet,
                "date": tweet.datestamp,
                "time": tweet.timestamp,
                "url": f"https://twitter.com/{username}/status/{tweet.id}"
            })
            
        return tweets
        
    except Exception as e:
        print(f"Erreur récupération tweets pour @{username}: {e}", file=sys.stderr)
        return []

def main():
    if len(sys.argv) < 2:
        print("Usage: python3 scripts/twint_scraper.py <username>")
        sys.exit(1)
    
    username = sys.argv[1].replace('@', '')
    
    print(f"🔍 Récupération du profil @{username} avec Twint...")
    
    # Récupération du profil
    profile = get_user_profile(username)
    
    if not profile:
        print(f"❌ Profil @{username} non trouvé")
        sys.exit(1)
    
    # Récupération des derniers tweets
    tweets = get_user_tweets(username, 3)
    if tweets:
        profile["last_tweet"] = tweets[0]
        profile["recent_tweets"] = tweets
    
    # Affichage du résultat
    print(json.dumps(profile, indent=2, ensure_ascii=False))

if __name__ == "__main__":
    main()
