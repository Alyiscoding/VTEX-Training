import { IOClients } from '@vtex/api'
import { SaphireClient } from './saphireClient'

export class Clients extends IOClients {
  public get saphireClient() {
    return this.getOrSet('saphireClient', SaphireClient)
  }
}
