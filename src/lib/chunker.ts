/**
 * The text splitter Cognexa uses (LangChain's RecursiveCharacterTextSplitter with the
 * separators from backend/rag/chunking.py), ported so it can run in the browser.
 */
const SEPARATORS = ['\n\n', '\n', '. ', ', ', ' ', ''];

function merge(parts: string[], size: number, overlap: number): string[] {
  const chunks: string[] = [];
  const current: string[] = [];
  let total = 0;
  const flush = () => {
    const text = current.join('').trim();
    if (text) chunks.push(text);
  };
  for (const part of parts) {
    if (total + part.length > size && current.length) {
      flush();
      while (total > overlap || (total + part.length > size && total > 0)) total -= current.shift()!.length;
    }
    current.push(part);
    total += part.length;
  }
  flush();
  return chunks;
}

export function splitText(text: string, size: number, overlap: number, separators = SEPARATORS): string[] {
  const at = separators.findIndex((s) => s === '' || text.includes(s));
  const separator = separators[at];
  const rest = separators.slice(at + 1);
  const parts = separator === ''
    ? [...text]
    : text.split(separator).map((s, i) => (i ? separator + s : s)).filter(Boolean);

  const chunks: string[] = [];
  let small: string[] = [];
  const flush = () => {
    if (small.length) chunks.push(...merge(small, size, overlap));
    small = [];
  };
  for (const part of parts) {
    if (part.length < size) small.push(part);
    else {
      flush();
      chunks.push(...(rest.length ? splitText(part, size, overlap, rest) : [part]));
    }
  }
  flush();
  return chunks;
}

/** Where each chunk sits in the source text. */
export function locate(text: string, chunks: string[]) {
  let from = 0;
  return chunks.map((chunk) => {
    const start = text.indexOf(chunk, from);
    from = start + 1;
    return { start, end: start + chunk.length };
  });
}
