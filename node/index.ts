import type { ClientsConfig, ServiceContext, RecorderState } from '@vtex/api'
import { LRUCache, Service } from '@vtex/api'

import { Clients } from './clients'
import { errorHandler, products, status } from './middlewares'

const TIMEOUT_MS = 2000

declare const metrics: any

const memoryCache = new LRUCache<string, any>({ max: 5000 })

if (typeof metrics !== 'undefined' && metrics.trackCache) {
  metrics.trackCache('saphire-cache', memoryCache)
}

const clients: ClientsConfig<Clients> = {
  default: {
    retries: 2,
    timeout: TIMEOUT_MS,
  },
  status: {
    memoryCache,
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
    products: [errorHandler, products],
    status: [errorHandler, status],
  },
})
