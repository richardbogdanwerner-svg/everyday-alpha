const TTS_CHUNK_LIMIT = 220;

/**
 * Splits text into sentence-sized chunks. Long paragraphs are cut on commas or
 * spaces. Some browsers stop talking after a few hundred characters, so short
 * chunks keep long texts complete.
 */
export function splitForSpeech(text: string, limit = TTS_CHUNK_LIMIT): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const sentences = clean.match(/[^.!?]+[.!?]*/g) ?? [clean];
  const chunks: string[] = [];
  for (const sentence of sentences) {
    let rest = sentence.trim();
    while (rest.length > limit) {
      let cut = rest.lastIndexOf(",", limit);
      if (cut < limit * 0.25) cut = rest.lastIndexOf(" ", limit);
      if (cut < limit * 0.15) cut = limit;
      chunks.push(rest.slice(0, cut + 1).trim());
      rest = rest.slice(cut + 1).trim();
    }
    if (rest) chunks.push(rest);
  }
  return chunks.length > 0 ? chunks : [clean];
}
