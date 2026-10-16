// Zero-dependency tracked-file secret guard. Never prints secret values.
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean)
const patterns = [
  { name: 'Supabase service-role key', re: /(?:SUPABASE_SERVICE_ROLE_KEY|SUPABASE_SECRET_KEY)\s*[:=]\s*['"]?(?!\s*(?:your-|example|placeholder|\$|process\.env))[A-Za-z0-9_.-]{25,}/i },
  { name: 'Private key', re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: 'GitHub access token', re: /gh[pousr]_[A-Za-z0-9_]{30,}/ },
  { name: 'Stripe live secret key', re: /sk_live_[A-Za-z0-9]{20,}/ },
  { name: 'Supabase JWT', re: /eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]{20,}/ },
]
const bad = []
for (const file of files) {
  if (/\.(?:png|jpg|jpeg|webp|ico|woff2?|lock)$/.test(file)) continue
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) continue
  if (fs.statSync(file).size > 1024 * 1024) continue
  const content = fs.readFileSync(file, 'utf8')
  for (const pattern of patterns) {
    if (pattern.re.test(content)) bad.push(`${file}: ${pattern.name}`)
  }
}
if (bad.length) {
  console.error('Potential secrets in tracked files (values redacted):\n' + bad.join('\n'))
  process.exitCode = 1
} else {
  console.log('Tracked-file secret patterns: no matches')
}
