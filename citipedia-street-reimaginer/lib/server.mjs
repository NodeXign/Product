import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { VERSION, getWorkflow, buildPrompt } from './workflow.mjs';

const language=z.enum(['zh','en']).default('zh');
const context=z.enum(['general','narrow','tropical','transit','heritage']).default('general');
const annotations={readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false};
const result=value=>({content:[{type:'text',text:JSON.stringify(value,null,2)}],structuredContent:value});
export function createServer(origin) {
  const server=new McpServer({name:'citipedia-street-reimaginer',version:VERSION}, {
    instructions:'CITIPEDIA is a public, read-only street-design workflow service. It returns instructions, prompts and sample links, not generated images. Inspect user photos only in the host chat and use host-native image editing if available. Never send photo URLs, image data, secrets or private descriptions to this server. No API key is required. Default to a single B concept, or make A-D when requested. Never present a text-only response as an edited image.'
  });
  server.registerTool('get_street_workflow',{
    title:'Street redesign workflow',description:'Get the CITIPEDIA street-photo redesign workflow and four alternatives. Does not inspect or generate images. Choose a context from the visible photo; keep all photo content in the host conversation.',
    inputSchema:{language,context},annotations
  },async args=>result(getWorkflow(args)));
  server.registerTool('build_street_edit_prompt',{
    title:'Build street image edit prompts',description:'Build a concrete A, B, C, D or four-option edit specification. Host must use its own image tool and attached photo to produce images. This server returns text only and cannot assess the photo, road width or feasibility.',
    inputSchema:{option:z.enum(['A','B','C','D','all']).default('B'),language,context,keep_bus:z.boolean().default(false),keep_parking:z.boolean().default(false),traffic_side:z.enum(['left','right','unknown']).default('unknown'),input_kind:z.enum(['real','synthetic']).default('real')},annotations
  },async args=>result(buildPrompt(args)));
  server.registerTool('get_trial_materials',{
    title:'Get CITIPEDIA trial kit',description:'Get CITIPEDIA plugin installation, trial guide, synthetic demos and separately labeled campus photo tests. No user files are sent or stored.',inputSchema:{},annotations
  },async()=>result({kind:'public_trial_links',homepage:origin,plugin_archive:origin+'/trial/CITIPEDIA-Plugin.zip',installation:origin+'/install.html',campus_sample:origin+'/samples/campus-original.png',campus_result:origin+'/samples/campus-B-generated.png',guide:`${origin}/trial/CITIPEDIA-Trial.md`,zip:`${origin}/trial/CITIPEDIA-Trial.zip`,demo:`${origin}/demo/`,sample_image:`${origin}/demo/before-synthetic.png`,logo:`${origin}/assets/citipedia-logo.jpg`,provenance:'The /demo/ images are fictional AI scenes. The separate /samples/ campus original was supplied by the publisher; its result is an actual ChatGPT edit, not measured design. See /samples/README.md.',support:'https://www.rednote.com/user/profile/5b31bc5e6b58b764b550c239'}));
  return server;
}
