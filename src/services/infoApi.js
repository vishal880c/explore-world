/**
 * Fetches a detailed summary (what it is, origin, history) for any searched
 * place, food, tradition, festival, or country using the free Wikipedia API
 * in either English ('en') or Hindi ('hi').
 */
export async function fetchTopicDetails(query, lang = 'en') {
  const trimmed = query.trim();
  if (!trimmed) return null;

  const wikiBase =
    lang === 'hi'
      ? 'https://hi.wikipedia.org'
      : 'https://en.wikipedia.org';

  try {
    // 1. First search for the best matching Wikipedia article title
    const searchParams = new URLSearchParams({
      action: 'query',
      list: 'search',
      srsearch: trimmed,
      srlimit: '1',
      format: 'json',
      origin: '*',
    });

    const searchRes = await fetch(`${wikiBase}/w/api.php?${searchParams.toString()}`);
    if (!searchRes.ok) return null;

    const searchData = await searchRes.json();
    const topTitle = searchData?.query?.search?.[0]?.title;
    if (!topTitle) return null;

    // 2. Fetch the rich REST summary for that article
    const summaryRes = await fetch(
      `${wikiBase}/api/rest_v1/page/summary/${encodeURIComponent(topTitle)}`
    );
    if (!summaryRes.ok) return null;

    const summary = await summaryRes.json();
    if (!summary?.extract || summary.type === 'disambiguation') return null;

    return {
      title: summary.title || topTitle,
      description: summary.description || '',
      extract: summary.extract,
      thumbnail: summary.thumbnail?.source || null,
      articleUrl:
        summary.content_urls?.desktop?.page ||
        `${wikiBase}/wiki/${encodeURIComponent(topTitle)}`,
      lang,
    };
  } catch {
    return null;
  }
}
