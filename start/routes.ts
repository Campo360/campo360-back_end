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

router.group(() => {
  router.group(() => {
    router.post('/login', [AuthController, 'login'])
  })

  router.group(() => {
    router.post('/logout', [AuthController, 'logout'])
    
    router.resource('users', UsersController).apiOnly()
    router.resource('cultures', CulturesController).apiOnly()

    router.post('/cultures/:cultureId/losses',[LossesController, 'store'])
    router.get('/cultures/:cultureId/losses',[LossesController, 'index'])
    router.delete('/cultures/:cultureId/losses/:id',[LossesController, 'destroy'])
  }).use(middleware.auth())
}).prefix('/api/v1')

