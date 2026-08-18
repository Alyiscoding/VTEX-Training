import { JanusClient, IOContext, InstanceOptions } from '@vtex/api'

export class CatalogClient extends JanusClient {
  constructor(context: IOContext, options?: InstanceOptions) {
    super(context, {
      ...options,
      headers: {
        ...options?.headers,
        VtexIdclientAutCookie: context.authToken,
        'X-Vtex-Use-Https': 'true',
        'X-Vtex-Account': context.account,
      },
    })
  }

  public async getProducts(from = 0, to = 9): Promise<any[]> {
    return this.http.get(`/api/catalog_system/pub/products/search?_from=${from}&_to=${to}`, {
      metric: 'get-products-list',
    })
  }

  public async getProductById(id: string): Promise<any[]> {
    return this.http.get(`/api/catalog_system/pub/products/search?fq=productId:${id}`, {
      metric: 'get-product-by-id',
    })
  }

  public async getProductBySlug(slug: string): Promise<any[]> {
    return this.http.get(`/api/catalog_system/pub/products/search/${slug}/p`, {
      metric: 'get-product-by-slug',
    })
  }

  public async getProductByRefCode(refCode: string): Promise<any[]> {
    // Check by alternateIds_RefCode or skuRefCode
    return this.http.get(`/api/catalog_system/pub/products/search?fq=alternateIds_RefCode:${refCode}`, {
      metric: 'get-product-by-refcode',
    })
  }

  public async getProductBySkuId(skuId: string): Promise<any[]> {
    return this.http.get(`/api/catalog_system/pub/products/search?fq=skuId:${skuId}`, {
      metric: 'get-product-by-skuid',
    })
  }

  public async getProductsByBrand(brandId: string): Promise<any[]> {
    return this.http.get(`/api/catalog_system/pub/products/search?fq=B:${brandId}`, {
      metric: 'get-products-by-brand',
    })
  }

  public async getProductsByCategory(categoryId: string): Promise<any[]> {
    return this.http.get(`/api/catalog_system/pub/products/search?fq=C:${categoryId}`, {
      metric: 'get-products-by-category',
    })
  }
}
