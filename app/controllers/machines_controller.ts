import type { HttpContext } from '@adonisjs/core/http'
import { MachineService } from '#services/machine_service'
import { ResourceImageService } from '#services/resource_image_service'
import { createMachineValidator, updateMachineValidator } from '../../validators/machine.js'
import { imageUploadValidator } from '../../validators/image.js'

export default class MachinesController {
  async store({ request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    try {
      const data = {
        name: request.input('name'),
        type: request.input('type'),
        manufacturer: request.input('manufacturer'),
        year: request.input('year') !== undefined ? Number(request.input('year')) : null,
        serialNumber: request.input('serialNumber'),
        status: request.input('status'),
      }

      const payload = await createMachineValidator.validate(data)

      const machine = await MachineService.create(user.id, payload)

      return response.created(await ResourceImageService.serializeImageResource(machine))
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async index({ request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    const filters = {
      status: request.input('status'),
      type: request.input('type'),
      search: request.input('search'),
      page: Number(request.input('page', 1)),
      limit: Number(request.input('limit', 10)),
    }

    const machines = await MachineService.list(user.id, filters)

    return response.ok(await ResourceImageService.serializeImagePaginator(machines))
  }

  async show({ params, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    const machineId = Number(params.id)

    const machine = await MachineService.findById(user.id, machineId)

    return response.ok(await ResourceImageService.serializeImageResource(machine))
  }

  async update({ params, request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    try {
      const machineId = Number(params.id)

      const data = {
        name: request.input('name'),
        type: request.input('type'),
        manufacturer: request.input('manufacturer'),
        year: request.input('year') !== undefined ? Number(request.input('year')) : undefined,
        serialNumber: request.input('serialNumber'),
        status: request.input('status'),
      }

      const payload = await updateMachineValidator.validate(data)

      const machine = await MachineService.update(user.id, machineId, payload)

      return response.ok(await ResourceImageService.serializeImageResource(machine))
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }

  async destroy({ params, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    const machineId = Number(params.id)

    const machine = await MachineService.delete(user.id, machineId)

    return response.ok(machine)
  }

  async uploadImage({ request, params, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()
    const { image } = await imageUploadValidator.validate({ image: request.file('image') })

    try {
      const machine = await ResourceImageService.uploadMachineImage(
        user.id,
        Number(params.id),
        image
      )

      return response.ok(machine)
    } catch (error: any) {
      if (error.message === 'INVALID_IMAGE_TYPE') {
        return response.badRequest({ message: 'Imagem deve ser JPEG, PNG ou WEBP' })
      }

      return response.internalServerError({ message: 'Erro ao enviar imagem da máquina' })
    }
  }

  async removeImage({ params, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()
    const machine = await ResourceImageService.removeMachineImage(user.id, Number(params.id))

    return response.ok(machine)
  }
}
