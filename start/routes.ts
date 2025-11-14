/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import UsersController from '#controllers/users_controller'
import router from '@adonisjs/core/services/router'
import { middleware } from './kernel.js'

const AuthController = () => import('#controllers/auth_controller')

router.group(() => {
  router.post('login', [AuthController, 'login'])
  router.post('logout', [AuthController, 'logout'])

  router.resource('users', UsersController).apiOnly().use(['store', 'update', 'destroy'], middleware.checkPermission())
})
