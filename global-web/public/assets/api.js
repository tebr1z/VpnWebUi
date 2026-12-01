export class ApiError extends Error {
  constructor(message,status=0){super(message);this.name='ApiError';this.status=status;}
}
export function createClient({base,storage,fetcher=fetch,timeout=15000,onUnauthorized=()=>{},networkMessage='The account service is temporarily unavailable.'}){
  const parsed=new URL(base);
  if(parsed.protocol!=='https:'&&!(['localhost','127.0.0.1'].includes(parsed.hostname)&&parsed.protocol==='http:'))throw new Error('A secure API URL is required.');
  const key='vexira.customer.token';
  const token=()=>storage.getItem(key);
  const setToken=value=>{if(typeof value!=='string'||!value)throw new Error('Missing account token.');storage.setItem(key,value);};
  const clear=()=>storage.removeItem(key);
  async function request(route,{method='GET',body,auth=true}={}){
    if(!/^\/[a-z][a-z0-9/-]*$/.test(route))throw new Error('Invalid API path.');
    if(auth&&!token())throw new ApiError('Sign in to continue.',401);
    const headers={Accept:'application/json'};
    if(body!==undefined)headers['Content-Type']='application/json';
    if(auth)headers.Authorization='Bearer '+token();
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);
    try{
      const response=await fetcher(base.replace(/\/$/,'')+route,{method,headers,...(body===undefined?{}:{body:JSON.stringify(body)}),signal:controller.signal,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'});
      let data;
      try{data=await response.json();}catch{throw new ApiError(networkMessage,response.status);}
      if(response.status===401&&auth){clear();onUnauthorized();}
      if(!response.ok||data?.success===false)throw new ApiError(response.status>=500?networkMessage:typeof data?.message==='string'?data.message.slice(0,350):networkMessage,response.status);
      return data;
    }catch(error){if(error instanceof ApiError)throw error;throw new ApiError(networkMessage);}
    finally{clearTimeout(timer);}
  }
  return {request,token,setToken,clear};
}
