export const CULTURE_STATUS = ['ativa', 'em_colheita', 'colhida'] as const

export type CultureStatus = (typeof CULTURE_STATUS)[number]
