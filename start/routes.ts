/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import router from '@adonisjs/core/services/router'
import { middleware } from './kernel.js'

const AuthController = () => import('#controllers/auth_controller')
const CulturesController = () => import('#controllers/cultures_controller')
const UsersController = () => import('#controllers/users_controller')
const LossesController = () => import('#controllers/losses_controller')
const AnimalsController = () => import('#controllers/animals_controller')
const WeightsController = () => import('#controllers/weights_controller')
const SlaughtersController = () => import('#controllers/slaughters_controller')
const CoopsController = () => import('#controllers/coops_controller')
const EggProductionsController = () => import('#controllers/egg_productions_controller')
const MachinesController = () => import('#controllers/machines_controller')
const DashboardController = () => import('#controllers/dashboard_controller')

router
  .group(() => {
    router.group(() => {
      router.post('/login', [AuthController, 'login'])
      router.post('/forgot-password', [AuthController, 'forgotPassword'])
      router.post('/reset-password', [AuthController, 'resetPassword'])
      router.post('/users', [UsersController, 'store'])
    })

    router
      .group(() => {
        router.post('/logout', [AuthController, 'logout'])

        router.post('/users/profile-image', [UsersController, 'uploadProfileImage'])
        router.delete('/users/profile-image', [UsersController, 'removeProfileImage'])

        router.resource('users', UsersController).apiOnly().except(['store'])
        router.resource('cultures', CulturesController).apiOnly()
        router.patch('/cultures/:id/harvest', [CulturesController, 'harvest'])
        router.resource('animals', AnimalsController).apiOnly()
        router.resource('coops', CoopsController).apiOnly()
        router.resource('machines', MachinesController).apiOnly()

        router.patch('/profile/location', [UsersController, 'updateLocation'])

        router.get('/dashboard/resumo', [DashboardController, 'summary'])

        router.post('/animals/:id/image', [AnimalsController, 'uploadImage'])
        router.delete('/animals/:id/image', [AnimalsController, 'removeImage'])

        router.post('/machines/:id/image', [MachinesController, 'uploadImage'])
        router.delete('/machines/:id/image', [MachinesController, 'removeImage'])

        router.post('/coops/:id/image', [CoopsController, 'uploadImage'])
        router.delete('/coops/:id/image', [CoopsController, 'removeImage'])

        router.post('/cultures/:cultureId/losses', [LossesController, 'store'])
        router.get('/cultures/:cultureId/losses', [LossesController, 'index'])
        router.delete('/cultures/:cultureId/losses/:id', [LossesController, 'destroy'])

        router.post('/animals/:animalId/weights', [WeightsController, 'store'])
        router.get('/animals/:animalId/weights', [WeightsController, 'index'])
        router.delete('/animals/:animalId/weights/:id', [WeightsController, 'destroy'])

        router.post('/slaughter/settings', [SlaughtersController, 'store'])
        router.put('/slaughter/settings', [SlaughtersController, 'update'])
        router.get('/slaughter/settings', [SlaughtersController, 'showSettings'])
        router.get('/animals/:animalId/slaughter-estimate', [SlaughtersController, 'showEstimate'])
        router.get('/slaughter/estimates', [SlaughtersController, 'index'])

        router.post('/coops/:coopId/egg-productions', [EggProductionsController, 'store'])
        router.get('/coops/:coopId/egg-productions', [EggProductionsController, 'index'])
        router.put('/egg-productions/:id', [EggProductionsController, 'update'])
        router.delete('/egg-productions/:id', [EggProductionsController, 'destroy'])
      })
      .use(middleware.auth())
  })
  .prefix('/api/v1')
