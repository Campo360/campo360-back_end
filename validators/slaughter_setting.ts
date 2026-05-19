import vine from '@vinejs/vine'

export const createSlaughterSettingValidator = vine.compile(
  vine.object({
    targetWeight: vine.number().min(0.01),

    minimumAgeMonths: vine.number().min(1),

    dailyGain: vine.number().min(0.01),
  })
)

export const updateSlaughterSettingValidator = vine.compile(
  vine.object({
    targetWeight: vine.number().min(0.01).optional(),

    minimumAgeMonths: vine.number().min(1).optional(),

    dailyGain: vine.number().min(0.01).optional(),
  })
)
