export const ANIMAL_TYPES = ['corte', 'leite', 'galinha'] as const

export type AnimalTypes = (typeof ANIMAL_TYPES)[number]
