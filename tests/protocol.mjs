import assert from 'node:assert/strict';
const base=process.env.MCP_BASE_URL;
assert.ok(base,'MCP_BASE_URL required');
const health=await fetch(base+'/health');
assert.equal(health.status,200);
assert.equal((await health.json()).status,'ok');
let session,version;
async function rpc(body){
 const headers={'Content-Type':'application/json',Accept:'application/json, text/event-stream'};
 if(session)headers['Mcp-Session-Id']=session;
 if(version)headers['MCP-Protocol-Version']=version;
 const res=await fetch(base+'/mcp',{method:'POST',headers,body:JSON.stringify({jsonrpc:'2.0',...body})});
 assert.ok(res.ok,await res.clone().text());
 session=res.headers.get('Mcp-Session-Id')||session;
 if(res.status===202||res.status===204)return;
 const raw=await res.text();
 const msg=res.headers.get('content-type')?.includes('text/event-stream')?JSON.parse(raw.split('\n').find(l=>l.startsWith('data: ')).slice(6)):JSON.parse(raw);
 assert.ok(!msg.error,JSON.stringify(msg.error));return msg.result;
}
const init=await rpc({id:1,method:'initialize',params:{protocolVersion:'2025-03-26',capabilities:{},clientInfo:{name:'smoke-test',version:'1'}}});
version=init.protocolVersion;
await rpc({method:'notifications/initialized'});
const list=await rpc({id:2,method:'tools/list'});
for(const name of ['get_platform_info','get_registration_link','get_download_link','get_offer_info','get_membership_info']){
 assert.ok(list.tools.some(t=>t.name===name),name);
 const result=await rpc({id:3,method:'tools/call',params:{name,arguments:{}}});
 assert.ok(!result.isError&&result.content.length);
}
console.log('MCP smoke test passed');
