import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'
import { EggProductionService } from '#services/egg_production_service'
import { createEggProductionValidator, updateEggProductionValidator } from '../../validators/egg_production.js'

export default class EggProductionsController {
    async store({ request, response, auth, params }: HttpContext) {
        const user = auth.getUserOrFail()

        try {
            const data = {
                productionDate: DateTime.fromISO(request.input('productionDate')),
                eggsQuantity: Number(request.input('eggsQuantity')),
                brokenEggs: request.input('brokenEggs') !== undefined ? Number(request.input('brokenEggs')) : undefined,
            }

            const payload = await createEggProductionValidator.validate(data)

            const coopId = Number(params.coopId) 

            const production = await EggProductionService.create(user.id, coopId, 
                { 
                    ...payload,
                    productionDate: DateTime.fromJSDate(payload.productionDate)
                }
            )

            return response.created(production)
        } catch (error: any) {
            return response.badRequest({ message: error.message })
        }
    }

    async index({ request, response, auth, params }: HttpContext) {
        const user = auth.getUserOrFail()

        try {
            const filters = {
                    date: request.input('date'),
                    startDate: request.input('startDate'),
                    endDate: request.input('endDate'),
                    page: Number(request.input('page', 1)),
                    limit: Number(request.input('limit', 10)),
                }

            const coopId = Number(params.coopId) 

            const productions = await EggProductionService.listByCoop(user.id, coopId, filters)

            return response.ok(productions)
        } catch (error: any) {
            return response.badRequest({ message: error.message })
        }
    }

    async update({ params, request, response, auth }: HttpContext) {
        const user = auth.getUserOrFail()

        const data = {
            productionDate: request.input('productionDate') ? DateTime.fromISO(request.input('productionDate')) : undefined,
            eggsQuantity: request.input('eggsQuantity') !== undefined ? Number(request.input('eggsQuantity')) : undefined,
            brokenEggs: request.input('brokenEggs') !== undefined ? Number(request.input('brokenEggs')) : undefined,
        }

        const payload = await updateEggProductionValidator.validate(data)

        const productionId = Number(params.coopId) 

        try {
            const production = await EggProductionService.update(user.id, productionId, 
                {
                    ...payload,
                    productionDate: payload.productionDate ? DateTime.fromJSDate(payload.productionDate) : undefined
                }
            )

            return response.ok(production)
        } catch (error: any) {
            return response.badRequest({ message: error.message })
        }
    }

    async destroy({ params, response, auth }: HttpContext) {
        const user = auth.getUserOrFail()

        const productionId = Number(params.id)

        try {
            const production = await EggProductionService.delete(user.id, productionId)

            return response.ok(production)
        } catch (error: any) {
            return response.badRequest({ message: error.message })
        }
    }
}