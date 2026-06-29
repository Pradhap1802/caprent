// ── Industry Taxonomy ─────────────────────────────────────────────────────────
// Single source of truth for all three industries, backed by JSON taxonomy files.
// Used by: frontend (dynamic PRODUCT_SYNONYMS, components), backend
// ─────────────────────────────────────────────────────────────────────────────

import electronicsJson from '../taxonomy/electronics.json'
import jewelleryJson from '../taxonomy/jewellery.json'
import costumesJson from '../taxonomy/costumes.json'

export type IndustryKey = 'Electronics' | 'Jewellery' | 'Costumes'

export interface AssetEntry {
  name: string
  category: string
  subCategory?: string
  brand?: string
  material: string
  color: string
  skuPrefix: string
  keywords: string[]          // voice / text detection keywords
  synonyms?: string[]
}

export interface TaxonomyIndustry {
  key: IndustryKey
  label: string
  emoji: string
  tagline: string
  previewItems: string[]      // shown on the selection card
  categories: string[]
  assets: AssetEntry[]
}

function normalizeJsonTaxonomy(json: any, key: IndustryKey, previewItems: string[]): TaxonomyIndustry {
  return {
    key,
    label: json.label || json.industry,
    emoji: json.emoji,
    tagline: json.tagline,
    previewItems,
    categories: json.categories || [],
    assets: (json.assets || []).map((a: any) => ({
      name: a.name,
      category: a.category,
      subCategory: a.subCategory,
      brand: a.brand,
      material: a.material,
      color: a.color,
      skuPrefix: a.skuPrefix,
      keywords: a.synonyms || a.keywords || [],
      synonyms: a.synonyms || a.keywords || [],
    }))
  }
}

const ELECTRONICS = normalizeJsonTaxonomy(
  electronicsJson,
  'Electronics',
  ['Laptop', 'Monitor', 'Camera', 'Keyboard', 'Router', 'Projector']
)

const JEWELLERY = normalizeJsonTaxonomy(
  jewelleryJson,
  'Jewellery',
  ['Bridal Necklace', 'Bangles', 'Earrings', 'Maang Tikka', 'Anklet', 'Ring']
)

const COSTUMES = normalizeJsonTaxonomy(
  costumesJson,
  'Costumes',
  ['Bridal Lehenga', 'Sherwani', 'Saree', 'Anarkali', 'Salwar Suit', 'Bandgala']
)

// ── Master Taxonomy Map ───────────────────────────────────────────────────────
export const INDUSTRIES: Record<IndustryKey, TaxonomyIndustry> = {
  Electronics: ELECTRONICS,
  Jewellery:   JEWELLERY,
  Costumes:    COSTUMES,
}

export const INDUSTRY_LIST: TaxonomyIndustry[] = [ELECTRONICS, JEWELLERY, COSTUMES]

// ── Helper: Build PRODUCT_SYNONYMS for a given industry ──────────────────────
export function buildProductSynonyms(
  industry: IndustryKey
): Record<string, { name: string; category: string; material: string; color: string; skuPrefix: string }> {
  const result: Record<string, { name: string; category: string; material: string; color: string; skuPrefix: string }> = {}
  const taxonomy = INDUSTRIES[industry]
  if (!taxonomy) return result
  for (const asset of taxonomy.assets) {
    for (const kw of asset.keywords) {
      result[kw.toLowerCase()] = {
        name:      asset.name,
        category:  asset.category,
        material:  asset.material,
        color:     asset.color,
        skuPrefix: asset.skuPrefix,
      }
    }
  }
  return result
}

// ── Helper: All keywords for an industry (for backend prompt) ─────────────────
export function getIndustryKeywordList(industry: IndustryKey): string[] {
  const taxonomy = INDUSTRIES[industry]
  if (!taxonomy) return []
  const all: string[] = []
  for (const asset of taxonomy.assets) {
    all.push(asset.name)
    all.push(...asset.keywords)
  }
  return Array.from(new Set(all))
}

// ── Helper: Category list for an industry ────────────────────────────────────
export function getIndustryCategories(industry: IndustryKey): string[] {
  return INDUSTRIES[industry] ? INDUSTRIES[industry].categories : []
}
