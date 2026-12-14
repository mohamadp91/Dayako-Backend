import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('../src/common/i18n/', import.meta.url)
const locales = ['en', 'fa']
const namespaces = readdirSync(new URL('en/', root)).filter((name) => name.endsWith('.json'))
const failures = []

function flatten(value, prefix = '') {
  return Object.fromEntries(
    Object.entries(value).flatMap(([key, child]) => {
      const path = prefix ? `${prefix}.${key}` : key
      return child && typeof child === 'object' && !Array.isArray(child)
        ? Object.entries(flatten(child, path))
        : [[path, typeof child]]
    }),
  )
}

for (const namespace of namespaces) {
  const dictionaries = Object.fromEntries(
    locales.map((locale) => [
      locale,
      JSON.parse(readFileSync(join(root.pathname, locale, namespace), 'utf8')),
    ]),
  )
  const reference = flatten(dictionaries.en)
  for (const locale of locales.slice(1)) {
    const candidate = flatten(dictionaries[locale])
    for (const key of Object.keys(reference))
      if (!(key in candidate)) failures.push(`${locale}/${namespace}: missing ${key}`)
    for (const key of Object.keys(candidate))
      if (!(key in reference)) failures.push(`${locale}/${namespace}: unexpected ${key}`)
  }
}

if (failures.length) {
  process.stderr.write(`${failures.join('\n')}\n`)
  process.exit(1)
}
process.stdout.write(
  `i18n dictionaries are structurally aligned (${namespaces.length} namespaces, ${locales.length} locales).\n`,
)
