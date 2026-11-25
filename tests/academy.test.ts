import assert from 'node:assert/strict'
import { test } from 'node:test'
import { guides } from '../lib/academy-content'
import robots from '../app/robots'
import sitemap from '../app/sitemap'
import { academyLanguages, academyMetadata, academyPath, academyStructuredData, getAcademyGuide, relatedGuides } from '../lib/academy'
import { SITE_URL } from '../lib/site'

for (const locale of academyLanguages) {
  test(`Academy ${locale} has seven guides with reciprocal language links and fixed content`, () => {
    const other = locale === 'es' ? 'en' : 'es'
    assert.equal(guides.length, 7)
    assert.equal(new Set(guides.map((guide) => guide[locale].slug)).size, 7)
    for (const guide of guides) {
      const translation = guide[locale]
      assert.equal(getAcademyGuide(locale, translation.slug), guide)
      const metadata = academyMetadata(locale, guide)
      assert.equal(new URL(String(metadata.alternates?.canonical)).pathname, academyPath(locale, guide))
      assert.equal(metadata.alternates?.languages?.[other], academyMetadata(other, guide).alternates?.canonical)
      assert.deepEqual(metadata.title, { absolute: translation.title })
      assert.equal(metadata.description, translation.description)
      assert.equal(metadata.openGraph && 'type' in metadata.openGraph && metadata.openGraph.type, 'article')
      assert.equal(translation.sections.length, guide.id === '03' ? 4 : 3)
      assert.ok(guide.sources.length >= 2 && guide.sources.every((url) => new URL(url).protocol === 'https:'))
      assert.equal(new Set(relatedGuides(guide).map((entry) => entry.id)).size, 2)
      assert.ok(relatedGuides(guide).every((entry) => entry.id !== guide.id))
      assert.deepEqual(academyStructuredData(locale, guide)['@graph'].map((node) => node['@type']), ['Article', 'BreadcrumbList'])
    }
  })
}

test('Academy does not accept unknown or cross-language slugs', () => {
  assert.equal(getAcademyGuide('es', 'crypto-mining'), undefined)
  assert.equal(getAcademyGuide('en', 'mineria-criptomonedas'), undefined)
  assert.equal(getAcademyGuide('es', 'unknown'), undefined)
})

for (const environment of ['production', 'preview', 'development', undefined]) {
  test(`Academy indexing and sitemap agree in ${environment ?? 'an unset environment'}`, (t) => {
    const original = process.env.VERCEL_ENV
    t.after(() => {
      if (original === undefined) delete process.env.VERCEL_ENV
      else process.env.VERCEL_ENV = original
    })
    if (environment === undefined) delete process.env.VERCEL_ENV
    else process.env.VERCEL_ENV = environment

    const indexable = environment === 'production'
    const academyEntries = sitemap().filter(({ url }) => new URL(url).pathname.startsWith('/academy/'))
    assert.equal(academyEntries.length, indexable ? 16 : 0)
    assert.equal(new Set(academyEntries.map(({ url }) => url)).size, academyEntries.length)
    const entriesByUrl = new Map(academyEntries.map((entry) => [entry.url, entry]))

    const crawlRules = robots()
    assert.ok(!Array.isArray(crawlRules.rules))
    const disallowedPaths = [crawlRules.rules.disallow ?? []].flat()
    if (indexable) {
      assert.equal(crawlRules.sitemap, `${SITE_URL}/sitemap.xml`)
      assert.equal(crawlRules.rules.userAgent, '*')
      assert.equal(crawlRules.rules.allow, '/')
    } else {
      assert.deepEqual(crawlRules, { rules: { userAgent: '*', disallow: '/' } })
    }

    for (const guide of [undefined, ...guides]) {
      const alternates = Object.fromEntries(academyLanguages.map((lang) => [lang, `${SITE_URL}${academyPath(lang, guide)}`]))
      for (const lang of academyLanguages) {
        const expectedUrl = alternates[lang]
        const metadata = academyMetadata(lang, guide)
        assert.deepEqual(metadata.robots, { index: indexable, follow: indexable })
        assert.deepEqual(metadata.alternates, { canonical: expectedUrl, languages: alternates })
        if (indexable) {
          assert.deepEqual(entriesByUrl.get(expectedUrl), { url: expectedUrl, alternates: { languages: alternates } })
          assert.ok(!disallowedPaths.some((path) => academyPath(lang, guide).startsWith(path)))
        }
      }
    }
  })
}
