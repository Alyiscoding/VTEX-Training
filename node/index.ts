import { Service } from '@vtex/api'
import { hello } from './middlewares/hello'

export default new Service({
  routes: {
    hello: [hello],
  },
})
