// ─────────────────────────────────────────────────────────
// Voice Quality Test Script
// ─────────────────────────────────────────────────────────
// Run this to test your AWS voice setup and get optimization tips
// ─────────────────────────────────────────────────────────

const http = require('http');

console.log('🎤 Voice Quality Test Starting...\n');

// Test 1: Check voice configuration
function testVoiceConfig() {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/voice/config',
        method: 'GET',
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          if (res.statusCode === 200) {
            const config = JSON.parse(body);
            console.log('✅ Voice Configuration:');
            console.log(`   Region: ${config.region}`);
            console.log(`   Custom Vocabulary: ${config.customVocabulary.status}`);
            console.log(`   Sample Rate: ${config.transcribeSettings.sampleRate}Hz`);
            console.log('');
            
            console.log('💡 Optimization Tips:');
            config.tips.forEach((tip, i) => {
              console.log(`   ${i + 1}. ${tip}`);
            });
            console.log('');
            resolve(config);
          } else {
            reject(new Error(`Config check failed: ${res.statusCode}`));
          }
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

// Test 2: Test sample commands
function testSampleCommands() {
  const testCommands = [
    'test microphone',
    'show summary',
    'add 50 steel pipes',
    'how many cement bags do we have',
    'show low stock',
  ];

  console.log('🧪 Testing Sample Commands:');
  
  return Promise.all(
    testCommands.map((cmd, i) => {
      return new Promise((resolve) => {
        const data = JSON.stringify({ text: cmd });
        
        const req = http.request(
          {
            hostname: 'localhost',
            port: 5000,
            path: '/voice/command',
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Content-Length': data.length,
            },
          },
          (res) => {
            let body = '';
            res.on('data', (chunk) => (body += chunk));
            res.on('end', () => {
              try {
                const result = JSON.parse(body);
                const status = result.command?.action !== 'unknown' ? '✅' : '❌';
                console.log(`   ${i + 1}. "${cmd}" → ${status} ${result.command?.action || 'unknown'}`);
                resolve(result);
              } catch (err) {
                console.log(`   ${i + 1}. "${cmd}" → ❌ Parse error`);
                resolve(null);
              }
            });
          }
        );
        req.on('error', () => {
          console.log(`   ${i + 1}. "${cmd}" → ❌ Connection error`);
          resolve(null);
        });
        req.write(data);
        req.end();
      });
    })
  );
}

// Run all tests
async function runTests() {
  try {
    await testVoiceConfig();
    await testSampleCommands();
    
    console.log('\n🎯 Voice Quality Test Complete!');
    console.log('\nNext Steps:');
    console.log('1. Start your frontend: cd frontend && npm run dev');
    console.log('2. Test voice commands using the microphone button');
    console.log('3. Try saying "test microphone" to verify audio quality');
    console.log('4. Speak clearly and avoid background noise for best results');
    
  } catch (err) {
    console.error('❌ Test failed:', err.message);
    console.log('\nTroubleshooting:');
    console.log('1. Make sure your backend server is running (npm start)');
    console.log('2. Check your .env file has AWS credentials configured');
    console.log('3. Verify your AWS region supports Transcribe streaming');
  }
}

runTests();