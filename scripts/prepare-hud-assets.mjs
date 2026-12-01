import process from 'node:process';
import console from 'node:console';
import {Buffer} from 'node:buffer';
import {readFileSync,existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {inflateRawSync} from 'node:zlib';
import {join} from 'node:path';

const archive='docs/assets/Project_Epoch_HUD_52_assets.zip';
const expected='34c8cc497dafeea9e8365664ea94cc5a7fc10d1f5e06dbf1b7f3242bcaf52dfd';
const prefix='public/assets/ui/hud/';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
if(!existsSync(archive)){
  if(process.argv.includes('--require'))throw new Error('HUD artwork archive missing. See docs/assets/HUD_UPLOAD.md');
  console.warn('HUD artwork archive missing; using preview CSS fallback.');
  process.exit(0);
}
const bytes=readFileSync(archive);
if(sha(bytes)!==expected)throw new Error('HUD archive SHA256 mismatch');
const images=new Map();let manifest;
let offset=0;
while(offset+30<=bytes.length&&bytes.readUInt32LE(offset)===0x04034b50){
  const flags=bytes.readUInt16LE(offset+6),method=bytes.readUInt16LE(offset+8);
  const compressed=bytes.readUInt32LE(offset+18),size=bytes.readUInt32LE(offset+22);
  const nameLength=bytes.readUInt16LE(offset+26),extraLength=bytes.readUInt16LE(offset+28);
  const start=offset+30+nameLength+extraLength,end=start+compressed;
  if(flags!==0||![0,8].includes(method)||size>2_000_000||end>bytes.length)throw new Error('Invalid HUD archive entry');
  const path=bytes.subarray(offset+30,offset+30+nameLength).toString('utf8');
  const data=method===8?inflateRawSync(bytes.subarray(start,end),{maxOutputLength:2_000_000}):bytes.subarray(start,end);
  if(data.length!==size)throw new Error('Invalid HUD entry size');
  if(path==='hud-manifest.json')manifest=JSON.parse(data.toString('utf8'));
  else if(path.startsWith(prefix)&&/^[a-z0-9-]+\.png$/.test(path.slice(prefix.length))){
    if(images.has(path)||!data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))throw new Error('Invalid HUD PNG');
    images.set(path,data);
  }else if(path!=='README.txt')throw new Error('Unexpected HUD entry: '+path);
  offset=end;
}
if(images.size!==52||manifest?.version!==2||manifest.assets?.length!==52)throw new Error('HUD manifest count mismatch');
const checked=new Set();
for(const asset of manifest.assets){
  const data=images.get(asset.path);
  if(!data||checked.has(asset.path)||sha(data)!==asset.sha256)throw new Error('HUD PNG SHA256 mismatch: '+asset.path);
  checked.add(asset.path);
}
mkdirSync(prefix,{recursive:true});
for(const [path,data] of images)writeFileSync(join(prefix,path.slice(prefix.length)),data);
console.log('HUD artwork verified and prepared: '+images.size+' PNGs.');
