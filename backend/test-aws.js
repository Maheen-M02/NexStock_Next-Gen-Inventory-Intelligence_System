// ─────────────────────────────────────────────────────────
// Test AWS Transcribe Credentials  (test-aws.js)
// ─────────────────────────────────────────────────────────
// Quick script to verify your AWS credentials can connect
// to the Transcribe service.
// ─────────────────────────────────────────────────────────

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const { TranscribeStreamingClient } = require('@aws-sdk/client-transcribe-streaming');

console.log('🔑 Testing AWS credentials...\n');
console.log('   Region:     ', process.env.AWS_REGION);
console.log('   Access Key: ', process.env.AWS_ACCESS_KEY_ID?.slice(0, 8) + '********');
console.log('   Secret Key: ', process.env.AWS_SECRET_ACCESS_KEY ? '✅ Set' : '❌ Missing');
console.log('');

async function testCredentials() {
  try {
    // Create the Transcribe client — this doesn't call AWS yet
    const client = new TranscribeStreamingClient({
      region: process.env.AWS_REGION || 'ap-south-1',
      credentials: {
        accessKeyId:     process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      },
    });

    console.log('✅ TranscribeStreamingClient created successfully');

    // To actually verify the credentials talk to AWS, we use STS
    // (GetCallerIdentity) — the simplest possible AWS API call
    const { STSClient, GetCallerIdentityCommand } = require('@aws-sdk/client-sts');
    const stsClient = new STSClient({
      region: process.env.AWS_REGION || 'ap-south-1',
      credentials: {
        accessKeyId:     process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      },
    });

    const identity = await stsClient.send(new GetCallerIdentityCommand({}));
    console.log('✅ AWS credentials are VALID!\n');
    console.log('   Account ID: ', identity.Account);
    console.log('   User ARN:   ', identity.Arn);
    console.log('   User ID:    ', identity.UserId);
    console.log('\n🎉 You\'re all set to use AWS Transcribe!');

  } catch (err) {
    if (err.name === 'MODULE_NOT_FOUND' || err.code === 'MODULE_NOT_FOUND') {
      // STS not installed — fall back to basic check
      console.log('⚠️  @aws-sdk/client-sts not installed, skipping live check.');
      console.log('   Client was created OK — credentials format looks correct.');
      console.log('   They will be verified on first actual Transcribe call.\n');
    } else {
      console.error('❌ AWS credential test FAILED:\n');
      console.error('   Error:', err.name);
      console.error('   Message:', err.message);
      console.error('\n💡 Fix: Go to AWS Console → IAM → Users → Security Credentials');
      console.error('   and create a new Access Key, then paste it into .env');
    }
  }
}

testCredentials();
