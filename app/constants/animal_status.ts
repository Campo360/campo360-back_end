export const ANIMAL_STATUS = [' ativo', 'vendido', 'abatido', 'morto'] as const

export type animalStatus = (typeof ANIMAL_STATUS)[number]