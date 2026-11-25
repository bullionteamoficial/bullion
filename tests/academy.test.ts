import assert from 'node:assert/strict'
import { test } from 'node:test'
import { guides } from '../lib/academy-content'
import { academyLanguages, academyMetadata, academyPath, academySitemap, academyStructuredData, getAcademyGuide, relatedGuides } from '../lib/academy'

for (const locale of academyLanguages) {
  test(`Academy ${locale} has seven guides with reciprocal language links and fixed content`, () => {
    const other = locale === 'es' ? 'en' : 'es'
    assert.equal(guides.length, 7)
    assert.equal(new Set(guides.map((guide) => guide[locale].slug)).size, 7)
    assert.deepEqual(academyMetadata(locale).robots, { index: false, follow: false })
    for (const guide of guides) {
      const translation = guide[locale]
      assert.equal(getAcademyGuide(locale, translation.slug), guide)
      const metadata = academyMetadata(locale, guide)
      assert.equal(new URL(String(metadata.alternates?.canonical)).pathname, academyPath(locale, guide))
      assert.equal(metadata.alternates?.languages?.[other], academyMetadata(other, guide).alternates?.canonical)
      assert.deepEqual(metadata.title, { absolute: translation.title })
      assert.equal(metadata.description, translation.description)
      assert.deepEqual(metadata.robots, { index: false, follow: false })
      assert.equal(metadata.openGraph && 'type' in metadata.openGraph && metadata.openGraph.type, 'article')
      assert.equal(translation.sections.length, guide.id === '03' ? 4 : 3)
      assert.ok(guide.sources.length >= 2 && guide.sources.every((url) => new URL(url).protocol === 'https:'))
      assert.equal(new Set(relatedGuides(guide).map((entry) => entry.id)).size, 2)
      assert.ok(relatedGuides(guide).every((entry) => entry.id !== guide.id))
      assert.deepEqual(academyStructuredData(locale, guide)['@graph'].map((node) => node['@type']), ['Article', 'BreadcrumbList'])
    }
  })
}

test('Academy does not accept unknown or cross-language slugs and is excluded from indexing', () => {
  assert.equal(getAcademyGuide('es', 'crypto-mining'), undefined)
  assert.equal(getAcademyGuide('en', 'mineria-criptomonedas'), undefined)
  assert.equal(getAcademyGuide('es', 'unknown'), undefined)
  assert.deepEqual(academySitemap(), [])
})
