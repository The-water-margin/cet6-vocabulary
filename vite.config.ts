import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
export default defineConfig(({command,mode})=>{
 const privateFile=fileURLToPath(new URL('./src/data/vocabulary.json',import.meta.url));
 const usePrivate=(command==='serve'||mode==='personal')&&existsSync(privateFile);
 return {base:'./',plugins:[react()],resolve:{alias:{'virtual:vocabulary':usePrivate?privateFile:fileURLToPath(new URL('./src/data/catalog.json',import.meta.url))}},build:{outDir:mode==='personal'?'dist-local':'dist',emptyOutDir:true},server:{port:5176,strictPort:true}};
});
