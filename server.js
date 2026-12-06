const path = require('path');
const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const data = require('./lib/data');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
  })
);
app.use(morgan('dev'));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(
  express.static(path.join(__dirname, 'public'), {
    maxAge: process.env.NODE_ENV === 'production' ? '7d' : 0
  })
);

app.use((req, res, next) => {
  res.locals.site = data.site;
  res.locals.categories = data.categories;
  res.locals.countries = data.countries;
  res.locals.currentPath = req.path;
  res.locals.year = new Date().getFullYear();
  next();
});

function seoDefaults(overrides = {}) {
  const site = data.site;
  return {
    title: overrides.title || `${site.name} | ${site.tagline}`,
    description: overrides.description || site.description,
    canonical: overrides.canonical || site.url,
    image: overrides.image || `${site.url}/images/og-default.svg`,
    type: overrides.type || 'website',
    publishedTime: overrides.publishedTime || null,
    modifiedTime: overrides.modifiedTime || null,
    keywords: overrides.keywords || 'أخبار عربية, أخبار اليوم, سياسة, اقتصاد, رياضة, نبض العرب',
    noindex: overrides.noindex || false,
    jsonLd: overrides.jsonLd || null
  };
}

app.get('/', (req, res) => {
  const featured = data.getFeatured(5);
  const latest = data.getLatest(18, 5);
  const byCategory = data.categories.map((cat) => ({
    ...cat,
    items: data.getByCategory(cat.slug, 4)
  }));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: data.site.name,
    url: data.site.url,
    description: data.site.description,
    inLanguage: 'ar',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${data.site.url}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string'
    }
  };

  res.render('home', {
    featured,
    latest,
    byCategory,
    seo: seoDefaults({
      title: `${data.site.name} | أخبار عربية عاجلة`,
      canonical: data.site.url + '/',
      jsonLd
    })
  });
});

app.get('/category/:slug', (req, res) => {
  const cat = data.categories.find((c) => c.slug === req.params.slug);
  if (!cat) {
    return res.status(404).render('404', {
      seo: seoDefaults({ title: `الصفحة غير موجودة | ${data.site.name}`, noindex: true })
    });
  }

  const articles = data.getByCategory(cat.slug, 40);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: cat.name,
    url: `${data.site.url}/category/${cat.slug}`,
    isPartOf: { '@type': 'WebSite', name: data.site.name, url: data.site.url }
  };

  res.render('category', {
    cat,
    articles,
    seo: seoDefaults({
      title: `${cat.name} | ${data.site.name}`,
      description: `أحدث أخبار ${cat.name} بالعربية على ${data.site.name}`,
      canonical: `${data.site.url}/category/${cat.slug}`,
      keywords: `${cat.name}, أخبار ${cat.name}, ${data.site.name}`,
      jsonLd
    })
  });
});

app.get('/article/:slug', (req, res) => {
  const article = data.getNewsBySlug(req.params.slug);
  if (!article) {
    return res.status(404).render('404', {
      seo: seoDefaults({ title: `الصفحة غير موجودة | ${data.site.name}`, noindex: true })
    });
  }

  const related = data.getRelated(article, 4);
  const description =
    article.plainContent.slice(0, 155) ||
    article.headLineTitle.slice(0, 155);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.headLineTitle,
    image: [article.headLineImage],
    datePublished: article.createdDateTime.replace(' ', 'T') + '+00:00',
    dateModified: article.createdDateTime.replace(' ', 'T') + '+00:00',
    author: {
      '@type': 'Organization',
      name: article.siteName || data.site.name
    },
    publisher: {
      '@type': 'Organization',
      name: data.site.name,
      logo: {
        '@type': 'ImageObject',
        url: `${data.site.url}/images/logo.svg`
      }
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': article.canonical
    },
    description,
    inLanguage: 'ar'
  };

  res.render('article', {
    article,
    related,
    seo: seoDefaults({
      title: `${article.headLineTitle} | ${data.site.name}`,
      description,
      canonical: article.canonical,
      image: article.headLineImage,
      type: 'article',
      publishedTime: article.createdDateTime.replace(' ', 'T') + '+00:00',
      modifiedTime: article.createdDateTime.replace(' ', 'T') + '+00:00',
      keywords: `${article.categoryName}, ${article.siteName}, أخبار`,
      jsonLd
    })
  });
});

app.get('/search', (req, res) => {
  const q = String(req.query.q || '').trim();
  const results = q ? data.searchNews(q, 40) : [];

  res.render('search', {
    q,
    results,
    seo: seoDefaults({
      title: q ? `نتائج البحث عن «${q}» | ${data.site.name}` : `بحث | ${data.site.name}`,
      description: q
        ? `نتائج البحث عن ${q} في موقع ${data.site.name}`
        : `ابحث في أخبار ${data.site.name}`,
      canonical: `${data.site.url}/search`,
      noindex: true
    })
  });
});

app.get('/about', (req, res) => {
  res.render('about', {
    seo: seoDefaults({
      title: `من نحن | ${data.site.name}`,
      description: `تعرّف على ${data.site.name} ورؤيتنا في تقديم الأخبار العربية بوضوح وسرعة.`,
      canonical: `${data.site.url}/about`
    })
  });
});

app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /search',
      `Sitemap: ${data.site.url}/sitemap.xml`,
      ''
    ].join('\n')
  );
});

app.get('/sitemap.xml', (req, res) => {
  const news = data.getAllNews();
  const urls = [
    { loc: `${data.site.url}/`, priority: '1.0', changefreq: 'hourly' },
    { loc: `${data.site.url}/about`, priority: '0.4', changefreq: 'monthly' },
    ...data.categories.map((c) => ({
      loc: `${data.site.url}/category/${c.slug}`,
      priority: '0.8',
      changefreq: 'hourly'
    })),
    ...news.map((n) => ({
      loc: n.canonical,
      priority: '0.7',
      changefreq: 'daily',
      lastmod: n.createdDateTime.slice(0, 10)
    }))
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    ${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  res.type('application/xml').send(xml);
});

app.get('/api/news', (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 20, 50);
  const offset = Number(req.query.offset) || 0;
  const category = req.query.category;
  let items = category ? data.getByCategory(category, 200) : data.getLatest(200);
  items = items.slice(offset, offset + limit).map((n) => ({
    id: n.newsID,
    slug: n.slug,
    title: n.headLineTitle,
    image: n.headLineImage,
    date: n.createdDateTime,
    category: n.category,
    categoryName: n.categoryName,
    siteName: n.siteName,
    url: `/article/${n.slug}`
  }));
  res.json({ ok: true, count: items.length, items });
});

app.use((req, res) => {
  res.status(404).render('404', {
    seo: seoDefaults({ title: `الصفحة غير موجودة | ${data.site.name}`, noindex: true })
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send('حدث خطأ في الخادم');
});

app.listen(PORT, () => {
  console.log(`نبض العرب يعمل على ${data.site.url} (المنفذ ${PORT})`);
});
