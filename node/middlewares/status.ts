import type { ServiceContext } from '@vtex/api'
import type { Clients } from '../clients'

export async function status(ctx: ServiceContext<Clients>, next: () => Promise<any>) {
  const {
    clients: { saphireClient },
  } = ctx

  let externalData = null
  try {
    externalData = await saphireClient.getExternalStatus()
  } catch (err: any) {
    ctx.vtex.logger.warn({ message: 'External status check fallback', error: err.message })
  }

  ctx.status = 200
  ctx.set('Cache-Control', 'no-cache')
  ctx.body = {
    service: 'nestoshpartneruae.asia',
    status: 'ONLINE',
    uptime: process.uptime(),
    vtexContext: {
      account: ctx.vtex.account,
      workspace: ctx.vtex.workspace,
      region: ctx.vtex.region,
    },
    externalConnection: externalData ? 'CONNECTED' : 'DISCONNECTED',
  }

  await next()
}
