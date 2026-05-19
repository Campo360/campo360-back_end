export const ANIMAL_TYPES = ['corte', 'leite'] as const

export type AnimalTypes = (typeof ANIMAL_TYPES)[number]
