import process from 'node:process';
import console from 'node:console';
import {Buffer} from 'node:buffer';
import {readFileSync,existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {inflateRawSync} from 'node:zlib';
import {join} from 'node:path';

const prefix='public/assets/ui/hud/';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const archives=[
 {path:'docs/assets/Project_Epoch_HUD_52_assets.zip',hash:'34c8cc497dafeea9e8365664ea94cc5a7fc10d1f5e06dbf1b7f3242bcaf52dfd',count:52,version:2},
 {path:'docs/assets/Project_Epoch_HUD_layout_update.zip',hash:'c221dd0e1140b1533d2f9f68a9c9381810d758095bf3973364acb7c66912cd8a',count:12,version:3},
];
function readArchive(spec){
 if(!existsSync(spec.path)){
  if(process.argv.includes('--require'))throw new Error('HUD artwork archive missing: '+spec.path);
  console.warn('HUD artwork archive missing: '+spec.path);
  return new Map();
 }
 const bytes=readFileSync(spec.path);
 if(sha(bytes)!==spec.hash)throw new Error('HUD archive SHA256 mismatch: '+spec.path);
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
 if(images.size!==spec.count||manifest?.version!==spec.version||manifest.assets?.length!==spec.count)throw new Error('HUD manifest count mismatch');
 const checked=new Set();
 for(const asset of manifest.assets){
  const data=images.get(asset.path);
  if(!data||checked.has(asset.path)||sha(data)!==asset.sha256)throw new Error('HUD PNG SHA256 mismatch: '+asset.path);
  if(spec.version===3&&(data.readUInt32BE(16)!==asset.width||data.readUInt32BE(20)!==asset.height))throw new Error('HUD PNG dimension mismatch: '+asset.path);
  checked.add(asset.path);
 }
 console.log('HUD artwork verified: '+spec.count+' PNGs from '+spec.path);
 return images;
}
const images=new Map();
for(const spec of archives)for(const [path,data] of readArchive(spec))images.set(path,data);
if(process.argv.includes('--require')&&images.size!==54)throw new Error('HUD merged asset count mismatch');
mkdirSync(prefix,{recursive:true});
for(const [path,data] of images)writeFileSync(join(prefix,path.slice(prefix.length)),data);
console.log('HUD artwork verified and prepared: '+images.size+' PNGs.');
