import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import User from '#models/user'

test.group('Auth login', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('connecte un utilisateur avec des identifiants valides et retourne un token fonctionnel', async ({
    client,
    assert,
  }) => {
    const email = 'login.test@esportleague.test'
    const password = 'Password123!'

    await User.create({
      fullName: 'Test Login',
      username: 'login_tester',
      email,
      password,
      role: 'user',
    })

    const response = await client.post('/api/v1/auth/login').json({
      email,
      password,
    })

    response.assertStatus(200)

    const body = response.body()
    assert.exists(body.data.token)
    assert.isString(body.data.token)
    assert.equal(body.data.user.email, email)
    assert.equal(body.data.user.username, 'login_tester')
    assert.notProperty(body.data.user, 'password')

    const profileResponse = await client
      .get('/api/v1/account/profile')
      .header('Authorization', `Bearer ${body.data.token}`)

    profileResponse.assertStatus(200)
  })

  test('refuse la connexion avec un mot de passe incorrect', async ({ client }) => {
    const email = 'wrong.password@esportleague.test'

    await User.create({
      fullName: 'Wrong Password',
      username: 'wrong_pwd_user',
      email,
      password: 'Password123!',
      role: 'user',
    })

    const response = await client.post('/api/v1/auth/login').json({
      email,
      password: 'MauvaisMotDePasse',
    })

    response.assertStatus(400)
  })

  test('refuse la connexion avec un email inexistant', async ({ client }) => {
    const response = await client.post('/api/v1/auth/login').json({
      email: 'inconnu@esportleague.test',
      password: 'Password123!',
    })

    response.assertStatus(400)
  })

  test('retourne une erreur de validation si le payload est invalide', async ({ client }) => {
    const response = await client.post('/api/v1/auth/login').json({
      email: 'pas-un-email',
    })

    response.assertStatus(422)
  })
})
