import 'dotenv/config'
import { buildApp } from './app'

const start = async () => {
  const app = await buildApp()
  const port = parseInt(process.env.PORT ?? '4000', 10)

  try {
    await app.listen({ port, host: '0.0.0.0' })
    console.log(`API running on http://localhost:${port}`)
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}

start()
