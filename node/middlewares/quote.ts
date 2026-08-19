import type { ServiceContext } from '@vtex/api'
import type { Clients } from '../clients'

export async function getRandomQuote(ctx: ServiceContext<Clients>, next: () => Promise<any>) {
  const {
    clients: { quote },
  } = ctx

  try {
    const rawData = await quote.getRandomQuote()
    ctx.status = 200
    
    if (Array.isArray(rawData) && rawData.length > 0) {
      ctx.body = {
        content: rawData[0].q,
        author: rawData[0].a,
      }
    } else {
      ctx.body = rawData
    }
    
    // Prevent client caching for random requests
    ctx.set('Cache-Control', 'no-cache, no-store, must-revalidate')
  } catch (error: any) {
    ctx.status = error.response?.status || 500
    ctx.body = {
      error: true,
      message: error.message || 'Failed to fetch quote from external API',
    }
  }

  await next()
}
