import type { HttpContext } from '@adonisjs/core/http'
import { createLossValidator } from '../../validators/loss.js'
import { LossService } from '#services/loss_service'
import { DateTime } from 'luxon'

export default class LossesController {
    async store({ request, response, params, auth }: HttpContext) {
        const user = auth.user

        if (!user) {
            return response.unauthorized('Usuário não autenticado')
        }

        try {
            const data = request.only([
                'lossDate',
                'quantity',
                'cause',
                'unit',
                'observations',
            ])

            const payload = await createLossValidator.validate(data)

            const loss = await LossService.create(
                user.id,
                params.cultureId,
                {
                    ...payload,
                    lossDate: DateTime.fromJSDate(payload.lossDate)
                }
            )

            return response.created(loss)
        } catch (error: any) {
            if (error.message === 'CULTURE_DOES_NOT_BELONG_TO_THE_USER') {
                return response.badRequest({ message: 'Cultura não pertence ao usuário' })
            }

            return response.internalServerError({ message: 'Erro ao criar perda de cultura' })
        }
    }

    async destroy({ params, response, auth }: HttpContext) {
        const user = auth.user

        if (!user) {
            return response.unauthorized({ message: 'Usuário não autenticado' })
        }

        try {
            const loss = await LossService.delete(user.id, params.cultureId, params.id)

            return response.ok({ message: `Perda ${loss.id} excluída com sucesso` })
        } catch (error: any) {
            if (error.message === 'CULTURE_DOES_NOT_BELONG_TO_THE_USER') {
                return response.badRequest({ message: 'Cultura não pertence ao usuário' })
            }

            return response.internalServerError({ message: 'Erro ao deletar perda de cultura' })
        }
    }

    async index({ request, response, params, auth }: HttpContext) {
        const user = auth.user

        if (!user) {
            return response.unauthorized('Usuário não autenticado')
        }

        try {
            const cultureId = Number(params.cultureId)

            const startDate = request.input('startDate')
            const endDate = request.input('endDate')

            let losses

            if (startDate && endDate) {
                losses = await LossService.findByPeriod(
                    user.id, 
                    cultureId, 
                    DateTime.fromISO(startDate),
                    DateTime.fromISO(endDate)
                )
            } else {
                losses = await LossService.findByCulture(user.id, cultureId)
            }

            return response.ok(losses)
        } catch (error: any) {
            if (error.message === 'CULTURE_DOES_NOT_BELONG_TO_THE_USER') {
                return response.badRequest({message: 'Cultura não pertence ao usuário'})
            }

            if (error.message === 'INVALID_PERIOD_DATE') { 
                return response.badRequest({message: 'Período inválido'})
            }

            return response.internalServerError({message: 'Erro ao buscar perdas da cultura'})
        }
    }
}