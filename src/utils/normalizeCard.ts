import { CreditCard } from '../data/creditCards';

/** Map MongoDB / API card document to frontend CreditCard shape. */
export function normalizeApiCard(card: Record<string, unknown>): CreditCard {
  const id = String(card.id ?? card._id ?? '');
  return {
    ...(card as CreditCard),
    id,
    category: Array.isArray(card.category) ? (card.category as string[]) : [],
    highlights: Array.isArray(card.highlights) ? (card.highlights as string[]) : [],
    pros: Array.isArray(card.pros) ? (card.pros as string[]) : [],
    cons: Array.isArray(card.cons) ? (card.cons as string[]) : [],
    eligibility: Array.isArray(card.eligibility) ? (card.eligibility as string[]) : [],
    documentsRequired: Array.isArray(card.documentsRequired) ? (card.documentsRequired as string[]) : [],
  };
}
