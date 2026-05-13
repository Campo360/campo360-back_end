import type { HttpContext } from '@adonisjs/core/http'
import { createAnimalValidator, updateAnimalValidator } from '../../validators/animal.js'
import { AnimalService } from '#services/animal_service'
import { DateTime } from 'luxon'

export default class AnimalsController {
    async store({ request, response, auth }: HttpContext) {
        const user = auth.user
        
        if(!user) {
            return response.unauthorized({ message: 'Usuário não autenticado'})
        }

        try {
            const data = request.only([
                  'identification',
                  'type',
                  'breed',
                  'birthDate',
                  'status'
            ])

            const payload = await createAnimalValidator.validate(data)

            const animal = await AnimalService.create(
                user.id, 
                {
                    ...payload,
                    birthDate: DateTime.fromJSDate(payload.birth_date)
                }
            )

            return response.created(animal)
        } catch (error: any) {
            if(error === 'ANIMAL_IDENTIFICATION_ALREADY_EXISTS') {
                return response.badRequest({ message: 'Animal já cadastrado'})
            }

            if(error === 'BIRTH_DATE_CANNOT_BE_FUTURE') {
                return response.badRequest({ message: 'Data de nascimento do animal não pode ser futura'})
            }

            return response.internalServerError({ message: 'Erro ao cadastrar animal'}, error)
        }
    }

    async destroy({ params, response,auth }: HttpContext) {
        const user = auth.user

        if(!user) {
            return response.unauthorized({ message: 'Usuário não autenticado'})
        }

        const animal = await AnimalService.delete(params.id, user.id)

        return response.ok({ message: `Animal ${animal.identification} excluído com sucesso`})
    }

    async update({ request, response, auth, params }: HttpContext) {
        const user = auth.user

        if(!user) {
            return response.unauthorized({ message: 'Usuário não autenticado'})
        }

        const data = request.only([
            'identification',
            'type',
            'breed',
            'birthDate',
            'status'
        ])

        const payload = await updateAnimalValidator.validate(data)

        const animal = await AnimalService.update(
            params.id, 
            user.id,
            {
                ...payload,
                birthDate: payload.birth_date ? DateTime.fromJSDate(payload.birth_date) : undefined
            } 
        )

        return response.ok(animal)
    }

    async show({ params, response, auth }: HttpContext) {
        const user = auth.user

        if(!user) {
            return response.unauthorized({ message: 'Usuário não autenticado'})
        }

        const animal = await AnimalService.findById(params.id, user.id)

        return response.ok(animal)
    }

    async index({ request, response, auth }: HttpContext) {
        const user = auth.user

        if(!user) {
            return response.unauthorized({ message: 'Usuário não autenticado'})
        }

        const filters = {
              type: request.input('type'),
              status: request.input('status'),
              breed: request.input('breed'),
              search: request.input('search'),
              page: Number(request.input('page', 1)),
              limit: Number(request.input('limit', 10))
        }

        const animals = await AnimalService.list(user.id, filters)

        return response.ok(animals)
    }
}