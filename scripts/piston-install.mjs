// Installs the language runtimes CodeHive lessons need into a running Piston.
// Usage: node scripts/piston-install.mjs   (Piston must be up on PISTON_URL)
//
// Piston ships with no languages; each must be downloaded via its package API.
// We pick the newest available version of each language we care about.

const PISTON = process.env.PISTON_URL ?? 'http://localhost:2000'
// Note: C++ ships in the "gcc" package (its runtime exposes the "c++" language).
const WANTED = ['python', 'java', 'gcc', 'sqlite3', 'bash', 'typescript', 'node']

async function main() {
  console.log(`Piston: ${PISTON}`)

  const res = await fetch(`${PISTON}/api/v2/packages`)
  if (!res.ok) throw new Error(`Cannot reach Piston packages API (${res.status})`)
  const packages = await res.json()

  for (const lang of WANTED) {
    // Newest version available for this language.
    const versions = packages
      .filter((p) => p.language === lang)
      .map((p) => p.language_version)
      .sort(cmpSemver)
    const version = versions.at(-1)

    if (!version) {
      console.log(`  ⚠ ${lang}: no package available, skipping`)
      continue
    }

    process.stdout.write(`  • ${lang}@${version} ... `)
    const install = await fetch(`${PISTON}/api/v2/packages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language: lang, version }),
    })
    const body = await install.json().catch(() => ({}))
    const alreadyInstalled = body?.message === 'Already installed'
    console.log(install.ok || alreadyInstalled ? '✓' : `✗ ${JSON.stringify(body)}`)
  }

  console.log('Done.')
}

function cmpSemver(a, b) {
  const pa = a.split('.').map(Number)
  const pb = b.split('.').map(Number)
  for (let i = 0; i < 3; i++) {
    if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) - (pb[i] ?? 0)
  }
  return 0
}

main().catch((err) => {
  console.error(err.message)
  process.exit(1)
})
