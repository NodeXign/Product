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

test('homepage and guide deploy buttons select only the public CITIPEDIA subdirectory',async()=>{
  for(const file of ['index.html','install.html']){
    const html=await readFile(new URL('../public/'+file,import.meta.url),'utf8');
    const hrefs=[...html.matchAll(/href="(https:\/\/vercel\.com\/new\/clone\?[^"\s]+)"/g)];
    assert(hrefs.length>0,file);
    for(const [,href] of hrefs){const url=new URL(href.replaceAll('&amp;','&'));assert.equal(url.searchParams.get('repository-url'),'https://github.com/NodeXign/Product/tree/main/citipedia-street-reimaginer');assert.equal(url.searchParams.get('repository-name'),'citipedia-street-reimaginer');}
  }
});
