type SlaughterDTO = {
    target_weight: number
    minimum_age_months: number
    daily_gain: number
}

export class SlaughterService {
  public static async getSettings(userId: number) {

  }

  public static async updateSettings(userId: number, payload: SlaughterDTO) {

  }
  
  public static async estimateForAnimal(userId: number, animalId: number) {

  }
  
  public static async estimateForAll(userId: number) {

  }
  
  public static async getSlaughterStatus(userId: number, animalId: number) {

  }
}