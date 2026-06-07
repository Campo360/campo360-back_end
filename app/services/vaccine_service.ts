import Vaccine from '#models/vaccine'
import Animal from '#models/animal'
import { DateTime } from 'luxon'

type VaccineDTO = {
  vaccineType: string
  applicationDate: DateTime
  nextDoseDate?: DateTime
  responsible?: string
  observations?: string
}

export class VaccineService {
  public static async create(userId: number, animalId: number, payload: VaccineDTO) {
    await Animal.query().where('id', animalId).where('user_id', userId).firstOrFail()

    return Vaccine.create({
      animalId,
      vaccineType: payload.vaccineType,
      applicationDate: payload.applicationDate,
      nextDoseDate: payload.nextDoseDate ?? null,
      responsible: payload.responsible ?? null,
      observations: payload.observations ?? null,
    })
  }

  public static async listByAnimal(userId: number, animalId: number) {
    await Animal.query().where('id', animalId).where('user_id', userId).firstOrFail()

    return Vaccine.query()
      .where('animal_id', animalId)
      .orderBy('application_date', 'desc')
  }

  public static async update(userId: number, vaccineId: number, payload: Partial<VaccineDTO>) {
    const vaccine = await Vaccine.query()
      .join('animals', 'animals.id', 'vaccines.animal_id')
      .where('vaccines.id', vaccineId)
      .where('animals.user_id', userId)
      .select('vaccines.*')
      .firstOrFail()

    vaccine.merge({
      vaccineType: payload.vaccineType,
      applicationDate: payload.applicationDate,
      nextDoseDate: payload.nextDoseDate ?? vaccine.nextDoseDate,
      responsible: payload.responsible ?? vaccine.responsible,
      observations: payload.observations ?? vaccine.observations,
    })

    await vaccine.save()

    return vaccine
  }

  public static async delete(userId: number, vaccineId: number) {
    const vaccine = await Vaccine.query()
      .join('animals', 'animals.id', 'vaccines.animal_id')
      .where('vaccines.id', vaccineId)
      .where('animals.user_id', userId)
      .select('vaccines.*')
      .firstOrFail()

    await vaccine.delete()

    return vaccine
  }
}
