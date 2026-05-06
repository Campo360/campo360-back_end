/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import CulturesController from '#controllers/cultures_controller'
import UsersController from '#controllers/users_controller'
import router from '@adonisjs/core/services/router'
import { middleware } from './kernel.js'

const AuthController = () => import('#controllers/auth_controller')

router.group(() => {
  router.post('/login', [AuthController, 'login'])
}).prefix('api/v1')

router.group(() => {
  router.post('/logout', [AuthController, 'logout'])

  router.resource('/users', UsersController).apiOnly()
  router.resource('/cultures', CulturesController).apiOnly()
}).prefix('/api/v1').use(middleware.auth())
