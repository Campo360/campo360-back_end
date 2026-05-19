export const MACHINE_STATUS = ['ativo', 'manutencao', 'inativo'] as const

export type MachineStatus = (typeof MACHINE_STATUS)[number]
