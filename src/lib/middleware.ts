import { createMiddleware } from '@tanstack/react-start'

export const loggingMiddleware = createMiddleware().server(async ({ next }) => {
  const start = Date.now()
  console.log('--- Server Middleware Start ---')
  const result = await next()
  const duration = Date.now() - start
  console.log(`--- Server Middleware End (Duration: ${duration}ms) ---`)
  return result
})
