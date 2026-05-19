import type { HttpContext } from '@adonisjs/core/http'
import { DashboardService } from '#services/dashboard_service'

export default class DashboardController {
  async summary({ response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    try {
      const summary = await DashboardService.summary(user.id)

      return response.ok(summary)
    } catch (error: any) {
      return response.badRequest({ message: error.message })
    }
  }
}
