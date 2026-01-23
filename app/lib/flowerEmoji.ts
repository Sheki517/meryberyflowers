/**
 * Get appropriate flower emoji based on product category
 */
export function getFlowerEmoji(category: string | null | undefined, productName?: string): string {
  if (!category) {
    // Try to infer from product name
    const name = (productName || '').toLowerCase()
    if (name.includes('rose')) return '🌹'
    if (name.includes('tulip')) return '🌷'
    if (name.includes('orchid')) return '🌺'
    if (name.includes('sunflower')) return '🌻'
    if (name.includes('lily')) return '🌸'
    if (name.includes('peony')) return '🌺'
    if (name.includes('carnation')) return '🌺'
    if (name.includes('daisy')) return '🌼'
    // Default fallback
    return '🌺'
  }

  const cat = category.toLowerCase()
  
  if (cat.includes('rose')) return '🌹'
  if (cat.includes('tulip')) return '🌷'
  if (cat.includes('orchid')) return '🌺'
  if (cat.includes('sunflower')) return '🌻'
  if (cat.includes('lily')) return '🌸'
  if (cat.includes('peony')) return '🌺'
  if (cat.includes('carnation')) return '🌺'
  if (cat.includes('daisy')) return '🌼'
  if (cat.includes('baby') || cat.includes('breath')) return '🌼'
  if (cat.includes('filler')) return '🌼'
  
  // Default to a generic flower
  return '🌺'
}
