import { BRAND, HERO_DATA, INQUIRY_SECTION_DATA, PHILOSOPHY_DATA } from '../src/data/brand.js';
import { RESIDENCES } from '../src/data/residences.js';
import { LOCATION_DATA } from '../src/data/locations.js';
import { MATERIALITY_DATA } from '../src/data/materiality.js';

export const APPROVED_RESIDENCE_IDS = RESIDENCES.map((item) => item.id);

export const APPROVED_ACTION_IDS = [
  'VIEW_RESIDENCE',
  'DOWNLOAD_SPECS',
  'REQUEST_VIEWING',
  'EXPLORE_LOCATION',
];

function parseNumericPriceCr(rawPrice = '') {
  const match = /([\d.]+)\s*Cr/i.exec(rawPrice);
  return match ? Number(match[1]) : 0;
}

function parseNumericSqFt(rawArea = '') {
  const normalized = rawArea.replace(/,/g, '');
  const match = /([\d.]+)/.exec(normalized);
  return match ? Number(match[1]) : 0;
}

function parseBedroomCount(rawConfig = '') {
  const match = /(\d+)\s*BHK/i.exec(rawConfig);
  return match ? Number(match[1]) : 0;
}

function parsePoolLengthFt(highlights = []) {
  for (const item of highlights) {
    const match = /(\d+)\s*ft.*pool/i.exec(item);
    if (match) return Number(match[1]);
  }
  return null;
}

export const ENRICHED_RESIDENCES = RESIDENCES.map((villa) => {
  const joinedHighlights = villa.highlights.join(' ').toLowerCase();
  return {
    ...villa,
    startingPriceCr: parseNumericPriceCr(villa.indicativePrice),
    plotAreaSqFt: parseNumericSqFt(villa.plotArea),
    builtUpAreaSqFt: parseNumericSqFt(villa.builtUpArea),
    bedrooms: parseBedroomCount(villa.configuration),
    poolLengthFt: parsePoolLengthFt(villa.highlights),
    hasGuestAnnexe: joinedHighlights.includes('guest annexe'),
    hasInfinityPool: joinedHighlights.includes('infinity pool'),
    hasFireDeck: joinedHighlights.includes('fire deck'),
    hasWellnessWineStudio: joinedHighlights.includes('wellness') || joinedHighlights.includes('wine studio'),
    hasVerandah: joinedHighlights.includes('verandah'),
    hasOrchardBoundary: joinedHighlights.includes('orchard boundary'),
    isSignature: /signature/i.test(villa.configuration),
  };
});

export const RESIDENCE_BY_ID = Object.fromEntries(
  ENRICHED_RESIDENCES.map((villa) => [villa.id, villa]),
);

export const ESTATE_KNOWLEDGE = {
  brand: BRAND,
  hero: HERO_DATA,
  philosophy: PHILOSOPHY_DATA,
  residences: ENRICHED_RESIDENCES,
  locations: LOCATION_DATA,
  materiality: MATERIALITY_DATA,
  inquiry: INQUIRY_SECTION_DATA,
};

function extractBudgetCr(normalizedText) {
  // Strip unrelated measurements such as BHK counts, sq ft areas, pool lengths, and travel times
  const cleaned = normalizedText
    .replace(/\b\d+\s*(bhk|bed|bedrooms?|rooms?|units?|mins?|minutes?|ft|feet|sq\.?\s*ft)\b/gi, ' ')
    .replace(/,/g, '');

  const lakhMatch = /(?:under|below|within|upto|up to|max|around|about|budget(?:\s+is|\s+of)?|rs\.?|inr|₹)?\s*(\d+(?:\.\d+)?)\s*(?:lakhs?|lacs?)\b/i.exec(
    cleaned,
  );
  if (lakhMatch) {
    return Number((Number(lakhMatch[1]) / 100).toFixed(2));
  }

  const crMatch = /(?:under|below|within|upto|up to|max|around|about|budget(?:\s+is|\s+of)?|rs\.?|inr|₹)?\s*(\d+(?:\.\d+)?)\s*(?:cr|crores?|करोड़|करोड)/i.exec(
    cleaned,
  );
  if (crMatch) {
    return Number(crMatch[1]);
  }

  return null;
}

function detectLanguageHint(text) {
  if (/[\u0900-\u097F]/.test(text)) {
    return 'hi';
  }
  const hinglishTerms = [
    /\bmujhe\b/i,
    /\bchahiye\b/i,
    /\bbatao\b/i,
    /\bbataiye\b/i,
    /\bsabse\b/i,
    /\bbada\b/i,
    /\bsasta\b/i,
    /\bkonsa\b/i,
    /\bkaunsa\b/i,
    /\bkitna\b/i,
    /\bkya\b/i,
    /\bhain?\b/i,
    /\bke liye\b/i,
    /\bmein\b/i,
    /\bkarod\b/i,
  ];
  return hinglishTerms.some((re) => re.test(text)) ? 'hinglish' : 'en';
}

function resolveContextIdsFromHistory(history = []) {
  for (let i = history.length - 1; i >= 0; i -= 1) {
    const turn = history[i];
    if (Array.isArray(turn?.residenceIds) && turn.residenceIds.length > 0) {
      return turn.residenceIds.filter((id) => APPROVED_RESIDENCE_IDS.includes(id));
    }
    const content = typeof turn?.content === 'string' ? turn.content.toLowerCase() : '';
    const mentioned = ENRICHED_RESIDENCES.filter(
      (v) => content.includes(v.id) || content.includes(v.name.toLowerCase()),
    ).map((v) => v.id);
    if (mentioned.length > 0) {
      return mentioned;
    }
  }
  return [];
}

/**
 * Deterministic numeric filtering & coreference grounding built directly over src/data/residences.js.
 * Prevents LLM arithmetic errors on budgets, sq. ft., comparisons, and pronoun follow-ups.
 */
export function recommendResidencesFromQuery(queryText = '', history = []) {
  const raw = typeof queryText === 'string' ? queryText.trim() : '';
  const text = raw.toLowerCase();
  const languageHint = detectLanguageHint(raw);

  const budgetMaxCr = extractBudgetCr(text);
  const minEstatePriceCr = Math.min(...ENRICHED_RESIDENCES.map((v) => v.startingPriceCr));

  const wants4Bhk = /\b4\s*bhk\b|\bfour\s*bed/i.test(text);
  const wants5Bhk = /\b5\s*bhk\b|\bfive\s*bed/i.test(text);
  const wantsSignature = /\bsignature\b|\borchard\b|\bwellness\b|\bwine\b/i.test(text);
  const wantsGuestHouse = /\bguest\s*(house|annexe|wing|cottage|villa|room)|mehman\b/i.test(text);
  const wantsInfinityPool = /\binfinity\s*pool\b|\b55\s*ft\b/i.test(text);
  const wantsPool = wantsInfinityPool || /\bpool\b|\blap\s*pool\b/i.test(text);
  const wantsVerandah = /\bverandah?\b|\brain\s*shower\b/i.test(text);
  const wantsFireDeck = /\bfire\s*deck\b|\bsunken\b|\bdouble[-\s]*height\b/i.test(text);

  const wantsLargest =
    /\b(largest|biggest|max(?:imum)?\s*(?:area|plot|size)|sabse\s*bada|bada\s*villa|spacious\s*most)\b/i.test(text) ||
    /सबसे\s*बड़ा|सबसे\s*बडे|बड़ा\s*विला/.test(raw);
  const wantsCheapest =
    /\b(cheapest|cheaper|lowest|most\s*affordable|entry|starting|less\s*expensive|sasta|sabse\s*sasta|kam\s*price)\b/i.test(
      text,
    ) || /सबसे\s*सस्ता|कम\s*कीमत|शुरुआती\s*कीमत/.test(raw);

  const explicitlyNamedIds = ENRICHED_RESIDENCES.filter(
    (v) =>
      text.includes(v.id) ||
      text.includes(v.name.toLowerCase()) ||
      (v.id === 'monsoon' && /\bmonsoon\b/i.test(text)) ||
      (v.id === 'banyan' && /\bbanyan\b/i.test(text)) ||
      (v.id === 'grove' && /\bgrove\b/i.test(text)),
  ).map((v) => v.id);

  const wantsAllComparison =
    /\bcompare\b|\bdifference\b|\bversus\b|\bvs\.?\b|\ball\s*three\b|\bevery\s*villa\b|\bexplore\s*(?:the\s*)?residences\b/i.test(
      text,
    );

  const isLocationQuery =
    /\b(location|reach|alibaug|sasawane|mandwa|ferry|ro-?ro|mumbai|colaba|helipad|beach|travel|commute|distance|hours?|minutes?|mins|kaise\s*pahunch)\b/i.test(
      text,
    ) || /अलीबाग|सासवणे|मांडवा|मुंबई|हेलीपैड|फेरी|समुद्र|दूर|दूरी|पहुंच|यात्रा/.test(raw);

  const isViewingIntent =
    /\b(viewing|site\s*visit|book\s*(?:a\s*)?visit|schedule|walkthrough|private\s*dossier|enquire|contact|appointment)\b/i.test(
      text,
    ) || /विज़िट|देखना\s*चाहते|डॉसियर|अपॉइंटमेंट/.test(raw);

  const previousIds = resolveContextIdsFromHistory(history);
  const hasPronounRef = /\b(it|its|that|this\s*one|that\s*one|which\s*one|either|both|first|second|latter|former|usme|iska|uski)\b/i.test(
    text,
  );

  // Check if visitor asked for budget strictly below lowest indicative price (e.g. "My budget is 5 crore")
  if (budgetMaxCr !== null && budgetMaxCr < minEstatePriceCr) {
    return {
      languageHint,
      budgetMaxCr,
      minEstatePriceCr,
      belowMinimumBudget: true,
      matchedIds: [],
      suggestedActions: ['REQUEST_VIEWING'],
      isLocationQuery,
      isViewingIntent,
      isComparison: false,
      summaryNote: `Visitor stated budget max ₹${budgetMaxCr} Cr, which is below Kora Alibaug's lowest indicative starting price (Banyan Villa at ₹${minEstatePriceCr} Cr onwards). State clearly that none of the supplied residences start within this budget and never invent discounts.`,
    };
  }

  let candidates = [...ENRICHED_RESIDENCES];
  let isComparison = false;

  if (explicitlyNamedIds.length > 0) {
    candidates = ENRICHED_RESIDENCES.filter((v) => explicitlyNamedIds.includes(v.id));
    isComparison = candidates.length > 1 || wantsAllComparison;
  } else if (wantsAllComparison && !wants5Bhk && !wants4Bhk && budgetMaxCr === null && !wantsCheapest && !wantsLargest) {
    candidates = [...ENRICHED_RESIDENCES];
    isComparison = true;
  } else {
    if (budgetMaxCr !== null) {
      candidates = candidates.filter((v) => v.startingPriceCr <= budgetMaxCr);
    }
    if (wants4Bhk) {
      candidates = candidates.filter((v) => v.bedrooms === 4);
    }
    if (wants5Bhk) {
      candidates = candidates.filter((v) => v.bedrooms === 5);
    }
    if (wantsSignature) {
      candidates = candidates.filter((v) => v.isSignature || v.hasWellnessWineStudio || v.hasOrchardBoundary);
    }
    if (wantsGuestHouse) {
      candidates = candidates.filter((v) => v.hasGuestAnnexe);
    }
    if (wantsInfinityPool) {
      candidates = candidates.filter((v) => v.hasInfinityPool);
    } else if (wantsPool && !wantsAllComparison) {
      const poolMatches = candidates.filter((v) => v.poolLengthFt !== null);
      if (poolMatches.length > 0) candidates = poolMatches;
    }
    if (wantsVerandah) {
      candidates = candidates.filter((v) => v.hasVerandah);
    }
    if (wantsFireDeck) {
      candidates = candidates.filter((v) => v.hasFireDeck);
    }

    // Coreference handling ("Which one is cheaper?" / "Does it have a guest house?")
    if (
      (wantsCheapest || wantsLargest || wantsGuestHouse || hasPronounRef) &&
      previousIds.length > 0 &&
      explicitlyNamedIds.length === 0 &&
      budgetMaxCr === null &&
      !wants4Bhk &&
      !wants5Bhk
    ) {
      const scopedFromHistory = ENRICHED_RESIDENCES.filter((v) => previousIds.includes(v.id));
      if (scopedFromHistory.length > 0) {
        if (wantsCheapest) {
          candidates = [[...scopedFromHistory].sort((a, b) => a.startingPriceCr - b.startingPriceCr)[0]];
        } else if (wantsLargest) {
          candidates = [[...scopedFromHistory].sort((a, b) => b.plotAreaSqFt - a.plotAreaSqFt)[0]];
        } else if (wantsGuestHouse) {
          const guestMatch = scopedFromHistory.filter((v) => v.hasGuestAnnexe);
          candidates = guestMatch.length > 0 ? guestMatch : scopedFromHistory;
        } else {
          candidates = scopedFromHistory;
        }
      }
    } else {
      if (wantsLargest && candidates.length > 1) {
        candidates = [[...candidates].sort((a, b) => b.plotAreaSqFt - a.plotAreaSqFt)[0]];
      }
      if (wantsCheapest && candidates.length > 1) {
        candidates = [[...candidates].sort((a, b) => a.startingPriceCr - b.startingPriceCr)[0]];
      }
    }
  }

  // Determine whether visitor asked about residences or specifically location/general info
  const hasResidenceSignal =
    explicitlyNamedIds.length > 0 ||
    wantsAllComparison ||
    budgetMaxCr !== null ||
    wants4Bhk ||
    wants5Bhk ||
    wantsSignature ||
    wantsGuestHouse ||
    wantsPool ||
    wantsVerandah ||
    wantsFireDeck ||
    wantsLargest ||
    wantsCheapest ||
    (hasPronounRef && previousIds.length > 0) ||
    /\b(villa|villas|residence|residences|property|properties|budget|bhk|price|cost|plot|area|floor\s*plan|brochure|specs|typology)\b/i.test(
      text,
    ) ||
    /विला|रेजिडेंस|बजट|कीमत|प्लॉट|क्षेत्रफल/.test(raw);

  const matchedIds = hasResidenceSignal ? candidates.map((v) => v.id) : [];

  const suggestedActions = [];
  if (matchedIds.length > 0) {
    suggestedActions.push('VIEW_RESIDENCE', 'DOWNLOAD_SPECS', 'REQUEST_VIEWING');
  } else if (isViewingIntent) {
    suggestedActions.push('REQUEST_VIEWING');
  }
  if (isLocationQuery) {
    suggestedActions.push('EXPLORE_LOCATION');
  }

  let summaryNote = 'Provide grounded concierge assistance from the supplied Kora Alibaug estate dossier.';
  if (matchedIds.length === 0 && hasResidenceSignal) {
    summaryNote =
      'No residence satisfied every combined filter strictly; clarify the closest supplied typologies honestly without inventing specs or discounts.';
  } else if (matchedIds.length > 0) {
    const labels = matchedIds.map(
      (id) =>
        `${RESIDENCE_BY_ID[id].name} (${RESIDENCE_BY_ID[id].configuration}, Plot ${RESIDENCE_BY_ID[id].plotArea}, Built-Up ${RESIDENCE_BY_ID[id].builtUpArea}, ${RESIDENCE_BY_ID[id].indicativePrice})`,
    );
    summaryNote = `Deterministic catalog match: ${labels.join(' | ')}. Reference these exact figures verbatim.`;
  }

  return {
    languageHint,
    budgetMaxCr,
    minEstatePriceCr,
    belowMinimumBudget: false,
    matchedIds,
    suggestedActions,
    isLocationQuery,
    isViewingIntent,
    isComparison,
    hasResidenceSignal,
    summaryNote,
  };
}
