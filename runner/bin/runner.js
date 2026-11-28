#!/usr/bin/env node
import { main } from '../src/main.js'

let runner = null
let signals = 0
const stop = () => {
  /* The first Ctrl-C stops the runs and finishes them as stopped; a second
     one does not wait. */
  if (++signals > 1 || !runner) process.exit(130)
  console.log('Stopping…')
  runner.shutdown()
}
process.on('SIGINT', stop)
process.on('SIGTERM', stop)

const code = await main(process.argv.slice(2), {
  onRunner: (r) => {
    runner = r
  },
})
process.exit(code)
