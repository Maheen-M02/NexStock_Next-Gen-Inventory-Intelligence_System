// ─────────────────────────────────────────────────────────
// Test AWS Credentials
// ─────────────────────────────────────────────────────────

require('dotenv').config();
const { STSClient, GetCallerIdentityCommand } = require('@aws-sdk/client-sts');

console.log('🔐 Testing AWS Credentials...\n');

console.log('Environment variables:');
console.log('AWS_REGION:', process.env.AWS_REGION);
console.log('AWS_ACCESS_KEY_ID:', process.env.AWS_ACCESS_KEY_ID ? `${process.env.AWS_ACCESS_KEY_ID.substring(0, 8)}...` : 'NOT SET');
console.log('AWS_SECRET_ACCESS_KEY:', process.env.AWS_SECRET_ACCESS_KEY ? `${process.env.AWS_SECRET_ACCESS_KEY.substring(0, 8)}...` : 'NOT SET');
console.log('');

const stsClient = new STSClient({
  region: process.env.AWS_REGION || 'ap-south-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

async function testCredentials() {
  try {
    console.log('📡 Testing credentials with AWS STS...');
    const command = new GetCallerIdentityCommand({});
    const response = await stsClient.send(command);
    
    console.log('✅ AWS Credentials are valid!');
    console.log('Account ID:', response.Account);
    console.log('User ARN:', response.Arn);
    console.log('User ID:', response.UserId);
    
  } catch (err) {
    console.error('❌ AWS Credentials test failed:');
    console.error('Error message:', err.message);
    console.error('Error code:', err.code);
    
    if (err.code === 'InvalidUserID.NotFound' || err.code === 'SignatureDoesNotMatch') {
      console.log('\n💡 Invalid credentials. Please check:');
      console.log('1. AWS_ACCESS_KEY_ID is correct');
      console.log('2. AWS_SECRET_ACCESS_KEY is correct');
      console.log('3. The IAM user exists and is active');
    } else if (err.code === 'UnrecognizedClientException') {
      console.log('\n💡 Credentials format issue. Please verify:');
      console.log('1. No extra spaces in .env file');
      console.log('2. No quotes around the values');
      console.log('3. Credentials are properly formatted');
    }
  }
}

testCredentials();