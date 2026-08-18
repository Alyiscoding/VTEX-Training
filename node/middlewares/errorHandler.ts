import type { ServiceContext } from '@vtex/api'
import type { Clients } from '../clients'

export async function errorHandler(
  ctx: ServiceContext<Clients>,
  next: () => Promise<any>
) {
  try {
    ctx.set('Access-Control-Allow-Origin', '*')
    ctx.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Vtex-Use-Https')
    ctx.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')

    if (ctx.method === 'OPTIONS') {
      ctx.status = 204
      return
    }

    await next()
  } catch (error: any) {
    ctx.vtex.logger.error({
      message: 'Middleware Execution Error',
      error: error.message || error,
      stack: error.stack,
    })

    ctx.status = error.status || error.statusCode || 500
    ctx.body = {
      error: true,
      message: error.message || 'Internal Server Error in VTEX Backend Service',
      code: error.code || 'UNKNOWN_ERROR',
    }
  }
}
