import { DateTime } from "luxon"
import { LossCauses } from "../constants/loss_causes.js"
import { LossUnits } from "../constants/loss_units.js"
import Loss from "#models/loss"
import db from "@adonisjs/lucid/services/db"

type CreateLossDTO = {
      lossDate: DateTime
      quantity: number
      cause: LossCauses
      unit: LossUnits
      observations: string
}

export class LossService {
  // criar perda
  // validar se a cultura pertence ao usuário
  // join na tabela de culturas e depois em usuarios

  public static async create(data: CreateLossDTO) {
    
  }

  // listar perdas por cultura
  public static async findById() {
    
  }

  // listar perdas por período
  public static async findByPeriod() {

  }

  // excluir perda

  public static async delete() {

  }
}