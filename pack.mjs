// Build the downloadable, file://-compatible edition with no external requests.
import { readFileSync,writeFileSync } from 'node:fs';
import {fileURLToPath} from 'node:url';
const read=(name,enc='utf8')=>readFileSync(new URL('./dist/'+name,import.meta.url),enc);
const asData=file=>{
  const mime={mp4:'video/mp4',svg:'image/svg+xml',webp:'image/webp',png:'image/png',woff2:'font/woff2'}[file.split('.').pop()];
  if(!mime)throw Error('Unknown asset type '+file);
  return 'data:'+mime+';base64,'+read(file,'base64');
};
const stylesheet=file=>read(file).replace(/url\("([^"]+)"\)/g,(_,asset)=>'url("'+asData(asset)+'")');
const notice=['Fusion','Press'].map(font=>read('assets/LICENSE-'+font+'.txt')).join('\n\n');
const out=read('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,file)=>'<style>\n'+stylesheet(file)+'\n</style>')
  .replace('src="assets/readln.mp4"',()=> 'src="'+asData('assets/readln.mp4')+'"')
  .replace('href="assets/xy.svg"',()=> 'href="'+asData('assets/xy.svg')+'"')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>\n'+read(file).replace(/<\/script/gi,'<\\/script')+'\n</script>')
  .replace('</body>',()=>'<script type="text/plain" id="font-licenses">\n'+notice+'\n</script>\n</body>');
if(/<(?:script|link|img).*?(?:src|href)="(?!data:)/i.test(out))throw Error('Unresolved external reference');
const path=fileURLToPath(new URL('../字符对决.html',import.meta.url));
writeFileSync(path,out);
console.log('Created '+path);
