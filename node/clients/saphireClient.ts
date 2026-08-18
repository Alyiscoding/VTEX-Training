import type { InstanceOptions, IOContext } from '@vtex/api'
import { ExternalClient } from '@vtex/api'

export class SaphireClient extends ExternalClient {
  constructor(context: IOContext, options?: InstanceOptions) {
    super('https://httpbin.org', context, {
      ...options,
      headers: {
        ...options?.headers,
        'X-Vtex-Use-Https': 'true',
        'Proxy-Authorization': context.authToken,
      },
    })
  }

  public async getExternalStatus(): Promise<any> {
    return this.http.get('/get', {
      metric: 'saphire-external-status-get',
    })
  }

  public async getCatalogHighlights(): Promise<any[]> {
    return [
      {
        id: '1',
        name: 'Saphire Diamond Choker',
        category: 'Jewelry',
        price: 1250.0,
        inStock: true,
        badge: 'Bestseller',
      },
      {
        id: '2',
        name: 'Velvet Evening Gown',
        category: 'Apparel',
        price: 890.0,
        inStock: true,
        badge: 'New Arrival',
      },
      {
        id: '3',
        name: 'Gold Signet Ring',
        category: 'Accessories',
        price: 450.0,
        inStock: false,
        badge: 'Pre-order',
      },
    ]
  }
}
