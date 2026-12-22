import {createServer} from 'node:http'; import {readFile} from 'node:fs/promises'; import {extname,join} from 'node:path';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json'};
const port=process.env.PORT||5173;
createServer(async(req,res)=>{let p=decodeURIComponent(req.url.split('?')[0]); if(p==='/')p='/index.html';
 try{const f=await readFile(join(process.cwd(),p)); res.writeHead(200,{'Content-Type':types[extname(p)]||'text/plain'}); res.end(f);}
 catch{res.writeHead(404);res.end('Not found');}}).listen(port,()=>console.log(`http://localhost:${port}`));
