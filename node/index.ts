import type { ClientsConfig, ServiceContext, RecorderState } from '@vtex/api'
import { LRUCache, Service } from '@vtex/api'

import { Clients } from './clients'
import {
  errorHandler,
  hello,
  listProducts,
  searchById,
  searchBySlug,
  searchByRef,
  searchByBrand,
  searchByCategory,
  getRandomQuote,
} from './middlewares'

const TIMEOUT_MS = 2000

const memoryCache = new LRUCache<string, any>({ max: 5000 })

declare const metrics: any
if (typeof metrics !== 'undefined' && metrics.trackCache) {
  metrics.trackCache('catalog-cache', memoryCache)
}

const clients: ClientsConfig<Clients> = {
  implementation: Clients,
  options: {
    default: {
      retries: 2,
      timeout: TIMEOUT_MS,
    },
    catalog: {
      memoryCache,
    },
  },
}

declare global {
  type Context = ServiceContext<Clients, State>

  interface State extends RecorderState {
    code?: number
  }
}

export default new Service({
  clients,
  routes: {
    hello: [errorHandler, hello],
    products: [errorHandler, listProducts],
    productById: [errorHandler, searchById],
    productBySlug: [errorHandler, searchBySlug],
    productByRef: [errorHandler, searchByRef],
    productByBrand: [errorHandler, searchByBrand],
    productByCategory: [errorHandler, searchByCategory],
    quote: [errorHandler, getRandomQuote],
  },
})
