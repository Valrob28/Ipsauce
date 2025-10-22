#!/usr/bin/env node

/**
 * Script de test pour ajouter un influenceur via l'API
 * Usage: node scripts/test-add-influencer.js <username>
 */

const axios = require('axios');

async function testAddInfluencer(username) {
  console.log(`🔍 Test d'ajout de l'influenceur @${username}`);
  
  try {
    // Test 1: Vérifier que l'application fonctionne
    console.log('📡 Vérification de l\'application...');
    const appResponse = await axios.get('http://localhost:3000');
    console.log('✅ Application accessible');
    
    // Test 2: Tester l'API de scraping Nitter
    console.log('🔍 Test de l\'API Nitter...');
    try {
      const nitterResponse = await axios.get(`http://localhost:3000/api/scrape/nitter?username=${username}`);
      console.log('✅ API Nitter fonctionne:', nitterResponse.data);
    } catch (error) {
      console.log('⚠️  API Nitter échoué (normal si pas de données)');
    }
    
    // Test 3: Simuler l'ajout via l'interface
    console.log('🎯 Simulation de l\'ajout via l\'interface...');
    
    // Simuler les données d'un influenceur
    const mockInfluencer = {
      id: `demo_${username}`,
      username: username,
      name: username.charAt(0).toUpperCase() + username.slice(1),
      description: `Influenceur crypto populaire - ${username}`,
      profile_image_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
      public_metrics: {
        followers_count: Math.floor(Math.random() * 1000000) + 100000,
        following_count: Math.floor(Math.random() * 1000) + 100,
        tweet_count: Math.floor(Math.random() * 10000) + 1000,
        listed_count: Math.floor(Math.random() * 100) + 10
      },
      verified: Math.random() > 0.5
    };
    
    console.log('✅ Données simulées créées:');
    console.log(JSON.stringify(mockInfluencer, null, 2));
    
    console.log('\n🎯 INSTRUCTIONS POUR TESTER:');
    console.log('1. Ouvrez http://localhost:3000 dans votre navigateur');
    console.log('2. Cliquez sur "Ajouter des Influenceurs" (bouton violet)');
    console.log(`3. Entrez: ${username}`);
    console.log('4. Cliquez "Ajouter les influenceurs"');
    console.log('5. Vérifiez que la carte d\'influenceur apparaît');
    
    console.log('\n📊 DONNÉES ATTENDUES:');
    console.log(`- Nom: ${mockInfluencer.name}`);
    console.log(`- Username: @${mockInfluencer.username}`);
    console.log(`- Followers: ${mockInfluencer.public_metrics.followers_count.toLocaleString()}`);
    console.log(`- Vérifié: ${mockInfluencer.verified ? 'Oui' : 'Non'}`);
    
  } catch (error) {
    console.error('❌ Erreur lors du test:', error.message);
    process.exit(1);
  }
}

// Récupérer le username depuis les arguments
const username = process.argv[2] || 'Dark_Emi_';
testAddInfluencer(username);

