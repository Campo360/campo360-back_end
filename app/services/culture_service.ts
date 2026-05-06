import Culture from "#models/culture";
import { DateTime } from "luxon";
import { CultureStatus } from "../constants/culture_status.js";

type CreateCultureDTO = {
  cultureName: string
  area: number
  plantingDate: DateTime
  status: CultureStatus
  userId: number
}

export class CultureService {
  public static async create(data: CreateCultureDTO) {
    const cultureExists = await Culture.query()
      .where('culture_name', data.cultureName)
      .where('user_id', data.userId)
      .first()

      if(cultureExists) {
        throw new Error('CULTURE_ALREADY_EXISTS')
      }

      return Culture.create(data)
  }

  public static async update(id: number, userId: number, payload: Partial<CreateCultureDTO>) {
    const culture = await Culture.query()
      .where('id', id)
      .where('user_id', userId)
      .firstOrFail()

    culture.merge(payload)
    await culture.save()

    return culture
  }
  
  public static async delete(id: number, userId: number) {
    const culture = await Culture.query()
      .where('id', id)
      .where('user_id', userId)
      .firstOrFail()

      await culture.delete()

      return culture
  }


  public static async findById(id: number, userId: number) {
    return Culture.query()
      .where('id', id)
      .where('user_id', userId)
      .firstOrFail()
  }

  public static async calculateEstimateHarvestDate(id: number, userId: number) {
    const culture = await Culture.query()
      .where('id', id)
      .where('user_id', userId)
      .firstOrFail()
    
      return culture.plantingDate.plus({ days: culture.harvestDays})
  }
}