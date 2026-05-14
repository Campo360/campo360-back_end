import vine from '@vinejs/vine'

export const createSlaughterSettingValidator = vine.compile(
  vine.object({
    targetWeight: vine.number().positive(),

    minimumAgeMonths: vine.number().min(1),

    dailyGain: vine.number().positive(),
  })
)

export const updateSlaughterSettingValidator = vine.compile(
  vine.object({
    targetWeight: vine.number().positive().optional(),

    minimumAgeMonths: vine.number().min(1).optional(),

    dailyGain: vine.number().positive().optional(),
  })
)