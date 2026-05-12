export const ANIMAL_TYPES = ['corte', 'leite'] as const

export type animalTypes = (typeof ANIMAL_TYPES)[number]