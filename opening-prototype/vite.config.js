import {defineConfig} from 'vite';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({plugins:[tailwindcss()],resolve:{dedupe:['react','react-dom']},server:{host:'127.0.0.1',port:4173}});
