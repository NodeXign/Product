import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {unzipSync,strFromU8} from 'fflate';

test('downloaded source is independently buildable and does not contain credentials or recursive archives',async()=>{
  const source=unzipSync(await readFile(new URL('../public/trial/CITIPEDIA-MCP-Source.zip',import.meta.url)));
  for(const name of ['package.json','package-lock.json','vercel.json','api/mcp.mjs','scripts/build-downloads.mjs','templates/CITIPEDIA-Trial.md','test/mcp.test.mjs','public/install.html'])assert(source[name],name);
  assert(Object.keys(source).every(name=>!/(^|\/)(\.env[^/]*|\.vercel|\.git|node_modules|auth\.json|credentials)(\/|$)/.test(name)));
  assert(!source['public/trial/CITIPEDIA-MCP-Source.zip']);
  assert.match(strFromU8(source['templates/CITIPEDIA-Trial.md']),/\{\{SITE_ORIGIN\}\}/);
  const trial=unzipSync(await readFile(new URL('../public/trial/CITIPEDIA-Trial.zip',import.meta.url)));
  assert(trial['CITIPEDIA-Trial.md']);
  assert(trial['demo/index.html']);
  assert.match(strFromU8(trial['demo/index.html']),/class="handle"/);
  assert.doesNotMatch(strFromU8(trial['CITIPEDIA-Trial.md']),/朋友试用版|\{\{SITE_ORIGIN\}\}/);
});

test('homepage and guide lead to ChatGPT installation and explicit image mode, not Vercel',async()=>{
  for(const file of ['index.html','install.html']){
    const html=await readFile(new URL('../public/'+file,import.meta.url),'utf8');
    assert.match(html,/href="https:\/\/chatgpt.com\/plugins"/);
    assert.match(html,/Upload plugin archive/);
    assert.match(html,/Create image/);
    assert.match(html,/\/trial\/CITIPEDIA-Plugin.zip/);
    assert.doesNotMatch(html,/vercel.com\/new\/clone/);
  }
});

test('portable plugin includes complete workflow and original icon without private account dependencies',async()=>{
  const archive=unzipSync(await readFile(new URL('../public/trial/CITIPEDIA-Plugin.zip',import.meta.url)));
  const manifest=JSON.parse(strFromU8(archive['plugin.json']));
  assert.equal(manifest.$schema,'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json');
  assert.equal(manifest.name,'ctpdl-plugin');
  const ui=manifest.extensions['com.openai'].interface;
  assert.equal(ui.displayName,'CITIPEDIA 街道焕新');
  assert(ui.shortDescription.length<=30);
  assert.equal(ui.category,'Creativity');
  assert.deepEqual(archive['assets/icon.png'],new Uint8Array(await readFile(new URL('../public/assets/citipedia-icon.png',import.meta.url))));
  assert.match(strFromU8(archive['skills/reimagine-street/SKILL.md']),/Create image/);
  assert(!archive['.app.json']);
  assert(!archive['mcp.json']);
  assert(Object.keys(archive).every(name=>!name.includes('..')&&!name.startsWith('/')));
  const trial=unzipSync(await readFile(new URL('../public/trial/CITIPEDIA-Trial.zip',import.meta.url)));
  assert(trial['samples/campus-original.png']);
  assert(trial['samples/campus-B-generated.png']);
  assert(trial['CITIPEDIA-Plugin.zip']);
});
