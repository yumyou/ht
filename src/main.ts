// main.ts
import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import '../node_modules/pdfjs-dist/build/pdf.worker.mjs'
import App from './App.vue'

const app = createApp(App)

app.use(ElementPlus)
app.mount('#app')