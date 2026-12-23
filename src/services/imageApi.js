const WIKIMEDIA_API = 'https://commons.wikimedia.org/w/api.php';

function stripHtml(html = '') {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .trim();
}

function cleanTitle(fileTitle = '') {
  return fileTitle
    .replace(/^File:/i, '')
    .replace(/\.[a-zA-Z0-9]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Fetches real, high-resolution photos for any search query in the world
 * using the free Wikimedia Commons API (no API key required).
 */
export async function searchWorldPhotos(query, limit = 24, offset = 0) {
  const trimmed = query.trim();
  if (!trimmed) return { photos: [], hasMore: false };

  const params = new URLSearchParams({
    action: 'query',
    generator: 'search',
    gsrnamespace: '6', // File namespace
    gsrsearch: `${trimmed} filetype:bitmap`,
    gsrlimit: String(limit),
    gsroffset: String(offset),
    prop: 'imageinfo',
    iiprop: 'url|size|extmetadata|mime',
    iiurlwidth: '800',
    format: 'json',
    origin: '*',
  });

  const response = await fetch(`${WIKIMEDIA_API}?${params.toString()}`);
  if (!response.ok) {
    throw new Error('Failed to fetch images. Please try again.');
  }

  const data = await response.json();
  const pages = data?.query?.pages ? Object.values(data.query.pages) : [];

  const photos = pages
    .map((page) => {
      const info = page.imageinfo?.[0];
      if (!info) return null;

      const mime = info.mime || '';
      if (!mime.startsWith('image/jpeg') && !mime.startsWith('image/png') && !mime.startsWith('image/webp')) {
        return null;
      }

      // Skip tiny icons, maps, or very narrow banners
      if (!info.width || !info.height || info.width < 400 || info.height < 280) {
        return null;
      }

      const meta = info.extmetadata || {};
      const title = cleanTitle(meta.ObjectName?.value || page.title || 'Untitled');
      const description = stripHtml(meta.ImageDescription?.value || '');
      const author = stripHtml(meta.Artist?.value || 'Wikimedia Commons Contributor');
      const date = stripHtml(meta.DateTimeOriginal?.value || '');

      return {
        id: String(page.pageid),
        title,
        description,
        author: author.slice(0, 80),
        date: date.slice(0, 20),
        thumbUrl: info.thumburl || info.url,
        imageUrl: info.url,
        pageUrl: info.descriptionurl || info.url,
        width: info.width,
        height: info.height,
      };
    })
    .filter(Boolean);

  return {
    photos,
    hasMore: Boolean(data?.continue?.gsroffset),
    nextOffset: data?.continue?.gsroffset || offset + limit,
  };
}
