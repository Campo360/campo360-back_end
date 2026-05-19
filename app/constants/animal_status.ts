export const ANIMAL_STATUS = ['ativo', 'vendido', 'abatido', 'morto'] as const

export type AnimalStatus = (typeof ANIMAL_STATUS)[number]
