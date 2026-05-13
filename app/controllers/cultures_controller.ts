import type { HttpContext } from '@adonisjs/core/http'
import { CultureService } from '#services/culture_service'
import { createCultureValidator, updateCultureValidator } from '../../validators/culture.js'
import { DateTime } from 'luxon'

export default class CulturesController {
    async store({ request, response, auth }: HttpContext) {
        const user = auth.user

        if (!user) {
            return response.unauthorized({ message: 'Usuário não autenticado' })
        }

        try {
            const data = request.only([
                'cultureName',
                'area',
                'plantingDate',
                'harvestDays',
                'status'
            ])

            const payload = await createCultureValidator.validate(data)

            const culture = await CultureService.create({
                ...payload,
                plantingDate: DateTime.fromJSDate(payload.plantingDate),
                userId: user.id
            })

            return response.created(culture)
        } catch (error: any) {
            if (error.message === 'CULTURE_ALREADY_EXISTS') {
                return response.badRequest({ message: 'Cultura já existe com o mesmo nome' })
            }

            return response.internalServerError({ message: 'Erro ao criar cultura', error })
        }
    }

    async destroy({ params, response, auth }: HttpContext) {
        const user = auth.user

        if (!user) {
            return response.unauthorized({ message: 'Usuário não autenticado' })
        }

        const culture = await CultureService.delete(params.id, user.id)

        return response.ok({ message: `Cultura ${culture.cultureName} excluída com sucesso` })
    }

    async update({ request, response, params, auth }: HttpContext) {
        const user = auth.user

        if (!user) {
            return response.unauthorized({ message: 'Usuário não autenticado' })
        }

        const data = request.only([
            'cultureName',
            'area',
            'plantingDate',
            'harvestDays',
            'status'
        ])

        const payload = await updateCultureValidator.validate(data)

        const culture = await CultureService.update(
            params.id,
            user.id,
            {
                ...payload,
                plantingDate: payload.plantingDate
                    ? DateTime.fromJSDate(payload.plantingDate)
                    : undefined
            }
        )

        return response.ok(culture)
    }

    async show({ response, params, auth }: HttpContext) {
        const user = auth.user

        if (!user) {
            return response.unauthorized({ message: 'Usuário não autenticado' })
        }

        const culture = await CultureService.findById(params.id, user.id)

        return response.ok(culture)
    }

    async index({ request, response, auth }: HttpContext) {
        const user = auth.user

        if (!user) {
            return response.unauthorized({ message: 'Usuário não autenticado' })
        }

        const filters = {
            plantingDate: request.input('plantingDate'),
            status: request.input('status'),
            search: request.input('search'),
            page: Number(request.input('page', 1)),
            limit: Number(request.input('limit', 10)),
        }

        const cultures = await CultureService.list(user.id, filters)

        return response.ok(cultures)
    }
}