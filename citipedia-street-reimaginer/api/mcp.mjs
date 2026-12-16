import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { createServer } from '../lib/server.mjs';

const MAX_BODY=16*1024;
function reply(res,status,data) { res.statusCode=status;res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data)); }
export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','POST, GET, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type, Accept, MCP-Protocol-Version, MCP-Session-Id');
  res.setHeader('Access-Control-Expose-Headers','MCP-Protocol-Version');
  if(req.method==='OPTIONS') {res.statusCode=204;res.end();return;}
  if(req.method!=='POST') {res.setHeader('Allow','POST, OPTIONS');return reply(res,405,{error:'Use an MCP client with Streamable HTTP POST. This stateless server has no GET event stream.'});}
  if(!String(req.headers['content-type']||'').toLowerCase().startsWith('application/json')) return reply(res,415,{error:'application/json required'});
  let body=req.body;
  try {
    if(body===undefined) {
      const chunks=[];let size=0;
      for await(const chunk of req) {size+=chunk.length;if(size>MAX_BODY)return reply(res,413,{error:'Request too large'});chunks.push(chunk);}
      body=JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } else {
      if(Buffer.byteLength(typeof body==='string'?body:JSON.stringify(body))>MAX_BODY)return reply(res,413,{error:'Request too large'});
      if(typeof body==='string')body=JSON.parse(body);
    }
  } catch {return reply(res,400,{jsonrpc:'2.0',id:null,error:{code:-32700,message:'Invalid JSON'}});}
  if(!body||Array.isArray(body)||typeof body!=='object')return reply(res,400,{jsonrpc:'2.0',id:null,error:{code:-32600,message:'One JSON-RPC object required'}});
  if(body.method==='tools/call') {
    const accepted={get_street_workflow:['language','context'],build_street_edit_prompt:['option','language','context','keep_bus','keep_parking','traffic_side','input_kind'],get_trial_materials:[]};
    const allowed=Object.hasOwn(accepted,body.params?.name)?accepted[body.params.name]:undefined;
    if(allowed && Object.keys(body.params?.arguments||{}).some(key=>!allowed.includes(key)))return reply(res,200,{jsonrpc:'2.0',id:body.id??null,result:{isError:true,content:[{type:'text',text:'Unexpected argument. Send preset options only, not images, URLs or private descriptions.'}]}});
  }
  const deployed=process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const origin=deployed?`https://${deployed}`:'http://127.0.0.1:4318';
  const server=createServer(origin);
  const transport=new StreamableHTTPServerTransport({sessionIdGenerator:undefined,enableJsonResponse:true});
  res.on('close',()=>{transport.close().catch(()=>{});server.close().catch(()=>{});});
  try {await server.connect(transport);await transport.handleRequest(req,res,body);}
  catch {if(!res.headersSent)reply(res,500,{jsonrpc:'2.0',id:body.id??null,error:{code:-32603,message:'MCP request failed'}});else if(!res.writableEnded)res.end();}
}
