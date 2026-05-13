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

router.group(() => {
  router.group(() => {
    router.post('/login', [AuthController, 'login'])
  })

  router.group(() => {
    router.post('/logout', [AuthController, 'logout'])
    
    router.resource('users', UsersController).apiOnly()
    router.resource('cultures', CulturesController).apiOnly()
    router.resource('animals', AnimalsController).apiOnly()

    router.post('/cultures/:cultureId/losses',[LossesController, 'store'])
    router.get('/cultures/:cultureId/losses',[LossesController, 'index'])
    router.delete('/cultures/:cultureId/losses/:id',[LossesController, 'destroy'])

    router.post('/animals/:animalId/weights', [WeightsController, 'store'])
    router.get('/animals/:animalId/weights', [WeightsController, 'index'])
    router.delete('/animals/:animalId/weights/:id', [WeightsController, 'destroy'])

    router.post('/slaughter/settings', [SlaughtersController, 'store'])
    router.put('/slaughter/settings', [SlaughtersController, 'update'])
    router.get('/slaughter/settings', [SlaughtersController, 'showSettings'])
    router.get('/animals/:animalId/slaughter-estimate', [SlaughtersController,'showEstimate'])
    router.get('/slaughter/estimates', [SlaughtersController, 'index'])
  }).use(middleware.auth())
}).prefix('/api/v1')

