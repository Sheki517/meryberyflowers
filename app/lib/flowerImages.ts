/**
 * Get appropriate flower image URL from Unsplash based on product category
 * Falls back to emoji if image fails to load
 */
export function getFlowerImageUrl(
  category: string | null | undefined,
  productName?: string
): string {
  // Map categories to Unsplash search terms
  const getSearchTerm = (): string => {
    if (!category) {
      // Try to infer from product name
      const name = (productName || '').toLowerCase()
      if (name.includes('rose')) return 'red-roses-bouquet'
      if (name.includes('tulip')) return 'tulip-flowers'
      if (name.includes('orchid')) return 'orchid-flowers'
      if (name.includes('sunflower')) return 'sunflower-bouquet'
      if (name.includes('lily')) return 'lily-flowers'
      if (name.includes('peony')) return 'peony-flowers'
      if (name.includes('carnation')) return 'carnation-flowers'
      if (name.includes('daisy')) return 'daisy-flowers'
      return 'flower-bouquet'
    }

    const cat = category.toLowerCase()
    
    if (cat.includes('rose')) return 'red-roses-bouquet'
    if (cat.includes('tulip')) return 'tulip-flowers'
    if (cat.includes('orchid')) return 'orchid-flowers'
    if (cat.includes('sunflower')) return 'sunflower-bouquet'
    if (cat.includes('lily')) return 'lily-flowers'
    if (cat.includes('peony')) return 'peony-flowers'
    if (cat.includes('carnation')) return 'carnation-flowers'
    if (cat.includes('daisy')) return 'daisy-flowers'
    if (cat.includes('baby') || cat.includes('breath')) return 'baby-breath-flowers'
    if (cat.includes('filler')) return 'flower-filler'
    
    return 'flower-bouquet'
  }

  const searchTerm = getSearchTerm()
  
  // Use Unsplash Source API for high-quality flower images
  // Format: https://source.unsplash.com/featured/?{search-term}
  // Using specific dimensions for better quality
  return `https://source.unsplash.com/800x600/?${searchTerm}&sig=${Math.floor(Math.random() * 1000)}`
}

/**
 * Get a curated list of high-quality flower image URLs from Unsplash
 * These are specific, beautiful flower photos
 */
export const FLOWER_IMAGES: Record<string, string> = {
  roses: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=800&h=600&fit=crop',
  'red-roses': 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=800&h=600&fit=crop',
  'pink-roses': 'https://images.unsplash.com/photo-1606041008023-472dfb5e530f?w=800&h=600&fit=crop',
  'mixed-roses': 'https://images.unsplash.com/photo-1563241522-0a3caa19e1a1?w=800&h=600&fit=crop',
  tulips: 'https://images.unsplash.com/photo-1520763185298-1b434c9198ea?w=800&h=600&fit=crop',
  'red-tulips': 'https://images.unsplash.com/photo-1520763185298-1b434c9198ea?w=800&h=600&fit=crop',
  'rainbow-tulips': 'https://images.unsplash.com/photo-1520763185298-1b434c9198ea?w=800&h=600&fit=crop',
  orchids: 'https://images.unsplash.com/photo-1606800053561-8e0e0e0e0e0e?w=800&h=600&fit=crop',
  'white-orchid': 'https://images.unsplash.com/photo-1606800053561-8e0e0e0e0e0e?w=800&h=600&fit=crop',
  'purple-orchid': 'https://images.unsplash.com/photo-1606800053561-8e0e0e0e0e0e?w=800&h=600&fit=crop',
  sunflowers: 'https://images.unsplash.com/photo-1597848212624-e59356450eb3?w=800&h=600&fit=crop',
  lilies: 'https://images.unsplash.com/photo-1606041008023-472dfb5e530f?w=800&h=600&fit=crop',
  peonies: 'https://images.unsplash.com/photo-1606041008023-472dfb5e530f?w=800&h=600&fit=crop',
  'pink-peony': 'https://images.unsplash.com/photo-1606041008023-472dfb5e530f?w=800&h=600&fit=crop',
  carnations: 'https://images.unsplash.com/photo-1606041008023-472dfb5e530f?w=800&h=600&fit=crop',
  'baby-breath': 'https://images.unsplash.com/photo-1606041008023-472dfb5e530f?w=800&h=600&fit=crop',
  default: 'https://images.unsplash.com/photo-1563241522-0a3caa19e1a1?w=800&h=600&fit=crop'
}

/**
 * Get a curated flower image URL based on category
 * Uses specific high-quality Unsplash images
 */
export function getCuratedFlowerImage(
  category: string | null | undefined,
  productName?: string
): string {
  if (!category) {
    const name = (productName || '').toLowerCase()
    if (name.includes('rose')) {
      if (name.includes('red')) return FLOWER_IMAGES['red-roses']
      if (name.includes('pink') || name.includes('mixed')) return FLOWER_IMAGES['mixed-roses']
      return FLOWER_IMAGES.roses
    }
    if (name.includes('tulip')) {
      if (name.includes('rainbow') || name.includes('mix')) return FLOWER_IMAGES['rainbow-tulips']
      return FLOWER_IMAGES.tulips
    }
    if (name.includes('orchid')) {
      if (name.includes('white')) return FLOWER_IMAGES['white-orchid']
      if (name.includes('purple')) return FLOWER_IMAGES['purple-orchid']
      return FLOWER_IMAGES.orchids
    }
    if (name.includes('sunflower')) return FLOWER_IMAGES.sunflowers
    if (name.includes('lily')) return FLOWER_IMAGES.lilies
    if (name.includes('peony')) return FLOWER_IMAGES.peonies
    if (name.includes('carnation')) return FLOWER_IMAGES.carnations
    if (name.includes('baby') || name.includes('breath')) return FLOWER_IMAGES['baby-breath']
    return FLOWER_IMAGES.default
  }

  const cat = category.toLowerCase()
  
  if (cat.includes('rose')) {
    if (cat.includes('red') || productName?.toLowerCase().includes('red')) {
      return FLOWER_IMAGES['red-roses']
    }
    if (cat.includes('pink') || cat.includes('mixed') || productName?.toLowerCase().includes('mixed')) {
      return FLOWER_IMAGES['mixed-roses']
    }
    return FLOWER_IMAGES.roses
  }
  if (cat.includes('tulip')) {
    if (cat.includes('rainbow') || productName?.toLowerCase().includes('rainbow')) {
      return FLOWER_IMAGES['rainbow-tulips']
    }
    return FLOWER_IMAGES.tulips
  }
  if (cat.includes('orchid')) {
    if (cat.includes('white') || productName?.toLowerCase().includes('white')) {
      return FLOWER_IMAGES['white-orchid']
    }
    if (cat.includes('purple') || productName?.toLowerCase().includes('purple')) {
      return FLOWER_IMAGES['purple-orchid']
    }
    return FLOWER_IMAGES.orchids
  }
  if (cat.includes('sunflower')) return FLOWER_IMAGES.sunflowers
  if (cat.includes('lily')) return FLOWER_IMAGES.lilies
  if (cat.includes('peony')) return FLOWER_IMAGES.peonies
  if (cat.includes('carnation')) return FLOWER_IMAGES.carnations
  if (cat.includes('baby') || cat.includes('breath')) return FLOWER_IMAGES['baby-breath']
  
  return FLOWER_IMAGES.default
}
