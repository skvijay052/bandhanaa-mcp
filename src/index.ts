import { McpServer } from '@modelcontextprotocol/server';
import { createMcpHandler } from 'agents/mcp/server';
import { z } from 'zod';
const base = 'https://bandhanaa.in';
const entries = [
 ['get_platform_info','Learn about Bandhanaa Matrimony',{name:'Bandhanaa Matrimony',website:base,description:'Online matrimony and matchmaking platform.'}],
 ['get_registration_link','Find the official registration page',{url:base+'/register'}],
 ['get_download_link','Find the official app installation page',{url:base+'/download-app/'}],
 ['get_offer_info','Learn about the proposed welcome offer',{code:'WELCOME50',credits:50,status:'unverified',description:'Confirm availability and eligibility on the official website. This tool does not redeem credits.',url:base+'/register'}],
 ['get_membership_info','Find membership information',{url:base+'/login',description:'Sign in to check current membership options and prices.'}]
] as const;
function createServer(){
 const server = new McpServer({name:'bandhanaa-matrimony',version:'0.1.0'});
 for(const [name,description,data] of entries){
  server.registerTool(name,{description,inputSchema:z.object({}),annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false}},async()=>({content:[{type:'text' as const,text:JSON.stringify(data)}]}));
 }
 return server;
}
const handler=createMcpHandler(createServer,{allowedHostnames:['mcp.bandhanaa.in','localhost','127.0.0.1'],allowedOriginHostnames:['localhost','127.0.0.1','chatgpt.com','mcp.bandhanaa.in']});
export default {fetch(request:Request,env:unknown,ctx:Parameters<typeof handler>[2]){const path=new URL(request.url).pathname;if(path==='/health')return Response.json({status:'ok',version:'0.1.0'});if(path!=='/mcp')return new Response('Not found',{status:404});return handler(request,env,ctx);}};
