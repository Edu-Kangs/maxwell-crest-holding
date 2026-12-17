(() => {
'use strict';
/* Set this to your backend URL if the frontend is hosted separately, e.g. 'https://api.example.com'. Empty = same server. */
const API_BASE=(document.querySelector('meta[name=api-base]')?.content||'').replace(/\/$/,'');
const {cats,M,INC,slugs,S,A}=window.MC;

const $=i=>document.getElementById(i), usd=n=>'$'+n.toLocaleString('en-US');
let cur=0;
const tabs=[[0,'All services'],...Object.entries(cats).map(([k,v])=>[+k,v])];
function drawTabs(){$('tabs').innerHTML=tabs.map(([k,v])=>`<button type="button" data-k="${k}" aria-pressed="${k===cur}">${v}</button>`).join('')}
const slug=s=>s[1].toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const card=(s,i)=>`<article class="card${s[4]===2500?' top':''}"><span class="cat">${cats[s[0]]}</span><h3><a href="#service-${slug(s)}">${s[1]}</a></h3><p>${s[2]}</p><div class="foot"><div><div class="price">${usd(s[4])}</div><div class="scope">${s[3]}</div></div><button type="button" data-i="${i}">Request this</button></div></article>`;
function drawGrid(){$('grid').innerHTML=S.map((s,i)=>[s,i]).filter(([s])=>!cur||s[0]===cur).map(([s,i])=>card(s,i)).join('')}
function setCat(k){cur=k;drawTabs();drawGrid()}
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=+b.dataset.k;history.replaceState(null,'',k?'#services-'+slugs[k]:'#services');setCat(k)});
document.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b)return;$('service').value=b.dataset.i;location.hash='contact'});
function detail(i){const s=S[i],rel=S.map((x,j)=>[x,j]).filter(([x,j])=>x[0]===s[0]&&j!==i);
 $('sd').innerHTML=`<div class="crumb"><a href="#home">Home</a> / <a href="#services">Services</a> / <a href="#services-${slugs[s[0]]}">${cats[s[0]]}</a></div>
 <div class="det"><div><span class="cat">${cats[s[0]]}</span><h1>${s[1]}</h1><p class="lead">${s[2]}</p>
 <h3>Who this is for</h3><p>${M[i]}</p>
 <h3>What is included</h3><ul>${INC[i].map(x=>`<li>${x}</li>`).join('')}</ul>
 <h3>Terms</h3><ul><li>Journal fees (APCs) are not included and are paid directly to the publisher.</li><li>Acceptance is never guaranteed: editors and peer reviewers decide.</li><li>Authorship stays with the people who did the research.</li></ul></div>
 <aside class="box"><small>Fixed fee</small><div class="price">${usd(s[4])}</div><small>Scope: ${s[3]}</small><button class="btn red" type="button" data-i="${i}">Request this service</button><a class="btn ghost" href="#services-${slugs[s[0]]}">Back to ${cats[s[0]].toLowerCase()}</a></aside></div>
 ${rel.length?`<div class="rel"><h2>Other ${cats[s[0]].toLowerCase()} services</h2><div class="grid">${rel.map(([x,j])=>card(x,j)).join('')}</div></div>`:''}`}
const navMap={service:'services'};
function route(){let h=decodeURIComponent(location.hash.slice(1))||'home',pg=h;
 if(h==='top')pg=h='home';
 if(h.startsWith('services-')){const k=+Object.keys(slugs).find(k=>slugs[k]===h.slice(9));pg='services';setCat(k||0)}
 else if(h==='services')setCat(0);
 else if(h.startsWith('service-')){const i=S.findIndex(s=>slug(s)===h.slice(8));if(i<0)pg='services';else{detail(i);pg='service';document.title=S[i][1]+' | Maxwell Crest Holding'}}
 if(!document.querySelector('.page#'+CSS.escape(pg)))pg='home';
 document.querySelectorAll('.page').forEach(p=>p.classList.toggle('on',p.id===pg));
 const nv=navMap[pg]||pg;document.querySelectorAll('nav a').forEach(a=>a.getAttribute('href')==='#'+nv?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(pg!=='service')document.title=pg==='home'?'Maxwell Crest Holding':(document.querySelector('nav a[href="#'+pg+'"]')?.textContent||'Services')+' | Maxwell Crest Holding';
 $('nav').classList.remove('open');$('menu').setAttribute('aria-expanded','false');
 window.scrollTo({top:0,behavior:'instant'});if(pg==='contact'&&$('service').value)$('name').focus({preventScroll:true})}
addEventListener('hashchange',route);
$('menu').addEventListener('click',()=>{const o=$('nav').classList.toggle('open');$('menu').setAttribute('aria-expanded',o)});
const sorted=[...S].sort((a,b)=>b[4]-a[4]);
$('bars').innerHTML=sorted.map(s=>`<div class="bar${s[4]>=2000?' hi':''}"><span>${s[1]}</span><i style="--w:${s[4]/2500*100}%"></i><b>${usd(s[4])}</b></div>`).join('');
$('areas').innerHTML=A.map(a=>`<div class="area"><h3>${a[0]}</h3><p>${a[1]}</p><small><b>Checked in:</b> ${a[2]}</small></div>`).join('');
$('field').innerHTML='<option value="">Choose a field</option>'+A.map(a=>`<option>${a[0]}</option>`).join('')+'<option>Other</option>';
$('service').innerHTML='<option value="">Not sure yet</option>'+S.map((s,i)=>`<option value="${i}">${s[1]} (${usd(s[4])})</option>`).join('');
$('yr').textContent=new Date().getFullYear();
setCat(0);route();
$('f').addEventListener('submit',async e=>{e.preventDefault();
 const n=$('name').value.trim(),m=$('email').value.trim();
 if(!n||!/^\S+@\S+\.\S+$/.test(m)){$('err').textContent='Please enter your name and a valid email address.';return}
 if(!$('agree').checked){$('err').textContent='Please confirm that you have read our terms.';return}
 $('err').textContent='';
 const si=$('service').value;
 const body={name:n,email:m,field:$('field').value,service:si===''?null:+si,journal:$('journal').value.trim(),message:$('msg').value.trim(),agree:true,website:$('website').value};
 const btn=$('send');btn.disabled=true;btn.textContent='Sending...';
 try{
  const r=await fetch(API_BASE+'/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const j=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(j.error||'Server error');
  $('ok').classList.add('show');$('done').classList.remove('show');$('f').reset();$('ok').scrollIntoView({block:'nearest'});
 }catch(err){
  /* No backend reachable (for example on static hosting): let the visitor copy the enquiry and email it. */
  const sv=si===''?'Not sure yet':S[+si][1]+' ('+usd(S[+si][4])+')';
  $('out').textContent=`Enquiry for Maxwell Crest Holding\nName: ${n}\nEmail: ${m}\nField: ${$('field').value||'Not given'}\nService: ${sv}\nTarget journal: ${body.journal||'Not given'}\n\n${body.message}`;
  $('done').classList.add('show');$('done').scrollIntoView({block:'nearest'});
 }finally{btn.disabled=false;btn.textContent='Send enquiry'}
});
$('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('out').textContent);$('copy').textContent='Copied'}catch{$('copy').textContent='Select the text above to copy'}});

})();
