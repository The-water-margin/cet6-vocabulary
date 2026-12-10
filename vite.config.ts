import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {fileURLToPath} from 'node:url';
export default defineConfig(({mode})=>{
 return {base:'./',plugins:[react()],resolve:{alias:{'virtual:vocabulary':fileURLToPath(new URL('./src/data/vocabulary.json',import.meta.url))}},build:{outDir:mode==='personal'?'dist-local':'dist',emptyOutDir:true},server:{port:5176,strictPort:true}};
});
