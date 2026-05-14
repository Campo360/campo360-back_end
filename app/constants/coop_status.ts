export const COOP_STATUS = ['ativo', 'inativo'] as const

export type coopStatus = (typeof COOP_STATUS)[number]