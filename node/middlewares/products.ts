import type { ServiceContext } from '@vtex/api'
import type { Clients } from '../clients'

export async function listProducts(ctx: ServiceContext<Clients>, next: () => Promise<any>) {
  const from = ctx.query._from ? parseInt(ctx.query._from as string, 10) : 0
  const to = ctx.query._to ? parseInt(ctx.query._to as string, 10) : 9

  const data = await ctx.clients.catalog.getProducts(from, to)
  ctx.status = 200
  ctx.body = data
  await next()
}

export async function searchById(ctx: ServiceContext<Clients>, next: () => Promise<any>) {
  const { id } = ctx.vtex.route.params
  const data = await ctx.clients.catalog.getProductById(id as string)

  if (!data || data.length === 0) {
    ctx.status = 404
    ctx.body = { error: true, message: `Product with ID ${id} not found` }
    return
  }

  ctx.status = 200
  ctx.body = data[0]
  await next()
}

export async function searchBySlug(ctx: ServiceContext<Clients>, next: () => Promise<any>) {
  const { slug } = ctx.vtex.route.params
  let data = await ctx.clients.catalog.getProductBySlug(slug as string)

  // Fallback: If slug search returns empty, check if slug is Product ID or SKU ID
  if (!data || data.length === 0) {
    ctx.vtex.logger.warn({ message: `Product slug lookup empty for ${slug}, checking ID fallbacks` })
    
    // Try Product ID lookup
    data = await ctx.clients.catalog.getProductById(slug as string)
    
    // Try SKU ID lookup if still empty
    if (!data || data.length === 0) {
      data = await ctx.clients.catalog.getProductBySkuId(slug as string)
    }
  }

  if (!data || data.length === 0) {
    ctx.status = 404
    ctx.body = { error: true, message: `Product lookup failed for search term: ${slug}` }
    return
  }

  ctx.status = 200
  ctx.body = data[0]
  await next()
}

export async function searchByRef(ctx: ServiceContext<Clients>, next: () => Promise<any>) {
  const { refCode } = ctx.vtex.route.params
  const data = await ctx.clients.catalog.getProductByRefCode(refCode as string)

  if (!data || data.length === 0) {
    ctx.status = 404
    ctx.body = { error: true, message: `Product with Reference Code ${refCode} not found` }
    return
  }

  ctx.status = 200
  ctx.body = data[0]
  await next()
}

export async function searchByBrand(ctx: ServiceContext<Clients>, next: () => Promise<any>) {
  const { brandId } = ctx.vtex.route.params
  const data = await ctx.clients.catalog.getProductsByBrand(brandId as string)

  ctx.status = 200
  ctx.body = data
  await next()
}

export async function searchByCategory(ctx: ServiceContext<Clients>, next: () => Promise<any>) {
  const { categoryId } = ctx.vtex.route.params
  const data = await ctx.clients.catalog.getProductsByCategory(categoryId as string)

  ctx.status = 200
  ctx.body = data
  await next()
}
