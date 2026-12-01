import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {config} from '../src/config.mjs';
const files=[];
function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())walk(file);else files.push(file);}}
walk('dist');
let pages=0,links=0;
for(const file of files){
 assert(!/\.(?:env|pem|key|jks|keystore|aab)$/.test(file),'Private/non-customer artifact');
 if(!file.endsWith('.html'))continue;
 pages++;const text=fs.readFileSync(file,'utf8');
 assert(text.includes('<h1>'),`${file}: missing heading`);
 assert(!/href=["'](?:#|javascript:)["']/.test(text),`${file}: placeholder link`);
 const match=text.match(/<script id="page-data" type="application\/json">(.*?)<\/script>/s);
 assert(match,`${file}: missing page data`);const data=JSON.parse(match[1]);
 assert.equal(data.apiBase,config.apiBase);
 for(const match of text.matchAll(/(?:href|src)="(\/[^"#]*)(?:#[^"]*)?"/g)){
  const p=decodeURIComponent(match[1]);let target=path.join('dist',p);
  if(p.endsWith('/'))target=path.join(target,'index.html');
  assert(fs.existsSync(target),`${file}: missing ${p}`);links++;
 }
}
const apk=fs.readFileSync(path.join('dist',config.apk));
assert.equal(crypto.createHash('sha256').update(apk).digest('hex'),config.apkSha256);
assert.equal(apk.readUInt16LE(0),0x4b50);
assert(fs.readFileSync('dist/privacy/index.html','utf8').includes('connection'));
assert(fs.readFileSync('dist/delete-account/index.html','utf8').includes('Nothing is submitted by this page alone'));
assert.equal(pages,60);
console.log(`${pages} pages and ${links} internal links checked. APK checksum matches. No placeholder downloads.`);
