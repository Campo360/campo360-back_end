export const LOSS_UNITS = ['kg', 'saca', 'tonelada'] as const

export type LossUnits = (typeof LOSS_UNITS)[number]
