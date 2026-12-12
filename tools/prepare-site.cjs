const {root,dest,bundle}=require('./build.cjs')
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const html=fs.readFileSync(dest)
if(!html.equals(Buffer.from(bundle())))throw Error('Offline build differs from the current game. Run npm run build first.')
const folder=path.join(root,'docs')
fs.mkdirSync(folder,{recursive:true})
const previous=path.join(root,'backups',String(Date.now()),'docs')
for(const [filename,data] of [['index.html',html],['.nojekyll',Buffer.alloc(0)]]){
 const file=path.join(folder,filename),exists=fs.existsSync(file)
 if(exists){
  if(fs.readFileSync(file).equals(data))continue
  fs.mkdirSync(previous,{recursive:true})
  fs.copyFileSync(file,path.join(previous,filename),fs.constants.COPYFILE_EXCL)
 }
 fs.writeFileSync(file,data,{flag:exists?'w':'wx'})
}
console.log('Static site: docs/index.html',crypto.createHash('sha256').update(html).digest('hex'))
