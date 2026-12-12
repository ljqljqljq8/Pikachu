const fs=require("node:fs"), path=require("node:path");
const root=path.resolve(__dirname,"..");
function deps(pkg) { return require(require.resolve(pkg,{paths:[root,...(process.env.NODE_PATH||'').split(path.delimiter)]})) }
function bundle(){
 const js=deps("esbuild").buildSync({
    entryPoints:[path.join(root,"src/main.js")],bundle:true,format:"iife",target:"es2020",
    loader:{'.mp3':'binary'},write:false,minify:true,legalComments:"inline",charset:"utf8",
    nodePaths:(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean)
 }).outputFiles[0].text;
 const read=name=>fs.readFileSync(path.join(root,'src',name),'utf8');
 const license=fs.readFileSync(path.resolve(path.dirname(require.resolve("three")),"..","LICENSE"),"utf8");
 return read('index.html').replace('/*styles*/',()=>read('style.css')+'\n'+read('earhouse.css')+'\n'+read('bedroom.css')+'\n'+read('closet.css'))
   .replace('/*game*/',()=>js.replace(/<\/script/gi,'<\\/script'))+'\n<!-- Three.js\n'+license+' -->\n';
}
const dest=path.join(root,'output','妙蛙种子乐园.html');
if(require.main===module){
 const html=bundle();
 fs.mkdirSync(path.dirname(dest),{recursive:true});
 if(fs.existsSync(dest)){
   if(fs.readFileSync(dest,'utf8')===html){console.log('No changes');process.exit(0)}
   const backup=path.join(root,'backups',String(Date.now()));
   fs.mkdirSync(backup,{recursive:true});
   fs.copyFileSync(dest,path.join(backup,path.basename(dest)),fs.constants.COPYFILE_EXCL);
 }
 fs.writeFileSync(dest,html);
 console.log(dest,Buffer.byteLength(html));
}
module.exports={deps,bundle,dest,root};
