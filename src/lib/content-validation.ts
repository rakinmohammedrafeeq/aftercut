import type { CreativeBrief, ReleaseKit } from "./types";

/**
 * Patterns that indicate potentially fabricated credits or availability claims.
 * These patterns help detect when the AI invents information not provided in the brief.
 */
const UNSUPPORTED_PATTERNS = {
  fabricatedCredits: [
    /directed by/i,
    /produced by/i,
    /starring/i,
    /created by/i,
    /written by/i,
    /composed by/i,
    /by an independent team/i,
    /from the team/i,
    /from emerging/i,
  ],
  availabilityClaims: [
    /out now/i,
    /available now/i,
    /watch now/i,
    /stream now/i,
    /streaming on/i,
    /available on/i,
    /listen now/i,
    /download now/i,
  ],
  linkClaims: [
    /link in bio/i,
    /link in description/i,
    /click the link/i,
    /visit our website/i,
    /full film at/i,
    /full song at/i,
  ],
  platformInventions: [
    /\bon netflix\b/i,
    /\bon spotify\b/i,
    /\bon apple music\b/i,
    /\bon amazon prime\b/i,
    /\bon disney\+/i,
  ],
};

export interface ValidationWarning {
  field: string;
  issue: string;
  pattern?: string;
}

/**
 * Validates release kit content for unsupported factual claims.
 * Returns warnings if potentially fabricated information is detected.
 */
export function validateReleaseKitFactuality(
  kit: ReleaseKit,
  brief: CreativeBrief
): ValidationWarning[] {
  const warnings: ValidationWarning[] = [];
  const hasCreator = Boolean(brief.creator?.trim());

  // Check YouTube description for unsupported claims
  const description = kit.youtubeDescription;

  if (!hasCreator) {
    for (const pattern of UNSUPPORTED_PATTERNS.fabricatedCredits) {
      if (pattern.test(description)) {
        warnings.push({
          field: "youtubeDescription",
          issue: "Contains credit attribution when no creator was provided",
          pattern: pattern.source,
        });
      }
    }
  }

  for (const pattern of UNSUPPORTED_PATTERNS.availabilityClaims) {
    if (pattern.test(description)) {
      warnings.push({
        field: "youtubeDescription",
        issue: "Contains availability claim without supporting information",
        pattern: pattern.source,
      });
    }
  }

  for (const pattern of UNSUPPORTED_PATTERNS.linkClaims) {
    if (pattern.test(description)) {
      warnings.push({
        field: "youtubeDescription",
        issue: "Claims link without supporting information",
        pattern: pattern.source,
      });
    }
  }

  for (const pattern of UNSUPPORTED_PATTERNS.platformInventions) {
    if (pattern.test(description)) {
      warnings.push({
        field: "youtubeDescription",
        issue: "Claims third-party streaming platform without supporting information",
        pattern: pattern.source,
      });
    }
  }

  // Check Instagram caption
  const caption = kit.instagramCaption;

  if (!hasCreator) {
    for (const pattern of UNSUPPORTED_PATTERNS.fabricatedCredits) {
      if (pattern.test(caption)) {
        warnings.push({
          field: "instagramCaption",
          issue: "Contains credit attribution when no creator was provided",
          pattern: pattern.source,
        });
      }
    }
  }

  for (const pattern of UNSUPPORTED_PATTERNS.linkClaims) {
    if (pattern.test(caption)) {
      warnings.push({
        field: "instagramCaption",
        issue: "Claims link without supporting information",
        pattern: pattern.source,
      });
    }
  }

  for (const pattern of UNSUPPORTED_PATTERNS.availabilityClaims) {
    if (pattern.test(caption)) {
      warnings.push({
        field: "instagramCaption",
        issue: "Contains availability claim without supporting information",
        pattern: pattern.source,
      });
    }
  }

  for (const pattern of UNSUPPORTED_PATTERNS.platformInventions) {
    if (pattern.test(caption)) {
      warnings.push({
        field: "instagramCaption",
        issue: "Claims third-party streaming platform without supporting information",
        pattern: pattern.source,
      });
    }
  }

  return warnings;
}

/**
 * Validates text content for unsupported claims.
 * Used for individual section refinement.
 */
export function validateTextContent(
  text: string,
  field: string,
  brief: CreativeBrief
): ValidationWarning[] {
  const warnings: ValidationWarning[] = [];
  const hasCreator = Boolean(brief.creator?.trim());

  if (!hasCreator) {
    for (const pattern of UNSUPPORTED_PATTERNS.fabricatedCredits) {
      if (pattern.test(text)) {
        warnings.push({
          field,
          issue: "Contains credit attribution when no creator was provided",
          pattern: pattern.source,
        });
      }
    }
  }

  for (const pattern of UNSUPPORTED_PATTERNS.availabilityClaims) {
    if (pattern.test(text)) {
      warnings.push({
        field,
        issue: "Contains availability claim without supporting information",
        pattern: pattern.source,
        });
    }
  }

  for (const pattern of UNSUPPORTED_PATTERNS.linkClaims) {
    if (pattern.test(text)) {
      warnings.push({
        field,
        issue: "Claims link without supporting information",
        pattern: pattern.source,
      });
    }
  }

  for (const pattern of UNSUPPORTED_PATTERNS.platformInventions) {
    if (pattern.test(text)) {
      warnings.push({
        field,
        issue: "Claims third-party streaming platform without supporting information",
        pattern: pattern.source,
      });
    }
  }

  return warnings;
}

/**
 * Formats validation warnings into a user-friendly error message.
 */
export function formatValidationError(warnings: ValidationWarning[]): string {
  if (warnings.length === 0) return "";

  const unique = Array.from(
    new Map(warnings.map((w) => [`${w.field}:${w.issue}`, w])).values()
  );

  if (unique.length === 1) {
    return `Generated content may contain unsupported claims. Please try regenerating or refine manually.`;
  }

  return `Generated content may contain unsupported claims in multiple sections. Please try regenerating or refine manually.`;
}
