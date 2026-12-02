// Registers Vuetify, Pinia, and Vue Router on the app instance.

import { createPinia } from 'pinia'
import vuetify from './vuetify'
import router from '../router'
import type { App } from 'vue'

export function registerPlugins (app: App) {
  app
    .use(vuetify)
    .use(createPinia())
    .use(router)
}
