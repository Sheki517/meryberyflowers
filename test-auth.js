// Quick test script to check if auth endpoints are working
// Run: node test-auth.js

const testUrls = [
  'http://localhost:3000/login',
  'http://localhost:3000/register',
  'http://localhost:3000/api/auth/providers',
  'http://localhost:3000/api/auth/session'
]

async function testUrl(url) {
  try {
    const response = await fetch(url)
    console.log(`${response.status} ${response.statusText} - ${url}`)
    if (response.ok) {
      const text = await response.text()
      if (text.length < 200) {
        console.log(`  Response: ${text.substring(0, 100)}...`)
      }
    }
  } catch (error) {
    console.log(`ERROR - ${url}: ${error.message}`)
  }
}

async function runTests() {
  console.log('Testing authentication endpoints...\n')
  for (const url of testUrls) {
    await testUrl(url)
    await new Promise(resolve => setTimeout(resolve, 500))
  }
}

runTests()
