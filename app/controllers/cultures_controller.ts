import type { HttpContext } from '@adonisjs/core/http'
import Culture from '#models/culture'

export default class CulturesController {
    async store({ request, response }: HttpContext) {
        try {
            const data = request.all()

            const cultureExist = await Culture.findBy('culture_name', data.culture_name)

            if (cultureExist) {
                return response.status(400).json({ message: 'Cultura já existe com o mesmo nome' })
            }

            const culture = await Culture.create({
                cultureName: data.cultureName,
                area: data.area,
                plantingData: data.plantingData,
                status: data.status
            })

            return response.created(culture)
        } catch (error: any) {
            console.log(error)
            return response.internalServerError({ message: 'Erro ao criar cultura', error })
        }
    }

    async destroy({ params, response, auth }: HttpContext) {
        try {
            const authUser = auth.user
            if (!authUser) {
                return response.unauthorized({ message: 'Usuário não autenticado' })
            }

            const culture = await Culture.findByOrFail(params.id)
            await culture.delete()

            return response.ok({ message: `Cultura ${culture.cultureName} excluída com suceeso` })
        } catch (error: any) {
            console.log(error)
            return response.internalServerError({ message: 'Erro ao deletar cultura', error })
        }
    }

    async update({ request, response, params, auth }: HttpContext) {
        const userAuth = auth.user
        
        if (!userAuth) {
            return response.unauthorized({ message: 'Usuário não autenticado' })
        }

        const culture = await Culture.findByOrFail(params.id)
        
        try {
            const payload = request.all()

            culture.merge({ ...payload })

            await culture.save()

            return response.ok(culture)
        } catch (error: any) {
            console.log(error)
            return response.internalServerError({ message: 'Erro ao atualizar cultura' })
        }
    }

    async show({ response, params }: HttpContext) {
        try {
            const culture = await Culture.findByOrFail(params.id)

            return response.ok({
                cultureName: culture.cultureName,
                area: culture.area,
                plantingData: culture.plantingData,
                status: culture.status
            })
        } catch (error: any) {
            console.log(error)
            return response.status(404).json({ message: 'Cultura não encontrada', error})
        }
    }
}