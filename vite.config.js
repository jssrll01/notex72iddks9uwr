import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { pwaOptions } from './pwa.config.js'
export default defineConfig({ base: './', plugins: [VitePWA(pwaOptions), react()] })
