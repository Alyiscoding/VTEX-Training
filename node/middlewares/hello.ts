export async function hello(ctx: any, next: () => Promise<any>) {
  ctx.status = 200
  ctx.body = {
    message: 'Hello Ali From Custom API',
  }
  await next()
}
