import { readFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import logger from '@adonisjs/core/services/logger'
import type { MultipartFile } from '@adonisjs/bodyparser/types'
import type { ModelObject } from '@adonisjs/lucid/types/model'
import Animal from '#models/animal'
import Coop from '#models/coop'
import Machine from '#models/machine'
import User from '#models/user'
import { StorageService } from '#services/storage_service'
import { ALLOWED_IMAGE_MIME_TYPES } from '../../validators/image.js'

type ImageResource = {
  imagePath: string | null
  serialize(): ModelObject
  save(): Promise<unknown>
}

type UserImageResource = {
  profileImagePath: string | null
  serialize(): ModelObject
}

type ImageResourcePaginator<T extends ImageResource> = {
  all(): T[]
  serialize(): {
    meta: unknown
    data: ModelObject[]
  }
}

const IMAGE_EXTENSIONS_BY_MIME_TYPE: Record<(typeof ALLOWED_IMAGE_MIME_TYPES)[number], string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

export class ResourceImageService {
  public static async uploadUserProfileImage(user: User, file: MultipartFile) {
    const { extension, mimeType } = this.getImageMetadata(file)
    const previousPath = user.profileImagePath
    const path = `users/${user.id}/profile/${randomUUID()}.${extension}`
    const body = await this.readUploadedFile(file)

    await StorageService.upload({ path, body, contentType: mimeType })

    try {
      user.profileImagePath = path
      await user.save()
    } catch (error) {
      await this.deleteSafely(path)
      throw error
    }

    await this.deleteSafely(previousPath)

    return this.serializeUser(user)
  }

  public static async removeUserProfileImage(user: User) {
    const previousPath = user.profileImagePath

    if (previousPath) {
      await StorageService.delete(previousPath)
    }

    user.profileImagePath = null
    await user.save()

    return this.serializeUser(user)
  }

  public static async uploadAnimalImage(userId: number, animalId: number, file: MultipartFile) {
    const animal = await Animal.query().where('id', animalId).where('user_id', userId).firstOrFail()
    const { extension, mimeType } = this.getImageMetadata(file)
    const previousPath = animal.imagePath
    const path = `animals/${userId}/${animal.id}/${randomUUID()}.${extension}`
    const body = await this.readUploadedFile(file)

    await StorageService.upload({ path, body, contentType: mimeType })

    try {
      animal.imagePath = path
      await animal.save()
    } catch (error) {
      await this.deleteSafely(path)
      throw error
    }

    await this.deleteSafely(previousPath)

    return this.serializeImageResource(animal)
  }

  public static async removeAnimalImage(userId: number, animalId: number) {
    const animal = await Animal.query().where('id', animalId).where('user_id', userId).firstOrFail()

    await this.removeImageFromResource(animal)

    return this.serializeImageResource(animal)
  }

  public static async uploadMachineImage(userId: number, machineId: number, file: MultipartFile) {
    const machine = await Machine.query()
      .where('id', machineId)
      .where('user_id', userId)
      .firstOrFail()
    const { extension, mimeType } = this.getImageMetadata(file)
    const previousPath = machine.imagePath
    const path = `machines/${userId}/${machine.id}/${randomUUID()}.${extension}`
    const body = await this.readUploadedFile(file)

    await StorageService.upload({ path, body, contentType: mimeType })

    try {
      machine.imagePath = path
      await machine.save()
    } catch (error) {
      await this.deleteSafely(path)
      throw error
    }

    await this.deleteSafely(previousPath)

    return this.serializeImageResource(machine)
  }

  public static async removeMachineImage(userId: number, machineId: number) {
    const machine = await Machine.query()
      .where('id', machineId)
      .where('user_id', userId)
      .firstOrFail()

    await this.removeImageFromResource(machine)

    return this.serializeImageResource(machine)
  }

  public static async uploadCoopImage(userId: number, coopId: number, file: MultipartFile) {
    const coop = await Coop.query().where('id', coopId).where('user_id', userId).firstOrFail()
    const { extension, mimeType } = this.getImageMetadata(file)
    const previousPath = coop.imagePath
    const path = `coops/${userId}/${coop.id}/${randomUUID()}.${extension}`
    const body = await this.readUploadedFile(file)

    await StorageService.upload({ path, body, contentType: mimeType })

    try {
      coop.imagePath = path
      await coop.save()
    } catch (error) {
      await this.deleteSafely(path)
      throw error
    }

    await this.deleteSafely(previousPath)

    return this.serializeImageResource(coop)
  }

  public static async removeCoopImage(userId: number, coopId: number) {
    const coop = await Coop.query().where('id', coopId).where('user_id', userId).firstOrFail()

    await this.removeImageFromResource(coop)

    return this.serializeImageResource(coop)
  }

  public static async serializeUser(user: UserImageResource) {
    const serialized = user.serialize()

    return {
      ...serialized,
      profile_image_url: user.profileImagePath
        ? await StorageService.getTemporaryUrl(user.profileImagePath)
        : null,
    }
  }

  public static async serializeImageResource(resource: ImageResource) {
    const serialized = resource.serialize()

    return {
      ...serialized,
      image_url: resource.imagePath
        ? await StorageService.getTemporaryUrl(resource.imagePath)
        : null,
    }
  }

  public static async serializeImagePaginator<T extends ImageResource>(
    paginator: ImageResourcePaginator<T>
  ) {
    const serialized = paginator.serialize()

    return {
      ...serialized,
      data: await Promise.all(paginator.all().map((item) => this.serializeImageResource(item))),
    }
  }

  public static async deleteSafely(path: string | null | undefined) {
    if (!path) {
      return
    }

    try {
      await StorageService.delete(path)
    } catch (error) {
      logger.warn({ err: error, path }, 'Failed to delete image from storage')
    }
  }

  private static getImageMetadata(file: MultipartFile) {
    const mimeType = `${file.type}/${file.subtype}`

    if (!this.isAllowedImageMimeType(mimeType)) {
      throw new Error('INVALID_IMAGE_TYPE')
    }

    return {
      mimeType,
      extension: IMAGE_EXTENSIONS_BY_MIME_TYPE[mimeType],
    }
  }

  private static isAllowedImageMimeType(
    mimeType: string
  ): mimeType is (typeof ALLOWED_IMAGE_MIME_TYPES)[number] {
    return ALLOWED_IMAGE_MIME_TYPES.includes(mimeType as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])
  }

  private static async readUploadedFile(file: MultipartFile) {
    if (!file.tmpPath) {
      throw new Error('IMAGE_FILE_NOT_AVAILABLE')
    }

    return readFile(file.tmpPath)
  }

  private static async removeImageFromResource(resource: ImageResource) {
    const previousPath = resource.imagePath

    if (previousPath) {
      await StorageService.delete(previousPath)
    }

    resource.imagePath = null
    await resource.save()
  }
}
