const ALLOWED_TAGS = new Set(['P', 'BR', 'B', 'STRONG', 'I', 'EM', 'U', 'BLOCKQUOTE', 'DIV', 'SPAN']);
const ALLOWED_ALIGNS = new Set(['left', 'center', 'right', 'justify']);

/**
 * Strictly sanitizes rich-text HTML produced by the Backstage letter editor
 * so formatting (bold, italic, quotes, paragraphs, alignment) renders safely
 * without risking script or attribute injection.
 */
export function sanitizeRichHtml(input: string): string {
  if (!input) return '';
  if (typeof DOMParser === 'undefined') {
    return input.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(input, 'text/html');

  const cleanNode = (node: Node): Node | null => {
    if (node.nodeType === Node.TEXT_NODE) {
      return document.createTextNode(node.textContent ?? '');
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return null;
    }

    const el = node as HTMLElement;
    const tag = el.tagName.toUpperCase();

    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'IFRAME' || tag === 'OBJECT') {
      return null;
    }

    if (!ALLOWED_TAGS.has(tag)) {
      // Unwrap disallowed tag but keep safe text children
      const frag = document.createDocumentFragment();
      el.childNodes.forEach((child) => {
        const cleaned = cleanNode(child);
        if (cleaned) frag.appendChild(cleaned);
      });
      return frag;
    }

    const safeEl = document.createElement(tag.toLowerCase());
    const align = el.style?.textAlign?.toLowerCase();
    if (align && ALLOWED_ALIGNS.has(align)) {
      safeEl.style.textAlign = align;
    }

    el.childNodes.forEach((child) => {
      const cleaned = cleanNode(child);
      if (cleaned) safeEl.appendChild(cleaned);
    });
    return safeEl;
  };

  const out = document.createElement('div');
  doc.body.childNodes.forEach((child) => {
    const cleaned = cleanNode(child);
    if (cleaned) out.appendChild(cleaned);
  });

  return out.innerHTML;
}

/**
 * Converts plain paragraphs array into clean rich-text HTML.
 */
export function paragraphsToRichHtml(paragraphs: string[]): string {
  return paragraphs
    .map((p) => {
      const escaped = p
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      return `<p>${escaped}</p>`;
    })
    .join('');
}
