export const CULTURE_TYPE = ['graos', 'hortalicas', 'fruticultura'] as const

export type CultureType = (typeof CULTURE_TYPE)[number]
