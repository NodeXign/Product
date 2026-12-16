import {test} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {StreamableHTTPClientTransport} from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import {createHttpServer} from '../dev-server.mjs';

test('MCP client can initialize, discover tools and use constrained street workflow',async()=>{
  const http=createHttpServer().listen(0,'127.0.0.1');await once(http,'listening');
  const origin=`http://127.0.0.1:${http.address().port}`;
  const client=new Client({name:'citipedia-qa',version:'1.0.0'});
  try{
    await client.connect(new StreamableHTTPClientTransport(new URL(origin+'/api/mcp')));
    const {tools}=await client.listTools();
    assert.deepEqual(tools.map(t=>t.name),['get_street_workflow','build_street_edit_prompt','get_trial_materials']);
    assert(tools.every(t=>t.annotations.readOnlyHint && t.annotations.idempotentHint && !t.annotations.destructiveHint && !t.annotations.openWorldHint));
    const workflow=await client.callTool({name:'get_street_workflow',arguments:{language:'zh',context:'narrow'}});
    assert.equal(workflow.structuredContent.options.length,4);
    assert.match(workflow.structuredContent.context_note,/Do not widen/);
    const four=await client.callTool({name:'build_street_edit_prompt',arguments:{option:'all',context:'transit',keep_bus:true,keep_parking:true,traffic_side:'left',input_kind:'synthetic'}});
    assert.equal(four.structuredContent.prompts.length,4);
    const prompts=four.structuredContent.prompts.map(p=>p.prompt);
    assert.equal(new Set(prompts).size,4);
    for(const prompt of prompts){assert.match(prompt,/ORIGINAL/);assert.match(prompt,/Retain existing parking/);assert.match(prompt,/existing bus route/);assert.match(prompt,/left-hand/);assert.match(prompt,/fictional AI-generated/);}
    const invalid=await client.callTool({name:'build_street_edit_prompt',arguments:{option:'E'}});
    assert.equal(invalid.isError,true);
    const extra=await client.callTool({name:'get_trial_materials',arguments:{image_url:'https://example.invalid/private.jpg'}});
    assert.equal(extra.isError,true);
    const unknown=await client.callTool({name:'toString',arguments:{}});
    assert.equal(unknown.isError,true);
    const links=await client.callTool({name:'get_trial_materials',arguments:{}});
    assert.match(links.structuredContent.provenance,/fictional/);
    assert.equal(new URL(links.structuredContent.plugin_archive).pathname,'/trial/CITIPEDIA-Plugin.zip');
    for(const key of ['plugin_archive','installation','campus_sample','campus_result'])assert.equal((await fetch(origin+new URL(links.structuredContent[key]).pathname)).status,200,key);
    assert.match(links.structuredContent.guide,/CITIPEDIA-Trial.md$/);
    const malformed=await fetch(origin+'/mcp',{method:'POST',headers:{'Content-Type':'application/json'},body:'{'});
    assert.equal(malformed.status,400);
    const oversized=await fetch(origin+'/mcp',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({payload:'x'.repeat(17000)})});
    assert.equal(oversized.status,413);
    assert.equal((await fetch(origin+'/mcp')).status,405);
    const batch=await fetch(origin+'/mcp',{method:'POST',headers:{'Content-Type':'application/json'},body:'[]'});
    assert.equal(batch.status,400);
    for(const path of ['/','/assets/citipedia-logo.jpg','/demo/','/demo/before-synthetic.png','/trial/CITIPEDIA-Trial.md','/trial/CITIPEDIA-Trial.zip','/usage.html'])assert.equal((await fetch(origin+path)).status,200,path);
  }finally{await client.close();http.closeAllConnections();await new Promise(resolve=>http.close(resolve));}
});
