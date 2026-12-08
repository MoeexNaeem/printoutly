/**
 * PM2 config for printoutly.com.
 *
 * Its own app name and port, so it never touches other sites on the same server.
 * It listens on 127.0.0.1 only: the public reaches it through nginx.
 *
 *   pm2 start ecosystem.config.cjs     # first time
 *   pm2 save                           # keep it across reboots
 *   pm2 logs printoutly             # live logs
 *
 * Deploys after that: bash scripts/deploy.sh
 */
// The port setup.sh chose (it saves it in .port when 4800 is taken on the server).
const fs = require('fs')
const path = require('path')
const savedPort = (() => { try { return Number(fs.readFileSync(path.join(__dirname, '.port'), 'utf8').trim()) } catch { return 0 } })()
const PORT = Number(process.env.PORT) || savedPort || 4800
const INSTANCES = Number(process.env.PM2_INSTANCES) || 2

module.exports = {
  apps: [
    {
      name: 'printoutly',
      script: 'node_modules/next/dist/bin/next',
      args: `start -p ${PORT} -H 127.0.0.1`,
      exec_mode: 'cluster',
      instances: INSTANCES,
      autorestart: true,
      // Collect garbage before PM2's limit, recycle a worker before it can grow too large.
      node_args: `--max-old-space-size=${Number(process.env.NODE_HEAP_MB) || 1024}`,
      max_memory_restart: process.env.PM2_MAX_MEMORY || '1400M',
      exp_backoff_restart_delay: 200,
      kill_timeout: 8000,
      merge_logs: true,
      time: true,
      env: {
        NODE_ENV: 'production',
        PORT: String(PORT),
        PM2_INSTANCES: String(INSTANCES),
      },
    },
  ],
}
