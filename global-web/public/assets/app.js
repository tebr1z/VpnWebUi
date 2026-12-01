import {createClient} from './api.js';
const data=JSON.parse(document.querySelector('#page-data').textContent),t=data.strings;
const $=selector=>document.querySelector(selector);
const url=page=>`/${data.lang}/${page?page+'/':''}`;
const go=page=>location.assign(url(page));
const api=createClient({base:data.apiBase,storage:sessionStorage,networkMessage:t.networkError,onUnauthorized:()=>go('login')});
const say=(text,error=false,id='form-message')=>{const element=document.getElementById(id);if(element){element.textContent=text;element.classList.toggle('error',error);}};
const formBody=form=>Object.fromEntries(new FormData(form));
async function busy(form,work,id='form-message'){
  const buttons=[...form.querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);say(t.working,false,id);
  try{await work();}catch(error){say(error.message||t.networkError,true,id);}
  finally{buttons.forEach(b=>b.disabled=false);}
}
$('#language')?.addEventListener('change',event=>location.assign(event.target.value));
$('#menu')?.addEventListener('click',event=>{const open=event.currentTarget.getAttribute('aria-expanded')!=='true';event.currentTarget.setAttribute('aria-expanded',String(open));$('#site-nav').classList.toggle('open',open);});
$('[data-print]')?.addEventListener('click',()=>print());
const form=$('#auth-form');
form?.addEventListener('submit',event=>{
  event.preventDefault();const body=formBody(form),mode=form.dataset.mode;
  busy(form,async()=>{
    if(mode==='login'||mode==='register'){
      const email=body.email.trim().toLowerCase(),payload={email,password:body.password};
      if(mode==='register')Object.assign(payload,{firstName:body.firstName,lastName:body.lastName,language:data.lang});
      const result=await api.request('/auth/'+mode,{method:'POST',body:payload,auth:false});
      api.setToken(result.token);form.reset();go(result.user?.emailVerified?'account':'verify-email');
    }else if(mode==='reset-password'){
      await api.request('/auth/reset-password',{method:'POST',body:{email:body.email.trim().toLowerCase(),otp:body.code,password:body.password},auth:false});
      form.reset();say(t.resetDone);
    }else if(mode==='verify-email'){
      await api.request('/auth/verify-email-otp',{method:'POST',body:{code:body.code}});go('account');
    }
  });
});
$('#send-reset')?.addEventListener('click',()=>{
  if(!form.elements.email.reportValidity())return;
  busy(form,async()=>{await api.request('/auth/forgot-password',{method:'POST',body:{email:form.elements.email.value.trim().toLowerCase()},auth:false});say(t.codeSent);});
});
$('#resend')?.addEventListener('click',()=>busy(form,async()=>{
  const result=await api.request('/auth/me');
  await api.request('/auth/resend-verification',{method:'POST',body:{email:result.user.email},auth:false});say(t.codeSent);
}));
if(data.page==='verify-email'&&!api.token())go('login');
function bytes(value){const n=Number(value);if(!Number.isFinite(n)||n<0)return t.unavailable;const gb=n/1073741824;return gb>=1?`${gb.toLocaleString(data.lang,{maximumFractionDigits:2})} GB`:`${(n/1048576).toLocaleString(data.lang,{maximumFractionDigits:1})} MB`;}
function date(value){const d=new Date(value);return value&&Number.isFinite(d.getTime())?d.toLocaleDateString(data.lang):'';}
function quota(period,result){
  const q=result?.[period],value=$(`#${period}-value`),progress=$(`#${period}-progress`),reset=$(`#${period}-reset`);
  if(!q||!Number.isFinite(Number(q.used))||!Number.isFinite(Number(q.limit))){value.textContent=t.unavailable;progress.hidden=true;reset.textContent='';return;}
  value.textContent=`${bytes(q.used)} ${t.of} ${bytes(q.limit)}`;
  progress.value=Number(q.limit)>0?Math.min(100,Math.max(0,Number(q.used)/Number(q.limit)*100)):0;progress.hidden=false;
  reset.textContent=date(q.resetDate);
}
async function account(){
  if(!api.token()){go('login');return;}
  const refresh=$('#refresh-account');refresh.disabled=true;say(t.loading);
  try{
    const result=await api.request('/auth/me'),user=result.user;
    if(!user||typeof user.email!=='string')throw new Error(t.networkError);
    $('#account-email').textContent=user.email;
    $('#profile-form').elements.firstName.value=user.firstName||'';$('#profile-form').elements.lastName.value=user.lastName||'';
    $('#verified-label').textContent=user.emailVerified?t.verified:t.unverified;$('#verify-link').hidden=!!user.emailVerified;
    $('#plan-label').textContent=user.premium?t.premium:t.free;$('#plan-end').textContent=date(user.premiumEndAt);
    $('#account-content').hidden=false;say('');
    const [usage,status]=await Promise.allSettled([api.request('/usage'),api.request('/connect/status')]);
    for(const period of ['monthly','daily'])quota(period,usage.status==='fulfilled'?usage.value.quota:null);
    const session=$('#session-status');session.replaceChildren();
    if(status.status==='fulfilled'){
      const label=document.createElement('p');label.className='session-label';label.textContent=status.value.active?t.sessionActive:t.sessionIdle;session.append(label);
      if(status.value.active&&status.value.connection){const detail=document.createElement('p');detail.className='small-note';const connection=status.value.connection;detail.textContent=[connection.server?.country,connection.server?.city,connection.protocol,date(connection.connectedAt)].filter(Boolean).join(' · ');session.append(detail);}
    }else session.textContent=t.unavailable;
    if(usage.status==='rejected'||status.status==='rejected')say(t.networkError,true);
  }catch(error){say(error.message||t.networkError,true);$('#account-email').textContent=t.unavailable;$('#account-content').hidden=true;}
  finally{refresh.disabled=false;}
}
$('#logout')?.addEventListener('click',()=>{api.clear();go('login');});
$('#refresh-account')?.addEventListener('click',account);
$('#profile-form')?.addEventListener('submit',event=>{event.preventDefault();const profile=event.currentTarget;busy(profile,async()=>{await api.request('/auth/profile',{method:'PATCH',body:formBody(profile)});say(t.saved,false,'profile-message');},'profile-message');});
if(data.page==='account')account();
const deletion=$('#delete-form');
deletion?.addEventListener('submit',event=>{
  event.preventDefault();const body=formBody(deletion);
  const text=`Vexira VPN account and associated data deletion request\n\nRegistered email: ${body.email.trim()}\n\nPlease delete my Vexira VPN account and its associated personal data after verifying my ownership. Please explain any information that must be retained and the applicable reason.\n\n${body.details||''}`;
  $('#delete-preview').hidden=false;$('#delete-text').textContent=text;
  // Preparing a mail draft is never presented as a completed deletion request.
  location.href=`mailto:${data.email}?subject=${encodeURIComponent('Vexira VPN account and data deletion')}&body=${encodeURIComponent(text)}`;
});
$('#copy-deletion')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('#delete-text').textContent);say(t.deleteHint);}catch{say($('#delete-text').textContent);}});
