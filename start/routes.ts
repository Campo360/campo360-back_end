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

const AuthController = () => import('#controllers/auth_controller')

router.group(() => {
 // Login e logout
  router.post('login', [AuthController, 'login'])
  router.post('logout', [AuthController, 'logout'])


  // Usuários
  router.resource('users', UsersController).apiOnly()

  // Culturas
  router.resource('cultures', CulturesController).apiOnly()
})
