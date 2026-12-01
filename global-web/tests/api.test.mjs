import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createClient,ApiError} from '../public/assets/api.js';
function setup(fetcher,extra={}){
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 return createClient({base:'https://api.example.test/api',storage,fetcher,...extra});
}
test('private account requests keep tokens out of URLs and third-party cookies',async()=>{
 let observed;const client=setup(async(url,options)=>{observed={url,options};return {ok:true,status:200,json:async()=>({success:true,user:{email:'test@example.com'}})};});
 client.setToken('test-token');await client.request('/auth/me');
 assert.equal(observed.url,'https://api.example.test/api/auth/me');
 assert.equal(observed.options.headers.Authorization,'Bearer test-token');
 assert.equal(observed.options.credentials,'omit');assert.equal(observed.options.redirect,'error');
 assert.equal(observed.options.cache,'no-store');assert(!observed.url.includes('test-token'));
});
test('public login requests never attach an existing bearer token',async()=>{
 let observed;const client=setup(async(url,options)=>{observed=options;return {ok:true,status:200,json:async()=>({success:true,token:'new-token'})};});
 client.setToken('existing-token');await client.request('/auth/login',{method:'POST',body:{email:'test@example.com',password:'test-only'},auth:false});
 assert.equal(observed.headers.Authorization,undefined);assert.equal(JSON.parse(observed.body).email,'test@example.com');
});
test('expired account sessions clear local authentication and invoke sign-in recovery',async()=>{
 let recovered=0;const client=setup(async()=>({ok:false,status:401,json:async()=>({success:false,message:'Expired token'})}),{onUnauthorized:()=>recovered++});
 client.setToken('expired');await assert.rejects(client.request('/auth/me'),error=>error instanceof ApiError&&error.status===401);
 assert.equal(client.token(),undefined);assert.equal(recovered,1);
});
test('network, non-JSON and server errors stay visible without inventing empty account data',async()=>{
 for(const fetcher of [async()=>{throw new Error('network failure')},async()=>({ok:false,status:502,json:async()=>{throw new SyntaxError('bad gateway')}}),async()=>({ok:false,status:500,json:async()=>({message:'private stack or database details'})})]){
  const client=setup(fetcher,{networkMessage:'Service unavailable'});client.setToken('test');
  await assert.rejects(client.request('/usage'),error=>error.message==='Service unavailable');
 }
});
test('API paths cannot redirect credentials to a different destination',async()=>{
 let calls=0;const client=setup(async()=>{calls++});client.setToken('test');
 for(const route of ['//evil.test/steal','/auth/me?token=test','https://evil.test','/../admin'])await assert.rejects(client.request(route));
 assert.equal(calls,0);
 assert.throws(()=>setup(()=>{}, {base:'http://remote.example/api'}),/secure API/);
});
