import { ExternalClient, InstanceOptions, IOContext } from '@vtex/api'

export class QuoteClient extends ExternalClient {
  constructor(context: IOContext, options?: InstanceOptions) {
    super('https://zenquotes.io', context, options)
  }

  public async getRandomQuote(): Promise<any> {
    return this.http.get('/api/random', {
      metric: 'get-random-quote',
    })
  }
}
