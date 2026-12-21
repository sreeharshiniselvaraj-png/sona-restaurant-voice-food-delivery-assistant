import type { MenuItem, OrderItemInput } from './types';

export interface ParsedUtterance {
  matchedItems: OrderItemInput[];
  postalCode?: string;
  areaHint?: string;
  asksForQuote: boolean;
  asksForAvailability: boolean;
  expressesApproval: boolean;
  expressesReset: boolean;
  unrecognizedHint?: string;
}

const NUMBER_WORDS: Record<string, number> = {
  one: 1,
  a: 1,
  an: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
};

const AREA_ALIASES: Array<{ keywords: string[]; area: string; defaultPin: string }> = [
  { keywords: ['mylapore'], area: 'Mylapore', defaultPin: '600004' },
  { keywords: ['adyar'], area: 'Adyar', defaultPin: '600020' },
  { keywords: ['t. nagar', 't nagar', 'tnagar'], area: 'T. Nagar', defaultPin: '600017' },
  { keywords: ['indiranagar'], area: 'Indiranagar', defaultPin: '560038' },
  { keywords: ['jayanagar'], area: 'Jayanagar', defaultPin: '560011' },
];

const ITEM_SYNONYMS: Array<{ itemId: string; phrases: string[] }> = [
  { itemId: 'ghee_roast_dosa', phrases: ['ghee roast dosa', 'ghee roast'] },
  { itemId: 'masala_dosa', phrases: ['masala dosa', 'masala dosai'] },
  { itemId: 'plain_dosa', phrases: ['plain dosa', 'plain dosai'] },
  { itemId: 'south_indian_meals', phrases: ['south indian meals', 'meals', 'thali'] },
  { itemId: 'lemon_rice', phrases: ['lemon rice'] },
  { itemId: 'curd_rice', phrases: ['curd rice'] },
  { itemId: 'filter_coffee', phrases: ['filter coffee', 'kaapi', 'coffee'] },
  { itemId: 'idli', phrases: ['idlis', 'idli', 'idly'] },
  { itemId: 'vada', phrases: ['vadas', 'vada', 'medu vada'] },
  { itemId: 'pongal', phrases: ['pongal', 'ven pongal'] },
  { itemId: 'poori', phrases: ['pooris', 'poori', 'puri'] },
];

function escapeRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Deterministic local natural-language parser used solely for the offline
 * Conversation Practice area in LOCAL SIMULATION mode.
 * Does NOT make any OpenAI/LLM API calls or invent live event schemas.
 */
export function parseCustomerUtterance(text: string, menu: MenuItem[]): ParsedUtterance {
  const lower = text.toLowerCase().trim();
  const validIds = new Set(menu.map((m) => m.id));
  const matched = new Map<string, number>();

  let working = lower;
  for (const synonym of ITEM_SYNONYMS) {
    if (!validIds.has(synonym.itemId)) {
      continue;
    }
    for (const phrase of synonym.phrases) {
      const pattern = new RegExp(
        `(?:(\\d+|${Object.keys(NUMBER_WORDS).join('|')})\\s*(?:x|plates?|pieces?|bowls?|cups?|orders?|of)?\\s*)?\\b${escapeRegExp(phrase)}\\b`,
        'gi',
      );
      let match: RegExpExecArray | null;
      while ((match = pattern.exec(working)) !== null) {
        const rawQty = match[1]?.toLowerCase();
        const qty = rawQty
          ? /^\d+$/.test(rawQty)
            ? Number.parseInt(rawQty, 10)
            : (NUMBER_WORDS[rawQty] ?? 1)
          : 1;
        matched.set(synonym.itemId, Math.min(20, (matched.get(synonym.itemId) ?? 0) + Math.max(1, qty)));
        // Blank out matched substring so shorter aliases (like "dosa" / "coffee") don't double-match.
        working = `${working.slice(0, match.index)}${' '.repeat(match[0].length)}${working.slice(match.index + match[0].length)}`;
      }
    }
  }

  const pinMatch = lower.match(/\b(\d{6})\b/);
  let areaHint: string | undefined;
  let postalCode = pinMatch?.[1];
  for (const entry of AREA_ALIASES) {
    if (entry.keywords.some((kw) => lower.includes(kw))) {
      areaHint = entry.area;
      if (!postalCode) {
        postalCode = entry.defaultPin;
      }
      break;
    }
  }

  const asksForQuote =
    /\b(quote|quotation|total|bill|price|how much|calculate|cost)\b/.test(lower);
  const asksForAvailability =
    /\b(deliver|delivery|slot|available|availability|time|when|pin|pincode|area)\b/.test(lower);
  const expressesApproval =
    /\b(approve|confirm|place the order|place order|yes,? go ahead|go ahead and order|i agree)\b/.test(lower);
  const expressesReset = /\b(start over|reset|clear order)\b/.test(lower);

  const matchedItems: OrderItemInput[] = [...matched.entries()].map(([itemId, quantity]) => ({
    itemId,
    quantity,
  }));

  return {
    matchedItems,
    postalCode,
    areaHint,
    asksForQuote,
    asksForAvailability,
    expressesApproval,
    expressesReset,
    ...(matchedItems.length === 0 && !asksForQuote && !asksForAvailability && !expressesApproval && !expressesReset && !areaHint
      ? { unrecognizedHint: 'Try mentioning menu items (e.g., "2 Masala Dosa and 2 Filter Coffee"), a delivery area ("Mylapore 600004"), or "Calculate quote".' }
      : {}),
  };
}
