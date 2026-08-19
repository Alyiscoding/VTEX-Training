import { IOClients } from '@vtex/api'
import { CatalogClient } from './catalog'
import { QuoteClient } from './quote'

export class Clients extends IOClients {
  public get catalog() {
    return this.getOrSet('catalog', CatalogClient)
  }

  public get quote() {
    return this.getOrSet('quote', QuoteClient)
  }
}
