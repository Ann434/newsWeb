const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '..', 'data', 'news.json');
const raw = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

const SITE_URL = (
  process.env.SITE_URL ||
  process.env.RENDER_EXTERNAL_URL ||
  raw.site.url ||
  'http://localhost:3000'
).replace(/\/$/, '');

raw.site.url = SITE_URL;

function stripHtml(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasEmbed(html) {
  return /<iframe/i.test(html || '');
}

function sanitizeContent(html) {
  if (!html) return '';
  // Keep iframes (YouTube), strip redirect scripts
  return String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '');
}

function formatDate(iso) {
  try {
    return new Intl.DateTimeFormat('ar', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(iso.replace(' ', 'T')));
  } catch {
    return iso;
  }
}

function getAllNews() {
  return raw.news.map((n) => ({
    ...n,
    plainContent: stripHtml(n.content),
    hasEmbed: hasEmbed(n.content),
    safeContent: sanitizeContent(n.content),
    formattedDate: formatDate(n.createdDateTime),
    categoryName: categoryName(n.category),
    canonical: `${raw.site.url}/article/${n.slug}`
  }));
}

function categoryName(slug) {
  const cat = raw.categories.find((c) => c.slug === slug);
  return cat ? cat.name : 'أخبار';
}

function getNewsBySlug(slug) {
  return getAllNews().find((n) => n.slug === slug || `news-${n.newsID}` === slug);
}

function getNewsById(id) {
  return getAllNews().find((n) => n.newsID === Number(id));
}

function getByCategory(slug, limit = 40) {
  return getAllNews().filter((n) => n.category === slug).slice(0, limit);
}

function searchNews(q, limit = 40) {
  const query = String(q || '').trim().toLowerCase();
  if (!query) return [];
  return getAllNews()
    .filter(
      (n) =>
        n.headLineTitle.toLowerCase().includes(query) ||
        (n.siteName && n.siteName.toLowerCase().includes(query))
    )
    .slice(0, limit);
}

function getRelated(article, limit = 4) {
  return getAllNews()
    .filter((n) => n.newsID !== article.newsID && n.category === article.category)
    .slice(0, limit);
}

function getFeatured(limit = 5) {
  return getAllNews().slice(0, limit);
}

function getLatest(limit = 24, offset = 0) {
  return getAllNews().slice(offset, offset + limit);
}

module.exports = {
  site: raw.site,
  categories: raw.categories,
  countries: raw.countries,
  getAllNews,
  getNewsBySlug,
  getNewsById,
  getByCategory,
  searchNews,
  getRelated,
  getFeatured,
  getLatest,
  categoryName,
  stripHtml
};
