import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { useAuthStore } from './stores/auth'

import App from './App.vue'
import router from './router/index.ts'
import './assets/main.css'

const app = createApp(App)

app.use(createPinia())
const auth = useAuthStore()
auth.loadProfile().catch(console.error)
app.use(router)

app.mount('#app')
