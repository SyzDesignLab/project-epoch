import process from 'node:process';
import console from 'node:console';
import {Buffer} from 'node:buffer';
import {existsSync,readFileSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {inflateRawSync} from 'node:zlib';
import {join} from 'node:path';
const archive='docs/art/raptor/candidates/Project_Epoch_Raptor_Master_Candidates_00a.zip';
const prefix='public/assets/sprites/creatures/raptor/master';
const expectedHash='3f9b28af895522fc7b418116b803859fd90e12f06bade8058b32a8eabbb15918';
const directions=['N','NE','E','SE','S','SW','W','NW'];
const files=directions.map(d=>'raptor_master_'+d.toLowerCase()+'.png');
const sha=data=>createHash('sha256').update(data).digest('hex');
mkdirSync(prefix,{recursive:true});
const manifest=JSON.parse(readFileSync('docs/art/raptor/RAPTOR_ANIMATION_MANIFEST.json','utf8'));
if(manifest.masterCandidatePackage?.status==='rejected-do-not-upload'){
 for(const name of files)rmSync(join(prefix,name),{force:true});
 writeFileSync(join(prefix,'candidate-status.json'),JSON.stringify({status:'rejected',directions:[]}));
 if(process.argv.includes('--require'))throw new Error('Raptor Master candidate rejected: forelimb anatomy; redraw required.');
 console.warn('DRAFT: Raptor Master candidate rejected; no rejected images available.');
}else if(!existsSync(archive)){
 for(const name of files)rmSync(join(prefix,name),{force:true});
 writeFileSync(join(prefix,'candidate-status.json'),JSON.stringify({status:'missing',directions:[]}));
 if(process.argv.includes('--require'))throw new Error('Raptor Master candidate archive missing: '+archive);
 console.warn('DRAFT: Raptor Master candidate archive missing; no candidate images available.');
}else{
 const bytes=readFileSync(archive);
 if(sha(bytes)!==expectedHash)throw new Error('Raptor Master archive SHA256 mismatch');
 const entries=new Map();let offset=0;
 const allowed=new Set([...files,'candidate-source.png','candidate-index.json']);
 while(offset+30<=bytes.length&&bytes.readUInt32LE(offset)===0x04034b50){
  const flags=bytes.readUInt16LE(offset+6),method=bytes.readUInt16LE(offset+8),compressed=bytes.readUInt32LE(offset+18),size=bytes.readUInt32LE(offset+22),nameLength=bytes.readUInt16LE(offset+26),extraLength=bytes.readUInt16LE(offset+28);
  const start=offset+30+nameLength+extraLength,end=start+compressed;
  if(flags!==0||![0,8].includes(method)||size>2_000_000||end>bytes.length)throw new Error('Invalid Raptor Master archive entry');
  const name=bytes.subarray(offset+30,offset+30+nameLength).toString('utf8');
  if(!allowed.has(name)||entries.has(name))throw new Error('Unexpected/duplicate candidate entry: '+name);
  const data=method===8?inflateRawSync(bytes.subarray(start,end),{maxOutputLength:2_000_000}):bytes.subarray(start,end);
  if(data.length!==size)throw new Error('Invalid candidate entry size: '+name);
  entries.set(name,data);offset=end;
 }
 if(entries.size!==allowed.size)throw new Error('Incomplete candidate archive');
 const index=JSON.parse(entries.get('candidate-index.json').toString('utf8'));
 if(index.status!=='candidate-unapproved'||index.canvas.join(',')!=='512,512'||index.anchor.join(',')!=='256,384'||index.commonScale!==.8||index.directions.length!==8||sha(entries.get('candidate-source.png'))!==index.sourceSha256)throw new Error('Candidate index mismatch');
 const hashes=new Set();
 for(let i=0;i<directions.length;i++){
  const asset=index.directions[i],name=files[i],data=entries.get(name);
  if(asset.direction!==directions[i]||asset.filename!==name||asset.status!=='candidate-unapproved'||asset.anchor.join(',')!=='256,384'||asset.bytes!==data.length||sha(data)!==asset.sha256||hashes.has(asset.sha256))throw new Error('Candidate asset hash/index mismatch: '+name);
  if(!data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))||data.readUInt32BE(16)!==512||data.readUInt32BE(20)!==512||data[24]!==8||data[25]!==6)throw new Error('Expected 512x512 RGBA PNG: '+name);
  hashes.add(asset.sha256);
 }
 for(const name of files)writeFileSync(join(prefix,name),entries.get(name));
 writeFileSync(join(prefix,'candidate-status.json'),JSON.stringify({status:'candidate-unapproved',directions,anchor:[256,384],canvas:[512,512]}));
 console.log('Raptor Master candidate package verified: 8 distinct RGBA PNGs. Visual approval still pending.');
}
