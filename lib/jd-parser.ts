/**
 * Basic JD text cleaning and preparation before sending to AI.
 * Strips HTML, normalizes whitespace, trims to reasonable length.
 */
export function prepareJdText(raw: string): string {
  return raw
    // Strip HTML tags
    .replace(/<[^>]*>/g, ' ')
    // Decode common HTML entities
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&nbsp;/g, ' ')
    // Normalize whitespace
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/ {2,}/g, ' ')
    .trim()
    // Limit to ~3000 chars to control token usage
    .slice(0, 3000);
}

/**
 * Try to extract JD text from a URL using server-side fetch.
 * For most ATS platforms (Greenhouse, Lever, etc.), the HTML often
 * contains the JD in og:description or the main content area.
 */
export async function fetchJdFromUrl(url: string): Promise<string> {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const html = await response.text();

    // Try og:description meta tag first
    const ogMatch = html.match(
      /<meta[^>]+property="og:description"[^>]+content="([^"]*)"/
    );
    if (ogMatch?.[1]) {
      return ogMatch[1];
    }

    // Try job description schema
    const descriptionMatch = html.match(
      /<meta[^>]+name="description"[^>]+content="([^"]*)"/
    );
    if (descriptionMatch?.[1]) {
      return descriptionMatch[1];
    }

    // Fallback: strip tags from body text
    const bodyText = html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 5000);

    return bodyText;
  } catch (error) {
    throw new Error(
      `Failed to fetch JD from URL: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}
