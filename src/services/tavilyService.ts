/**
 * Tavily Web Research Service
 * Direct REST API calls to Tavily for company intelligence.
 * Docs: https://docs.tavily.com/docs/rest-api
 */

export interface TavilyResult {
  title: string;
  url: string;
  content: string;
  score: number;
}

export interface TavilyResponse {
  answer: string;
  results: TavilyResult[];
  query: string;
}

const TAVILY_API_URL = 'https://api.tavily.com/search';

/**
 * Research a company using Tavily's advanced search.
 * Returns a KI-generated summary + top sources with content.
 */
export async function researchCompany(
  apiKey: string,
  companyName: string
): Promise<TavilyResponse> {
  if (!apiKey || !apiKey.trim()) {
    throw new Error('Kein Tavily API Key hinterlegt. Bitte in Einstellungen → Integrationen eintragen.');
  }

  if (!companyName || !companyName.trim()) {
    throw new Error('Kein Firmenname angegeben.');
  }

  const query = `${companyName.trim()} Unternehmen Firma Produkte Services Standort News Strategie`;

  const response = await fetch(TAVILY_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: apiKey,
      query,
      search_depth: 'advanced',
      include_answer: true,
      max_results: 5,
      include_raw_content: false,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    if (response.status === 401 || response.status === 403) {
      throw new Error('Tavily API Key ungültig. Bitte prüfe den Key in den Einstellungen.');
    }
    if (response.status === 429) {
      throw new Error('Tavily Rate-Limit erreicht. Bitte warte einen Moment.');
    }
    throw new Error(`Tavily Fehler (${response.status}): ${errorText || 'Unbekannt'}`);
  }

  const data = await response.json();

  return {
    answer: data.answer || 'Keine Zusammenfassung verfügbar.',
    results: (data.results || []).map((r: any) => ({
      title: r.title || '',
      url: r.url || '',
      content: r.content || '',
      score: r.score || 0,
    })),
    query: data.query || query,
  };
}
