// Facultatif. Depuis le dossier noel, exécuter « node exporter.mjs ».
// Le résultat est écrit à côté du dossier, sans modifier le site source.
import { readFileSync, writeFileSync } from 'node:fs';
const path = name => new URL(name,import.meta.url);
const read = name => readFileSync(path(name),'utf8');
const inline = (file,type) => 'data:'+type+';base64,'+readFileSync(path(file)).toString('base64');
const styles = read('css/style.css')
  .replace(/\.\.\/(assets\/fonts\/[\w-]+\.woff2)/g,(_,src)=>inline(src,'font/woff2'))
  .replace('../assets/textures/papier.jpg',()=>inline('assets/textures/papier.jpg','image/jpeg'));
const licenses=['Caveat','CormorantGaramond','Parisienne'].map(name=>read('assets/fonts/OFL-'+name+'.txt')).join('\n');
const code=[];
let html=read('index.html').replace(/  <script defer src="([^"]+)"><\/script>\n/g,(_,src)=>{
  code.push(read(src));
  return '';
});
const config=code.shift().replace(/<\/script/gi,'<\\/script');
const file=config.match(/\bsrc\s*:\s*["']([^"']+)["']/)?.[1];
if(!file) throw new Error("Vérifie le chemin audio dans js/config.js.");
const music=readFileSync(path(file)).toString('base64');
const seal=inline('assets/textures/sceau.svg','image/svg+xml');
html=html.replace(/  <link rel="preload".*\n/g,'')
 .replace('<title>Une lettre de Noël</title>',()=>'<title>Une lettre de Noël</title>\n<script>\n'+config+'\n</script>')
 .replaceAll('assets/textures/sceau.svg',seal)
 .replace('<link rel="stylesheet" href="css/style.css">',()=>'<style>\n'+styles+'\n</style>')
 .replace('<link rel="stylesheet" href="css/verso.css">',()=>'<style>\n'+read('css/verso.css')+'\n</style>')
 .replace('</body>',()=>'<script>\nwindow.NOEL.audio.src=URL.createObjectURL(new Blob([Uint8Array.from(atob("'+music+'"),c=>c.charCodeAt(0))],{type:"audio/mpeg"}));\n'+code.join('\n')+'\n</script>\n<!--\n'+licenses.replaceAll('--','—')+'\n-->\n</body>');
writeFileSync(path('../Une lettre de Noël.html'),html);
