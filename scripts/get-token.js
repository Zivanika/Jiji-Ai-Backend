/**
 * Script to get a Supabase Auth token for testing
 * 
 * Usage:
 *   node scripts/get-token.js <email> <password>
 * 
 * Example:
 *   node scripts/get-token.js user@example.com mypassword123
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Error: Missing Supabase environment variables');
  console.error('Make sure SUPABASE_URL and SUPABASE_ANON_KEY are set in your .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function getToken(email, password) {
  try {
    console.log(`\nAttempting to sign in as: ${email}...\n`);
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error('❌ Error signing in:', error.message);
      
      // If user doesn't exist, try to sign up
      if (error.message.includes('Invalid login credentials')) {
        console.log('\nUser not found. Attempting to sign up...\n');
        
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });

        if (signUpError) {
          console.error('❌ Error signing up:', signUpError.message);
          process.exit(1);
        }

        if (signUpData.session) {
          console.log('✅ User created and signed in successfully!\n');
          console.log('📋 Access Token:');
          console.log(signUpData.session.access_token);
          console.log('\n📋 Refresh Token:');
          console.log(signUpData.session.refresh_token);
          console.log('\n💡 Use this token in your API requests:');
          console.log(`Authorization: Bearer ${signUpData.session.access_token}\n`);
        } else {
          console.log('✅ User created! Please check your email to confirm your account.');
          console.log('After confirming, run this script again to sign in.\n');
        }
        return;
      }
      
      process.exit(1);
    }

    if (!data.session) {
      console.error('❌ No session returned');
      process.exit(1);
    }

    console.log('✅ Signed in successfully!\n');
    console.log('📋 Access Token:');
    console.log(data.session.access_token);
    console.log('\n📋 Refresh Token:');
    console.log(data.session.refresh_token);
    console.log('\n💡 Use this token in your API requests:');
    console.log(`Authorization: Bearer ${data.session.access_token}\n`);
    
    console.log('📝 Example curl command:');
    console.log(`curl -X POST http://localhost:8000/api/ask-jiji \\`);
    console.log(`  -H "Content-Type: application/json" \\`);
    console.log(`  -H "Authorization: Bearer ${data.session.access_token}" \\`);
    console.log(`  -d '{"query": "What is RAG?"}'\n`);

  } catch (error) {
    console.error('❌ Unexpected error:', error);
    process.exit(1);
  }
}

// Get email and password from command line arguments
const email = process.argv[2];
const password = process.argv[3];

if (!email || !password) {
  console.error('Usage: node scripts/get-token.js <email> <password>');
  console.error('\nExample:');
  console.error('  node scripts/get-token.js user@example.com mypassword123\n');
  process.exit(1);
}

getToken(email, password);
