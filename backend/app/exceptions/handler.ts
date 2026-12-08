import app from '@adonisjs/core/services/app'
import { type HttpContext, ExceptionHandler } from '@adonisjs/core/http'

export default class HttpExceptionHandler extends ExceptionHandler {
  /**
   * In debug mode, the exception handler will display verbose errors
   * with pretty printed stack traces.
   */
  protected debug = !app.inProduction

  /**
   * The method is used for handling errors and returning
   * response to the client
   */

async handle(error: unknown, ctx: HttpContext) {
  // Récupérer le code d'une éventuelle erreur MySQL
  const mysqlError = error as {
    code?: string
    errno?: number
  }

  if (
    mysqlError.code === 'ER_DUP_ENTRY' ||
    mysqlError.errno === 1062
  ) {
    return ctx.response.conflict({
      message: 'Une ressource avec ces informations existe déjà',
    })
  }

  if (
    mysqlError.code === 'ER_ROW_IS_REFERENCED_2' ||
    mysqlError.errno === 1451
  ) {
    return ctx.response.conflict({
      message: 'Impossible de supprimer cette ressource car elle est utilisée ailleurs',
    })
  }

  if (
    mysqlError.code === 'ER_NO_REFERENCED_ROW_2' ||
    mysqlError.errno === 1452
  ) {
    return ctx.response.unprocessableEntity({
      message: 'Une des ressources référencées est inexistante',
    })
  }

  // Laisser AdonisJS gérer toutes les autres erreurs
  return super.handle(error, ctx)
}


  /**
   * The method is used to report error to the logging service or
   * the a third party error monitoring service.
   *
   * @note You should not attempt to send a response from this method.
   */
  async report(error: unknown, ctx: HttpContext) {
    return super.report(error, ctx)
  }
}
