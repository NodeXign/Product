import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {zipSync,strToU8} from 'fflate';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const hostname=process.env.VERCEL_PROJECT_PRODUCTION_URL;
const origin=hostname?new URL('https://'+hostname).origin:'https://citipedia-street-reimaginer.vercel.app';
const trialDir=path.join(root,'public/trial');
await mkdir(trialDir,{recursive:true});
const guide=(await readFile(path.join(root,'templates/CITIPEDIA-Trial.md'),'utf8')).replaceAll('{{SITE_ORIGIN}}',origin);
await writeFile(path.join(trialDir,'CITIPEDIA-Trial.md'),guide);
const plugin={};
async function collectPlugin(dir=''){
  for(const entry of await readdir(path.join(root,'plugin/ctpdl-plugin',dir),{withFileTypes:true})){
    const relative=dir?dir+'/'+entry.name:entry.name;
    if(entry.isDirectory())await collectPlugin(relative);
    else if(entry.isFile())plugin[relative]=new Uint8Array(await readFile(path.join(root,'plugin/ctpdl-plugin',relative)));
  }
}
await collectPlugin();
await writeFile(path.join(trialDir,'CITIPEDIA-Plugin.zip'),zipSync(plugin,{level:6}));

const trial={
  'CITIPEDIA-Trial.md':strToU8(guide),
  'START-HERE.txt':strToU8(`CITIPEDIA 街道焕新 · 试用版\n\nLevel 1：在自己的 ChatGPT 上传 CITIPEDIA-Trial.md 和街景，再提出要求。\nLevel 2：按 ${origin}/install.html 上传 CITIPEDIA-Plugin.zip 安装自己的 ChatGPT Plugin，无需部署服务。\nMCP：${origin}/mcp\n\n解压后可在浏览器打开 demo/index.html，直接拖动图片中的手柄。demo/ 是合成场景；samples/ 含发布者提供的校园原图和真实出图测试，见 samples/README.md。\n图片由你自己的 ChatGPT 生成，使用你的账号功能与额度；不是施工设计。\n`),
  'FORWARD-TO-FRIENDS.txt':strToU8(`CITIPEDIA 街道焕新免费试用：${origin}\n上传 Markdown 和街景照片，或按安装指南上传 CITIPEDIA-Plugin.zip 创建自己的 ChatGPT Plugin。\n无需共享 API Key。实际出图使用自己的 ChatGPT。\n`),
  'DEMO-PROVENANCE.txt':strToU8('The base street is AI-generated and fictional. A/B/C/D are separately generated edits of the same base. Only the corrected B image is included. The JPEG brand logo is unchanged; the small PNG is a palette-encoded copy for ChatGPT. The campus sample is publisher-supplied, with a separate actual ChatGPT edit; see samples/README.md. No measured site data.\n')
};
for(const name of ['demo/index.html','demo/before-synthetic.png','demo/A-quick-build.png','demo/B-protected.png','demo/C-green-street.png','demo/D-people-first.png','assets/citipedia-logo.jpg','assets/citipedia-icon.png','samples/index.html','samples/campus-original.png','samples/campus-B-generated.png','samples/README.md','samples/B-edit-prompt.txt'])trial[name]=new Uint8Array(await readFile(path.join(root,'public',name)));
trial['CITIPEDIA-Plugin.zip']=new Uint8Array(await readFile(path.join(trialDir,'CITIPEDIA-Plugin.zip')));
await writeFile(path.join(trialDir,'CITIPEDIA-Trial.zip'),zipSync(trial,{level:6}));

const source={};
for(const name of ['package.json','package-lock.json','vercel.json','README.md','dev-server.mjs'])source[name]=new Uint8Array(await readFile(path.join(root,name)));
// Vercel CLI may omit ignore files from the uploaded build context.
const ignoreDefaults={
  '.gitignore':'node_modules/\n.vercel/\n.env*\nartifacts/\npublic/trial/*.zip\npublic/trial/CITIPEDIA-Trial.md\n',
  '.vercelignore':'node_modules\n.git\n.vercel\n.env*\nartifacts\nSTATE.md\nQA.md\n'
};
for(const [name,fallback] of Object.entries(ignoreDefaults)){
  try{source[name]=new Uint8Array(await readFile(path.join(root,name)));}
  catch(error){if(error.code!=='ENOENT')throw error;source[name]=strToU8(fallback);}
}
async function collect(dir){
  for(const entry of await readdir(path.join(root,dir),{withFileTypes:true})){
    const relative=dir+'/'+entry.name;
    if(entry.isDirectory())await collect(relative);
    else if(entry.isFile()&&entry.name!=='CITIPEDIA-MCP-Source.zip'&&entry.name!=='CTPDL-Plugin.zip')source[relative]=new Uint8Array(await readFile(path.join(root,relative)));
  }
}
for(const dir of ['api','lib','test','scripts','templates','plugin','public'])await collect(dir);
await writeFile(path.join(trialDir,'CITIPEDIA-MCP-Source.zip'),zipSync(source,{level:6}));
console.log(`Built trial guide, plugin and trial/source ZIP archives for ${origin}`);
