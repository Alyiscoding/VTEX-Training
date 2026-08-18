import type { ServiceContext } from '@vtex/api'
import type { Clients } from '../clients'

export async function products(ctx: ServiceContext<Clients>, next: () => Promise<any>) {
  const {
    clients: { saphireClient },
  } = ctx

  const catalogItems = await saphireClient.getCatalogHighlights()

  ctx.status = 200
  ctx.set('Cache-Control', 'no-cache, no-store')
  ctx.body = {
    success: true,
    data: catalogItems,
    count: catalogItems.length,
    timestamp: new Date().toISOString(),
    account: ctx.vtex.account,
    workspace: ctx.vtex.workspace,
  }

  await next()
}
