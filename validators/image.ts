import vine from '@vinejs/vine'

export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const

export const imageUploadValidator = vine.compile(
  vine.object({
    image: vine.file({
      size: '5mb',
      extnames: ['jpg', 'jpeg', 'png', 'webp'],
    }),
  })
)
