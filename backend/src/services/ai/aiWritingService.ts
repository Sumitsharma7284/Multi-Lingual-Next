import { DocumentCategory } from '../../types';

export interface GenerateDraftInput {
  category: DocumentCategory;
  departmentName: string;
  subject: string;
  keyPoints: string[];
  recipient?: string;
  tone?: 'formal' | 'directive' | 'advisory';
}

export interface ImproveWritingInput {
  text: string;
  action: 'improve_tone' | 'formalize' | 'simplify' | 'concise';
}

export interface GrammarCorrectionInput {
  text: string;
}

export interface SuggestFieldsInput {
  title?: string;
  subject?: string;
  body?: string;
  category?: string;
  department?: string;
  recipients?: string[];
  effectiveDate?: string;
}

export interface FieldSuggestion {
  field: string;
  severity: 'WARNING' | 'INFO';
  message: string;
  suggestedValue?: string;
}

/**
 * AI Writing Assistant for Official Government Orders
 */
export const generateOfficialDraft = async (input: GenerateDraftInput): Promise<{ title: string; body: string }> => {
  const { category, departmentName, subject, keyPoints, recipient = 'All Concerned Departments and Field Officers' } = input;
  
  const formattedCategory = category.replace(/_/g, ' ');
  const title = `${formattedCategory}: ${subject}`;

  const bulletPointsFormatted = keyPoints.length > 0 
    ? keyPoints.map((pt, i) => `${i + 1}. ${pt}`).join('\n')
    : '1. Standard implementation guidelines apply.\n2. Compliance report must be submitted within 30 days.';

  const body = `GOVERNMENT OF INDIA / STATE ADMINISTRATION
${departmentName.toUpperCase()}

ORDER / NOTIFICATION

Subject: ${subject}

Reference: In pursuance of the administrative review and competent authority approvals.

1. In accordance with the relevant government service rules and administrative directives, sanction of the competent authority is hereby accorded to the implementation of the following:

${bulletPointsFormatted}

2. This order shall come into force with immediate effect unless specifically stated otherwise.

3. All executing authorities and subordinate formations are hereby instructed to ensure strict compliance and time-bound adherence to the aforementioned stipulations.

Copy forwarded for information and necessary action to:
1. ${recipient}
2. Office of the Principal Secretary, ${departmentName}
3. Directorate of Audit & Accounts
4. Guard File / Official Portal Publication Records.

By order and in the name of the Competent Authority,
Authorized Issuing Officer`;

  return { title, body };
};

export const improveWritingTone = async (input: ImproveWritingInput): Promise<{ improvedText: string; changesCount: number }> => {
  let text = input.text;
  let changes = 0;

  // Transform informal phrases to official government terminology
  const replacements: [RegExp, string][] = [
    [/\bwe are writing this to tell you\b/gi, 'it is hereby notified that'],
    [/\bwe want you to\b/gi, 'all concerned authorities are hereby directed to'],
    [/\byou must do this fast\b/gi, 'immediate compliance is solicited'],
    [/\bwe have decided\b/gi, 'the competent authority has been pleased to decide'],
    [/\bgive money\b/gi, 'accord financial sanction'],
    [/\bstart right now\b/gi, 'come into effect immediately'],
    [/\bplease check\b/gi, 'due verification may be undertaken'],
    [/\bwe are attaching\b/gi, 'annexed herewith is']
  ];

  replacements.forEach(([regex, repl]) => {
    if (regex.test(text)) {
      text = text.replace(regex, repl);
      changes++;
    }
  });

  return {
    improvedText: text,
    changesCount: changes
  };
};

export const correctGrammar = async (input: GrammarCorrectionInput): Promise<{ correctedText: string; corrections: string[] }> => {
  let text = input.text;
  const corrections: string[] = [];

  // Punctuation and spacing cleanup
  if (/\s{2,}/.test(text)) {
    text = text.replace(/\s{2,}/g, ' ');
    corrections.push('Normalized excess whitespace');
  }

  // Capitalize beginnings of sentences
  text = text.replace(/(^|[.?!]\s+)([a-z])/g, (_m, p1, p2) => {
    corrections.push(`Capitalized sentence starting with '${p2}'`);
    return p1 + p2.toUpperCase();
  });

  return {
    correctedText: text,
    corrections
  };
};

export const summarizeDocumentContent = async (text: string): Promise<{
  summary: string;
  keyPoints: string[];
  extractedDates: string[];
  extractedEntities: string[];
  financialSanctions: string[];
  effectiveDate?: string;
}> => {
  if (!text || text.trim().length === 0) {
    return {
      summary: 'No document text provided for summarization.',
      keyPoints: ['Document is empty.'],
      extractedDates: [],
      extractedEntities: [],
      financialSanctions: []
    };
  }

  // Extract dates (e.g. 15th January 2026, 2026-02-15, 01/04/2026)
  const dateMatches = text.match(/\b(?:\d{1,2}(?:st|nd|rd|th)?\s+(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}|\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}|\d{4}-\d{2}-\d{2})\b/gi) || [];
  
  // Extract currency amounts (e.g. ₹15,00,00,000, Rs. 2,50,000, ₹25,000)
  const amountMatches = text.match(/(?:₹|Rs\.?|INR)\s*[\d,]+(?:\.\d+)?(?:\s*(?:Crores?|Lakhs?|Thousands?|Only))?/gi) || [];

  // Extract references or proposal numbers
  const refMatches = text.match(/(?:Reference|Proposal No\.?|Order No\.?|File No\.?):?\s*([A-Za-z0-9\/\-_]+)/gi) || [];

  // Filter meaningful paragraphs
  const cleanParagraphs = text
    .split(/\n+/)
    .map(p => p.trim())
    .filter(p => p.length > 25 && !p.startsWith('GOVERNMENT OF') && !p.startsWith('DEPARTMENT OF') && !p.startsWith('ORDER') && !p.startsWith('By order'));

  // Extract core actionable points (paragraphs starting with numbers or bullet points)
  const numberedDirectives = cleanParagraphs.filter(p => /^(\d+[\.\)]|•|-|\*)/.test(p));
  const candidatePoints = numberedDirectives.length > 0 ? numberedDirectives : cleanParagraphs;

  const keyPoints = candidatePoints.slice(0, 5).map(p => {
    // Strip leading numbers for clean presentation
    const cleaned = p.replace(/^(\d+[\.\)]|•|-|\*)\s*/, '');
    return cleaned.length > 180 ? cleaned.slice(0, 177) + '...' : cleaned;
  });

  // Extract subject if present
  const subjectMatch = text.match(/Subject:\s*([^\n\r]+)/i);
  const subjectText = subjectMatch ? subjectMatch[1].trim() : '';

  // Generate authoritative executive summary
  let summary = '';
  if (subjectText) {
    summary += `Official administrative order regarding: "${subjectText}". `;
  }

  const primarySanction = amountMatches[0];
  if (primarySanction) {
    summary += `Sanctions financial expenditure of ${primarySanction} under prescribed state budgetary and procurement regulations. `;
  }

  if (candidatePoints.length > 0) {
    const firstDetail = candidatePoints[0].replace(/^(\d+[\.\)]|•|-|\*)\s*/, '');
    summary += firstDetail.length > 200 ? firstDetail.slice(0, 197) + '...' : firstDetail;
  } else {
    summary += cleanParagraphs.slice(0, 2).join(' ') || text.slice(0, 250);
  }

  const uniqueDates = Array.from(new Set(dateMatches));
  const uniqueAmounts = Array.from(new Set(amountMatches));

  return {
    summary: summary.trim(),
    keyPoints: keyPoints.length > 0 ? keyPoints : ['Official gazette document sanctioned and authorized by competent authority.'],
    extractedDates: uniqueDates,
    extractedEntities: Array.from(new Set([...uniqueAmounts, ...refMatches])),
    financialSanctions: uniqueAmounts,
    effectiveDate: uniqueDates[0]
  };
};

export const suggestMissingFields = (input: SuggestFieldsInput): FieldSuggestion[] => {
  const suggestions: FieldSuggestion[] = [];

  if (!input.title || input.title.trim().length < 5) {
    suggestions.push({
      field: 'title',
      severity: 'WARNING',
      message: 'Document title is missing or too short. A descriptive official title is required.',
      suggestedValue: input.subject ? `Government Order regarding ${input.subject}` : undefined
    });
  }

  if (!input.subject || input.subject.trim().length < 5) {
    suggestions.push({
      field: 'subject',
      severity: 'WARNING',
      message: 'Subject is missing. Official communications require a concise subject line.'
    });
  }

  if (!input.department) {
    suggestions.push({
      field: 'department',
      severity: 'WARNING',
      message: 'Department is not specified. Orders must be linked to an issuing department.'
    });
  }

  if (!input.recipients || input.recipients.length === 0) {
    suggestions.push({
      field: 'recipients',
      severity: 'INFO',
      message: 'No recipients specified. Recommend adding recipient departments or public target audience.',
      suggestedValue: 'All Concerned Departments and District Officers'
    });
  }

  if (!input.body || input.body.trim().length < 50) {
    suggestions.push({
      field: 'body',
      severity: 'WARNING',
      message: 'Document body is minimal. Ensure full administrative details and conditions are included.'
    });
  }

  return suggestions;
};
