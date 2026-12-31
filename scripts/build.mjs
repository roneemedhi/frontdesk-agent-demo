import {cpSync,rmSync,mkdirSync,existsSync} from 'node:fs';
rmSync('dist',{recursive:true,force:true}); mkdirSync('dist');
for(const p of ['index.html','src','public','_headers','health.json','theme.js']) if(existsSync(p)) cpSync(p,'dist/'+p,{recursive:true});
console.log('Built dist/ (static, zero dependencies)');
