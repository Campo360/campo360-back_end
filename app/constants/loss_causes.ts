export const LOSS_CAUSES = ['pragas', 'clima', 'doenca', 'outros'] as const

export type LossCauses = (typeof LOSS_CAUSES)[number]
