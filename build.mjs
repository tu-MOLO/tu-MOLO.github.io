import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import MarkdownIt from './vendor/markdown-it.cjs';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const md=new MarkdownIt({html:false,linkify:true});
const posts=[];
for(const rel of fs.readdirSync('posts',{recursive:true})){
  const parts=rel.split(path.sep);
  if(parts.some(s=>s.startsWith('.'))||!/[.]md$/i.test(rel))continue;
  const file=path.join('posts',rel);
  if(!fs.statSync(file).isFile())continue;
  const stem=parts.pop().slice(0,-3);
  const index=parts.length&&/^readme$/i.test(stem);
  const id=(index?parts:[...parts,stem]).join('/');
  if(posts.some(p=>p.id===id))throw Error(`重复文章路径: ${id}`);
  const sidecar=file.slice(0,-3)+'.json';
  const metaFile=index&&!fs.existsSync(sidecar)?path.join(path.dirname(file),'meta.json'):sidecar;
  const meta=fs.existsSync(metaFile)?JSON.parse(fs.readFileSync(metaFile,'utf8')):{};
  const text=fs.readFileSync(file,'utf8').trim();
  const tokens=md.parse(text,{});
  const heading=tokens[0]?.tag==='h1'?tokens.splice(0,3)[1].content:null;
  const prefix=['posts',...parts.map(encodeURIComponent)].join('/');
  const asset=url=>/^(?:[a-z][\w+.-]*:|\/|#)/i.test(url)?url:`${prefix}/${url}`;
  let cover=meta.cover?asset(meta.cover):null;
  for(const token of tokens.flatMap(t=>t.children||[])){
    if(token.type==='image'){
      const src=asset(token.attrGet('src'));token.attrSet('src',src);cover??=src;
    }else if(token.type==='link_open')token.attrSet('href',asset(token.attrGet('href')));
  }
  posts.push({id,title:meta.title||heading||id,date:meta.date||'',tags:meta.tags||[],cover,text,html:md.renderer.render(tokens,md.options,{})});
}
posts.sort((a,b)=>b.date.localeCompare(a.date));
const about=md.render(fs.readFileSync('about.md','utf8'));
fs.writeFileSync('site/content.js',`const posts=${JSON.stringify(posts)};\nconst aboutHTML=${JSON.stringify(about)};\n`);
fs.mkdirSync('dist',{recursive:true});
fs.cpSync('site','dist',{recursive:true});
fs.cpSync('posts','dist/posts',{recursive:true});
console.log(`Built ${posts.length} posts`);
