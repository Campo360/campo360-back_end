export const COOP_STATUS = ['ativo', 'inativo'] as const

export type CoopStatus = (typeof COOP_STATUS)[number]
