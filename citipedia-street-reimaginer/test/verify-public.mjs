import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {StreamableHTTPClientTransport} from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const raw=process.argv[2];
if(!raw)throw new Error('Pass the actual production HTTPS origin, e.g. the URL returned by the successful Vercel deployment.');
const url=new URL(raw);
if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash)throw new Error('An HTTPS production origin without credentials is required.');
const origin=url.origin;
const client=new Client({name:'citipedia-public-acceptance',version:'1.0.0'});
const results=[];
try{
  // No cookie, token or protection-bypass header: this verifies external-friend access.
  await client.connect(new StreamableHTTPClientTransport(new URL('/mcp',origin)));
  const listing=await client.listTools();
  assert.deepEqual(listing.tools.map(x=>x.name),['get_street_workflow','build_street_edit_prompt','get_trial_materials']);
  results.push('Anonymous MCP initialize and tool discovery passed');
  const call=await client.callTool({name:'build_street_edit_prompt',arguments:{option:'all',language:'zh',context:'transit',keep_bus:true}});
  assert.equal(call.isError,undefined);
  assert.equal(call.structuredContent.prompts.length,4);
  assert(call.structuredContent.prompts.every(p=>p.prompt.includes('existing bus route')));
  results.push('Public four-option tool call and bus constraint passed');
  const data=await client.callTool({name:'get_trial_materials',arguments:{}});
  for(const key of ['homepage','guide','zip','demo','sample_image','logo','plugin_archive','installation','campus_sample','campus_result']){
    assert.equal(new URL(data.structuredContent[key]).origin,origin,`Canonical ${key} origin must match production`);
    const res=await fetch(data.structuredContent[key]);
    assert.equal(res.status,200,key);
    if(key==='logo')assert.equal(createHash('sha256').update(Buffer.from(await res.arrayBuffer())).digest('hex'),'cfe20d08a8df8761481c07ab4274b926c83705e3d4ff4dfed12137aab3e2ffc8');
    if(key==='zip'){const bytes=new Uint8Array(await res.arrayBuffer());assert.equal(bytes[0],0x50);assert.equal(bytes[1],0x4b);}
  }
  results.push('Canonical public asset URLs, original-logo SHA256 and ZIP signature passed');
  const bad=await client.callTool({name:'build_street_edit_prompt',arguments:{option:'NOT_A_SCHEME'}});
  assert.equal(bad.isError,true);
  results.push('Invalid tool input rejected');
  console.log(JSON.stringify({origin,checks:results,status:'passed',limits:'This verifies public protocol and files, not an end-user ChatGPT image-generation session.'},null,2));
}finally{await client.close();}
