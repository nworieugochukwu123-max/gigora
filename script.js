/* Gigora front end: data, auth and payment hooks, routes, animation */
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const CATS={Design:"🎨",Development:"💻",Video:"🎬",Writing:"✍️",Marketing:"📣"};
// name, headline, bio, skills, rating, reviews, avatar hue
const U={
ava:["Ava Okafor","Brand and logo designer","I shape identities for startups and restaurants. You send a brief, I send three concepts, we refine the best one.",["Logo","Branding","Packaging"],4.9,212,18],
liam:["Liam Becker","Full-stack developer","I build fast websites and the PHP and MySQL services behind them. Clean code you can hand to another developer.",["HTML/CSS/JS","PHP","MySQL"],4.8,164,150],
mira:["Mira Santos","Video editor","Reels, YouTube edits and ad cuts with tight pacing, captions and clean sound.",["Premiere","Captions","Motion"],5,97,345],
noah:["Noah Clarke","Copywriter","I write blog posts and landing pages that rank and read like a person wrote them.",["SEO","Blog posts","Landing pages"],4.7,128,45],
zara:["Zara Ahmed","App UI designer","Mobile and web interfaces, designed in Figma with developer-ready specs.",["Figma","Mobile UI","Prototypes"],4.9,76,105],
me:["Paul.dev","Owner of Gigora","",[],0,0,95]};
const user=id=>{const b=S.users[id]||(()=>{const[n,t,bio,s,r,v,h]=U[id];return{id,n,t,b:bio,s,r,v,h}})(),rv=S.o.filter(o=>o.rv&&(find(o.id)||{}).u==id);if(!rv.length)return b;const v=b.v+rv.length;return{...b,v,r:+((b.r*b.v+rv.reduce((a,o)=>a+o.rv.r,0))/v).toFixed(1)}};const rate=u=>u.v?`Rated ${u.r} by ${u.v} buyers`:"New seller";
const PK=[["Basic","1 concept, 1 revision",3],["Standard","3 concepts, 3 revisions, source files",5],["Premium","Complete delivery, unlimited revisions, source files, priority support",7]];
const BASE=[
[1,"ava","I will design a memorable logo and brand kit","Design",["logo","branding","identity"],[25,60,140]],
[2,"ava","I will design product packaging and labels","Design",["packaging","label","print"],[40,90,180]],
[3,"liam","I will build a responsive website in HTML, CSS and JavaScript","Development",["website","html","javascript","responsive"],[80,200,450]],
[4,"liam","I will create a PHP and MySQL backend for your app","Development",["php","mysql","api","backend"],[100,260,600]],
[5,"mira","I will edit your reels and short videos","Video",["video editing","reels","captions"],[20,55,120]],
[6,"mira","I will edit your YouTube videos","Video",["youtube","video editing","intro"],[35,90,200]],
[7,"noah","I will write SEO blog posts that rank","Writing",["blog posts","seo","articles"],[30,80,160]],
[8,"zara","I will design your mobile app interface in Figma","Design",["mobile app","ui","figma","prototype"],[70,180,400]]
].map(([id,u,t,c,k,p])=>({id,u,t,c,k,p}));
const REV=[["Kemi","Fast, clear communication and exactly what I asked for."],["Daniel","Great quality. I will order again."],["Sofia","Delivered a day early and the work was spot on."]];
const RATES={USD:1,EUR:.92,GBP:.79,NGN:1500},FEE=.055; // placeholder rates, replace with your payment provider's
let S;try{S=JSON.parse(localStorage.pdev)}catch(e){}
S=S||{g:[],o:[],th:{ava:[["t","Hi Paul! Send me your brief and I will get started."]]}};
S.users=S.users||{};S.fv=S.fv||{};S.nt=S.nt||[];const save=()=>{try{localStorage.pdev=JSON.stringify(S)}catch(e){}};
const allg=()=>[...BASE,...S.g],gigs=()=>allg().filter(g=>!g.x),find=id=>allg().find(x=>x.id==id);
const avu=(u,c="")=>`<span class="av ${c}" style="background:hsl(${u.h},55%,40%)">${u.photo?`<img alt="" src="${u.photo}">`:esc((u.n||"?")[0])}</span>`,av=(id,c="")=>avu(user(id),c);
const cover=(g,s="")=>{const h=user(g.u).h;return`<div class="cover" style="background:linear-gradient(135deg,hsl(${h},70%,62%),hsl(${h+25},70%,36%));${s}">${CATS[g.c]||"⭐"}</div>`};
const fx=(n,c)=>new Intl.NumberFormat(undefined,{style:"currency",currency:c}).format(n*RATES[c]);
const card=g=>{const u=user(g.u);return`<a class="card" href="#/gig/${g.id}">${cover(g)}${heart(g)}<div class="pad"><div class="row">${av(g.u)}<b>${esc(u.n)}</b></div><p style="margin:8px 0">${esc(g.t)}</p><span class="mut">${rate(u)}</span><div><b>From $${g.p[0]}</b></div></div></a>`};
const chips=a=>a.map(k=>`<a class="chip" href="#/search/${encodeURIComponent(k)}">${esc(k)}</a>`).join("");
let pk=0,sort="rel",cur="USD",typing=0,next="",ph="",fl={max:0,rt:0},lim=8;

// Payment hook: swap for a fetch() to your PHP endpoint that talks to your payment provider
const Pay={charge:async o=>({ok:true,ref:"PD-"+Date.now().toString(36).toUpperCase()})};

const R={
home:()=>`<section class="hero"><canvas id="cv"></canvas><div class="w hin"><h1>Find someone who has done this before.</h1><p>Browse gigs from independent freelancers, message them, and pay when you are ready.</p>
<form class="big" onsubmit="location.hash='#/search/'+encodeURIComponent(this.q.value);return false"><input name="q" placeholder="Try logo, website or video editing" aria-label="Search gigs"><button class="btn l">Search</button></form>
${chips(["logo","website","video editing","blog posts","mobile app","php"])}</div></section>
<div class="w"><h2>Categories</h2><div class="grid cats">${Object.keys(CATS).map(c=>`<a href="#/search//${c}"><span style="font-size:24px">${CATS[c]}</span>${c}</a>`).join("")}</div>
<h2>Popular gigs</h2><div class="grid">${gigs().slice(0,8).map(card).join("")}</div></div>`,

search:(q="",cat="")=>{q=decodeURIComponent(q);cat=decodeURIComponent(cat);const t=q.toLowerCase().split(/\s+/).filter(Boolean);
let r=gigs().filter(g=>(!cat||g.c==cat)&&t.every(w=>(g.t+g.c+g.k.join(" ")+user(g.u).n).toLowerCase().includes(w)));
r=r.filter(g=>(!fl.max||g.p[0]<=fl.max)&&user(g.u).r>=fl.rt);if(sort=="lo")r.sort((a,b)=>a.p[0]-b.p[0]);if(sort=="top")r.sort((a,b)=>user(b.u).r-user(a.u).r);
return`<div class="w"><div class="bar"><h1 style="font-size:26px;flex:1">${q?`Results for "${esc(q)}"`:cat||"All gigs"}</h1>
<select aria-label="Category" onchange="location.hash='#/search/${encodeURIComponent(q)}/'+this.value"><option value="">All categories</option>${Object.keys(CATS).map(c=>`<option ${c==cat?"selected":""}>${c}</option>`).join("")}</select>
<input aria-label="Max price" type="number" min="1" placeholder="Max $" style="width:96px" value="${fl.max||""}" onchange="fl.max=+this.value;lim=8;route()"><select aria-label="Minimum rating" onchange="fl.rt=+this.value;lim=8;route()"><option value="0">Any rating</option><option value="4" ${fl.rt==4?"selected":""}>4.0 and up</option><option value="4.8" ${fl.rt==4.8?"selected":""}>4.8 and up</option></select><select aria-label="Sort" onchange="sort=this.value;route()"><option value="rel">Best match</option><option value="lo" ${sort=="lo"?"selected":""}>Lowest price</option><option value="top" ${sort=="top"?"selected":""}>Top rated</option></select></div>
${r.length?`<div class="grid">${r.slice(0,lim).map(card).join("")}</div>${r.length>lim?`<p style="text-align:center;margin:24px"><button class="btn g" onclick="lim+=8;route()">Show more (${r.length-lim} left)</button></p>`:""}`:`<p>No gigs match "${esc(q)}". Try a shorter keyword, like "logo" or "video".</p>`}</div>`},

gig:id=>{const g=find(id);if(!g||(g.x&&g.u!=S.me))return R.nf();const u=user(g.u),[nm,ds,d]=PK[pk];
return`<div class="w two"><div><h1 style="font-size:30px;line-height:1.15">${esc(g.t)}</h1>
<div class="row" style="margin:14px 0"><a class="row" href="#/profile/${g.u}">${av(g.u)}<b>${esc(u.n)}</b></a><span class="mut">${rate(u)}</span></div>
<div class="card">${cover(g,"height:300px;font-size:90px")}</div>
<h2>About this gig</h2><p>${g.d?esc(g.d):`Hi, I am ${esc(u.n)}${u.t?", "+esc(u.t.toLowerCase()):""}. ${esc(u.b||"")}`}</p><div>${chips(g.k)}</div>${faq(g)}
<h2>Reviews</h2>${revs(g)}</div>
<aside class="card sticky"><div class="tabs">${PK.map((x,j)=>`<button class="${j==pk?"on":""}" onclick="pk=${j};route()">${x[0]}</button>`).join("")}</div>
<div class="pad"><h3 style="font-size:28px" data-n="${g.p[pk]}">$${g.p[pk]}</h3><p style="margin:6px 0">${ds}</p><p class="mut">${d} day delivery</p>
${g.u==S.me?`<p class="mut" style="margin:16px 0 8px">This is your gig. Buyers see the Continue button here.</p>`:`<a class="btn l" style="display:block;margin:16px 0 8px" href="#/checkout/${g.id}/${pk}">Continue with ${nm} ($${g.p[pk]})</a>`}
<a class="btn g" style="display:block" href="#/messages/${g.u}">Message ${esc(u.n.split(" ")[0])}</a><button class="btn g" style="display:block;width:100%;margin-top:8px" onclick="fav(event,${g.id})">${isFav(g.id)?"Saved":"Save for later"}</button></div></aside></div>`},

profile:id=>{if(!U[id]&&!S.users[id])return R.nf();const u=user(id);
return`<div class="w" style="padding-top:28px"><div class="card pad row" style="gap:20px;align-items:flex-start">${av(id,"xl")}<div style="flex:1"><h1 style="font-size:28px">${esc(u.n)}</h1><p>${esc(u.t)}</p>${u.loc?`<p class="mut">${esc(u.loc)}</p>`:""}${u.v?`<p class="mut">${rate(u)}</p>`:""}<p style="margin:10px 0;max-width:60ch">${esc(u.b)}</p><div>${chips(u.s)}</div></div>
${id!=S.me?`<a class="btn" href="#/messages/${id}">Message</a>`:`<a class="btn g" href="#/edit">Edit profile</a>`}</div>
<h2>Gigs by ${esc(u.n.split(" ")[0])}</h2><div class="grid">${gigs().filter(g=>g.u==id).map(card).join("")||"<p>No gigs yet.</p>"}</div></div>`},

checkout:(id,i)=>{const g=find(id);if(!g)return R.nf();const p=g.p[i],fee=p*FEE;
return`<div class="w two"><form class="f" onsubmit="pay(event,${g.id},${i})"><h1 style="font-size:28px">Checkout</h1>
<label>Pay in<select onchange="cur=this.value;route()">${Object.keys(RATES).map(c=>`<option ${c==cur?"selected":""}>${c}</option>`).join("")}</select></label>
<label>Name on card<input required autocomplete="cc-name"></label><label>Card number<input required inputmode="numeric" maxlength="19" placeholder="Demo only, not stored" autocomplete="cc-number"></label>
<div class="row"><label style="flex:1">Expiry<input required placeholder="MM/YY" maxlength="5"></label><label style="flex:1">CVC<input required inputmode="numeric" maxlength="4"></label></div>
<button class="btn l">Pay ${fx(p+fee,cur)}</button></form>
<aside class="card pad sticky"><div class="row">${av(g.u)}<b>${esc(user(g.u).n)}</b></div><p style="margin:8px 0">${esc(g.t)}</p><span class="tag">${PK[i][0]}</span>
<div class="sum" style="margin-top:12px"><span>Gig</span><span>${fx(p,cur)}</span></div><div class="sum"><span>Service fee</span><span>${fx(fee,cur)}</span></div><div class="sum"><b>Total</b><b>${fx(p+fee,cur)}</b></div><p class="mut">${PK[i][2]} day delivery</p></aside></div>`},

orders:tab=>{const all=S.o.map(ord),buy=all.filter(o=>o.by==S.me),sell=all.filter(o=>(find(o.id)||{}).u==S.me),t=tab=="selling"?sell:buy,earn=sell.filter(o=>o.st=="done").reduce((a,o)=>a+o.net,0);
return`<div class="w" style="padding-top:28px"><div class="row"><h1 style="font-size:28px;flex:1">Orders</h1>${tab=="selling"?`<span>Earned <b>$${earn.toFixed(2)}</b></span>`:""}</div>
<div class="tabs" style="max-width:360px;margin:14px 0"><a class="tb ${tab=="selling"?"":"on"}" href="#/orders">Buying (${buy.length})</a><a class="tb ${tab=="selling"?"on":""}" href="#/orders/selling">Selling (${sell.length})</a></div>
<div style="display:grid;gap:12px">${t.map(row).join("")||(tab=="selling"?`<p>No orders yet. Orders for your gigs appear here.</p>`:`<p>No orders yet. <a href="#/search" style="color:var(--acc)">Browse gigs</a> to place your first one.</p>`)}</div></div>`},

order:ref=>{const o=S.o.map(ord).find(x=>x.ref==ref),g=o&&find(o.id);if(!g||(o.by!=S.me&&g.u!=S.me))return R.nf();
const buy=o.by==S.me,oth=user(buy?g.u:o.by),demo=buy&&!S.users[g.u],K=o.ref,st=o.st,at=st=="done"?3:st=="delivered"?2:st=="new"?0:1,
due=new Date(o.ts+PK[o.i][2]*864e5).toLocaleDateString(),
f=(k,ph,x="")=>`<form class="f2" onsubmit="step('${K}','${k}',this,event)">${x}<textarea name="x" rows="3" aria-label="Note" placeholder="${ph}"></textarea>`;
let act;
if(st=="new")act=buy?`<p>Waiting for ${esc(oth.n)} to start your order.</p>`:`<button class="btn l" onclick="step('${K}','start')">Start work</button>`;
else if(st=="working"||st=="revision")act=buy?`<p>${esc(oth.n)} is working on your order${st=="revision"?" after your revision request":""}.</p>`:`${f("deliver","Add a note for the buyer")}<input name="fl" placeholder="File names, separated by commas" aria-label="Files"><button class="btn l">Deliver work</button></form>`;
else if(st=="delivered")act=buy?`<p><b>Your order was delivered.</b> Check the activity below, then approve it or ask for changes.</p><button class="btn l" onclick="step('${K}','approve')">Approve and complete</button>${f("revise","What should change?")}<button class="btn g">Request revision</button></form>`:`<p>Waiting for the buyer to review your delivery.</p>`;
else act=o.rv?`<p><b>Review</b> <span style="color:#f5a524">${stars(o.rv.r)}</span></p><p>${esc(o.rv.x)}</p>`:buy?`<h3>How was ${esc(oth.n)}?</h3>${f("review","Share a few words about the work",`<span class="stars">${[5,4,3,2,1].map(n=>`<input type="radio" name="r" id="s${n}" value="${n}"><label for="s${n}" title="${n} stars">★</label>`).join("")}</span>`)}<button class="btn l">Post review</button></form>`:`<p>The buyer has not left a review yet.</p>`;
const dm=demo&&["new","working","revision"].includes(st)?`<div class="card pad" style="border-style:dashed;margin-top:16px"><p class="mut">This seller is a demo account, so nobody will respond. Simulate them:</p><button class="btn g" style="margin-top:8px" onclick="step('${K}','${st=="new"?"start":"deliver"}')">${st=="new"?"Seller starts work":"Seller delivers"}</button></div>`:"";
return`<div class="w two"><div><h1 style="font-size:28px;line-height:1.15">${esc(g.t)}</h1><p class="mut">${buy?"Seller":"Buyer"}: <a href="#/profile/${oth.id}" style="color:var(--acc)">${esc(oth.n)}</a>, order ${K}</p>
<div class="pg">${["Placed","Working","Delivered","Completed"].map((x,i)=>`<div><i class="${i<=at?"on":""}"></i><small>${x}</small></div>`).join("")}</div>
<div class="card pad" style="margin:18px 0">${act}</div>${dm}<h2>Activity</h2>
<ol class="tl">${o.log.map(([w,k,x,t])=>`<li><b>${esc(w==S.me?"You":user(w).n)}</b> <span class="mut">${new Date(t).toLocaleString()}</span><p>${esc(x)}</p></li>`).join("")}</ol></div>
<aside class="card pad sticky"><span class="tag">${ST[st]}</span><div class="sum" style="margin-top:12px"><span>Package</span><span>${PK[o.i][0]}</span></div>
<div class="sum"><span>${buy?"Price":"Your earnings"}</span><b>$${buy?o.amt:o.net.toFixed(2)}</b></div><div class="sum"><span>Due</span><span>${due}</span></div>
<a class="btn g" style="display:block;margin-top:14px" href="#/messages/${oth.id}">Message ${esc(oth.n.split(" ")[0])}</a></aside></div>`},

messages:uid=>{if(uid&&(U[uid]||S.users[uid])&&!S.th[uid])S.th[uid]=[];const ids=Object.keys(S.th);uid=uid&&S.th[uid]?uid:ids[0];
if(!uid)return`<div class="w" style="padding-top:28px"><p>No conversations yet. Open a gig and choose Message to start one.</p></div>`;
return`<div class="w" style="padding-top:28px"><div class="card msgs"><div>${ids.map(i=>`<a class="row ${i==uid?"on":""}" href="#/messages/${i}">${av(i)}<b>${esc(user(i).n)}</b></a>`).join("")}</div>
<div class="thread"><div class="log">${S.th[uid].map(([w,x])=>`<div class="bub ${w=="me"?"me":""}">${esc(x)}</div>`).join("")||`<p class="mut">Say hello to ${esc(user(uid).n)}.</p>`}${typing==uid?'<div class="bub typ"><i></i><i></i><i></i></div>':""}</div>
<form class="row" style="margin-top:12px" onsubmit="send(event,'${uid}')"><input name="m" required placeholder="Write a message" autocomplete="off" aria-label="Message"><button class="btn">Send</button></form></div></div></div>`},

sell:id=>{const mine=S.g.filter(g=>g.u==S.me),e=id&&mine.find(g=>g.id==id),mo=S.o.map(ord).filter(o=>(find(o.id)||{}).u==S.me),earn=mo.filter(o=>o.st=="done").reduce((a,o)=>a+o.net,0),cnt=g=>mo.filter(o=>o.id==g.id).length,
box=(n,v)=>`<div class="card pad"><span class="mut">${n}</span><h3 style="font-size:26px">${v}</h3></div>`;
return`<div class="w" style="padding-top:28px"><h1 style="font-size:28px">Seller dashboard</h1><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:14px">${box("Live gigs",mine.filter(g=>!g.x).length)}${box("Open orders",mo.filter(o=>o.st!="done").length)}${box("Earned","$"+earn.toFixed(2))}</div></div>
<div class="w two"><form class="f" onsubmit="saveGig(event,${e?e.id:0})"><h2 style="margin:0">${e?"Edit gig":"Create a gig"}</h2>
<label>I will<input name="t" required placeholder="design a logo for your startup" value="${e?esc(e.t.replace(/^I will /,"")):""}"></label>
<label>Category<select name="c">${Object.keys(CATS).map(c=>`<option ${e&&e.c==c?"selected":""}>${c}</option>`).join("")}</select></label>
<label>Keywords, separated by commas<input name="k" required placeholder="logo, branding, vector" value="${e?esc(e.k.join(", ")):""}"></label>
<label>Description<textarea name="d" rows="5" maxlength="600" placeholder="What the buyer gets, how you work, what you need from them">${e?esc(e.d||""):""}</textarea></label>
<label>FAQ, one per line as question | answer<textarea name="f" rows="3" placeholder="Do you offer refunds? | Yes, if I cannot deliver.">${e?esc((e.f||[]).map(a=>a.join(" | ")).join("\n")):""}</textarea></label>
<div class="row">${["Basic","Standard","Premium"].map((n,j)=>`<label style="flex:1">${n} price ($)<input name="p${j}" type="number" min="5" required value="${e?e.p[j]:""}"></label>`).join("")}</div>
<button class="btn l">${e?"Save changes":"Publish gig"}</button>${e?'<a class="btn g" href="#/sell">Cancel</a>':""}</form>
<div><h2 style="margin-top:0">Your gigs</h2><div style="display:grid;gap:12px">${mine.map(g=>`<div class="card pad"><div class="row"><b style="flex:1">${esc(g.t)}</b><span class="tag">${g.x?"Paused":"Live"}</span></div><p class="mut">From $${g.p[0]}, ${cnt(g)} orders</p><div class="row" style="flex-wrap:wrap;margin-top:8px"><a class="btn g" href="#/gig/${g.id}">View</a><a class="btn g" href="#/sell/${g.id}">Edit</a><button class="btn g" onclick="gx(${g.id})">${g.x?"Resume":"Pause"}</button><button class="btn g" onclick="gdel(${g.id})">Delete</button></div></div>`).join("")||'<p class="mut">Gigs you publish appear here and in search results.</p>'}</div></div></div>`},

saved:()=>{const a=S.fv[S.me]||[];return`<div class="w" style="padding-top:28px"><h1 style="font-size:28px;margin-bottom:16px">Saved gigs</h1>${a.length?`<div class="grid">${a.map(find).filter(g=>g&&!g.x).map(card).join("")}</div>`:"<p>Nothing saved yet. Tap the heart on any gig to keep it here.</p>"}</div>`},

notifications:()=>{const a=S.nt.filter(n=>n.to==S.me);setTimeout(()=>{if(a.some(n=>!n.r)){a.forEach(n=>n.r=1);save();nav()}},1500);
return`<div class="w" style="padding-top:28px;max-width:720px"><h1 style="font-size:28px;margin-bottom:16px">Notifications</h1>${a.map(n=>`<a class="card nt pad row" style="margin-bottom:10px" href="${n.l}"><span class="dot ${n.r?"":"on"}"></span><div style="flex:1">${esc(n.x)}<p class="mut">${new Date(n.t).toLocaleString()}</p></div></a>`).join("")||"<p>You are all caught up. Order updates show up here.</p>"}</div>`},

settings:()=>{const u=S.users[S.me],fm=(k,h,b)=>`<form class="f card pad" style="margin:16px 0;max-width:none" onsubmit="saveSet(event,'${k}')" novalidate><h3>${h}</h3>${b}</form>`;
return`<div class="w" style="padding-top:28px;max-width:640px"><h1 style="font-size:28px">Settings</h1>
${fm("acct","Email",`<label>Email address<input name="e" type="email" value="${esc(u.email)}"></label><p class="err" role="alert"></p><button class="btn">Update email</button>`)}
${fm("pw","Password",`<label>Current password<input name="o" type="password" autocomplete="current-password"></label><label>New password<input name="n" type="password" autocomplete="new-password"></label><p class="err" role="alert"></p><button class="btn">Change password</button>`)}
${fm("pref","Preferences",`<label>Currency<select name="c">${Object.keys(RATES).map(c=>`<option ${c==(u.cur||"USD")?"selected":""}>${c}</option>`).join("")}</select></label><label style="display:flex;font-weight:400;gap:8px"><input type="checkbox" name="m" style="width:auto" ${u.nm===0?"":"checked"}>Email me about new orders and messages</label><button class="btn">Save preferences</button>`)}
${fm("pay","Payouts",`<p class="mut">Choose how you want to be paid. Your payment provider collects the account details securely, so none are stored here.</p><label>Method<select name="m">${["Bank transfer","PayPal","Payoneer","Wise"].map(m=>`<option ${u.pay==m?"selected":""}>${m}</option>`).join("")}</select></label><button class="btn">Save payout method</button>`)}
<div class="card pad"><h3>Delete account</h3><p class="mut" style="margin:6px 0 12px">This removes your profile and gigs. Finish your open orders first.</p><button class="btn g" onclick="delAcc()">Delete my account</button></div></div>`},

forgot:()=>S.rst?`<div class="auth"><div class="side"><h1>Choose a new password.</h1><p>Enter the 6-digit code from your email.</p></div><form class="f" onsubmit="doReset(event)" novalidate><h2 style="margin:0">Reset password</h2>
<label>Code<input name="c" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></label><label>New password<input name="p" type="password" autocomplete="new-password" oninput="str(this)"></label><div class="str"><i></i></div>
<p class="mut">Demo mode: ${S.rst.id?`your code is <b>${S.rst.code}</b>.`:"no account has that email, so no code was sent."}</p><p class="err" role="alert"></p><button class="btn l">Save new password</button></form></div>`
:`<div class="auth"><div class="side"><h1>Reset your password.</h1><p>Enter your email and we will send you a 6-digit code.</p></div><form class="f" onsubmit="doForgot(event)" novalidate><h2 style="margin:0">Forgot password</h2>
<label>Email<input name="e" type="email" autocomplete="email"></label><p class="err" role="alert"></p><button class="btn l">Send code</button><p><a href="#/login" style="color:var(--acc);font-weight:600">Back to sign in</a></p></form></div>`,

page:k=>{const p=PG[k];return p?`<div class="w" style="padding-top:28px;max-width:720px"><h1 style="font-size:32px">${p[0]}</h1>${p[1].map(x=>`<p style="margin:14px 0">${x}</p>`).join("")}</div>`:R.nf()},

join:()=>`<div class="auth"><div class="side"><h1>Your next client is already searching.</h1><p>Create a free account to sell gigs, hire freelancers and message anyone on Gigora.</p></div>
<form class="f" onsubmit="doJoin(event)" novalidate><h2 style="margin:0">Create your account</h2>
<label>Full name<input name="n" required autocomplete="name"></label><label>Email<input name="e" type="email" required autocomplete="email"></label>
<label>Password<span class="row"><input name="p" type="password" required autocomplete="new-password" oninput="str(this)"><button type="button" class="btn g" onclick="tp(this)">Show</button></span></label><div class="str"><i></i></div>
<label style="display:flex;font-weight:400;gap:8px"><input name="t" type="checkbox" style="width:auto">I agree to the terms and privacy policy</label><p class="err" role="alert"></p>
<button class="btn l">Create account</button><p>Already a member? <a href="#/login" style="color:var(--acc);font-weight:600">Sign in</a></p></form></div>`,

login:()=>`<div class="auth"><div class="side"><h1>Welcome back.</h1><p>Pick up your orders and messages where you left them.</p></div>
<form class="f" onsubmit="doLogin(event)" novalidate><h2 style="margin:0">Sign in</h2><label>Email<input name="e" type="email" required autocomplete="email"></label>
<label>Password<span class="row"><input name="p" type="password" required autocomplete="current-password"><button type="button" class="btn g" onclick="tp(this)">Show</button></span></label><p class="err" role="alert"></p>
<a href="#/forgot" style="color:var(--acc);font-weight:600">Forgot password?</a><button class="btn l">Sign in</button><p>New here? <a href="#/join" style="color:var(--acc);font-weight:600">Create an account</a></p></form></div>`,

verify:()=>{if(!S.pend)return`<div class="w" style="padding-top:28px"><p>Nothing to verify. <a href="#/join" style="color:var(--acc)">Create an account</a></p></div>`;
return`<div class="auth"><div class="side"><h1>Check your inbox.</h1><p>We sent a 6-digit code to ${esc(S.users[S.pend.id].email)}.</p></div>
<form class="f" onsubmit="doVer(event)"><h2 style="margin:0">Enter your code</h2><input name="c" required inputmode="numeric" maxlength="6" autocomplete="one-time-code" style="font-size:28px;letter-spacing:.4em;text-align:center">
<p class="mut">Demo mode: no email is sent, so your code is <b>${S.pend.code}</b>.</p><p class="err" role="alert"></p><button class="btn l">Verify email</button><button type="button" class="btn g" onclick="resend()">Send a new code</button></form></div>`},

edit:()=>{const u=S.users[S.me];ph=u.photo||"";
return`<div class="w two"><form class="f" onsubmit="saveP(event)" oninput="upd(this)"><h1 style="font-size:28px">${u.t||u.b?"Edit your profile":"Create your profile"}</h1>
<label>Photo<span class="row"><span id="pa">${avu(u,"xl")}</span><input type="file" accept="image/*" onchange="pic(this)"></span></label>
<label>Display name<input name="n" required value="${esc(u.n)}"></label><label>Headline<input name="t" maxlength="60" placeholder="Logo designer" value="${esc(u.t)}"></label>
<label>Location<input name="loc" placeholder="City, Country" value="${esc(u.loc||"")}"></label>
<label>Bio<textarea name="b" rows="5" maxlength="300">${esc(u.b)}</textarea><small class="mut" id="cc">${u.b.length}/300</small></label>
<label>Skills, separated by commas<input name="s" placeholder="Logo, Branding" value="${esc(u.s.join(", "))}"></label><button class="btn l">Save profile</button></form>
<aside class="card pad sticky" id="pv">${pvh(u)}</aside></div>`},
nf:()=>`<div class="w" style="padding-top:28px"><h1>Page not found</h1><p><a href="#/" style="color:var(--acc)">Back to home</a></p></div>`};

function route(hard){const[p,...a]=location.hash.slice(2).split("/");if(["messages","orders","order","sell","checkout","edit","saved","notifications","settings"].includes(p)&&!S.me){next=location.hash;location.hash="#/login";return}if(S.me&&(p=="login"||p=="join")){location.hash="#/";return}nav();document.body.dataset.p=p||"home";$("#app").innerHTML=(R[p||"home"]||R.nf)(...a);post(!hard)}
const go=()=>{pk=0;lim=8;route(1);scrollTo(0,0)};addEventListener("hashchange",()=>document.startViewTransition&&!RM?document.startViewTransition(go):go());
async function pay(e,id,i){e.preventDefault();const g=find(id),r=await Pay.charge({gig:id,pkg:i,amount:g.p[i]*(1+FEE),currency:cur});
if(r.ok){S.o.unshift({by:S.me,ref:r.ref,id,i,cur,amt:g.p[i],net:g.p[i]*(1-COMMISSION),at:new Date().toLocaleDateString(),ts:Date.now(),st:"new",log:[[S.me,"placed","Order placed",Date.now()]]});notify(g.u,"New order: "+g.t,"#/order/"+r.ref);save();ok()}}
function send(e,uid){e.preventDefault();const m=e.target.m.value.trim();if(!m)return;S.th[uid].push(["me",m]);save();typing=uid;route();
setTimeout(()=>{typing=0;S.th[uid].push(["t","Thanks for the message. I will reply properly in a moment."]);save();if(location.hash.includes("messages"))route()},1600)}
const sha=async p=>{try{return[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(p)))].map(x=>x.toString(16).padStart(2,"0")).join("")}catch(e){return btoa(p)}};
const code=()=>String(Math.floor(1e5+Math.random()*9e5));
// Auth hooks: swap each for a fetch() to your PHP endpoints; hash passwords server-side with password_hash()
const Auth={async signup(d){if(Object.values(S.users).some(u=>u.email==d.email.toLowerCase()))return{err:"An account with this email already exists. Sign in instead."};
const id="u"+Date.now().toString(36);S.users[id]={id,email:d.email.toLowerCase(),pw:await sha(d.pw),n:d.n,t:"",b:"",s:[],loc:"",photo:"",r:0,v:0,h:[18,45,105,150,345][Math.random()*5|0],ok:0};S.pend={id,code:code()};save();return{}},
async login(e,p){const u=Object.values(S.users).find(u=>u.email==e.toLowerCase());if(!u||u.pw!=await sha(p))return{err:"Email or password is incorrect."};
if(!u.ok){S.pend={id:u.id,code:code()};save();return{verify:1}}S.me=u.id;save();return{}}};
const bad=(f,m)=>{f.querySelector(".err").textContent=m;f.classList.remove("shake");void f.offsetWidth;f.classList.add("shake")};
const nav=()=>{const u=S.me&&S.users[S.me];if(u&&u.cur&&!nav.c){cur=u.cur;nav.c=1}$("nav").classList.remove("open");$("nav").innerHTML='<a href="#/search">Browse</a>'+(u?`<a href="#/messages">Messages</a><a href="#/orders">Orders${bd()}</a><a href="#/sell">Sell</a><a href="#/notifications" aria-label="Notifications">🔔${unread()?` <span class="tag">${unread()}</span>`:""}</a><span class="mn"><button class="row" onclick="this.parentNode.classList.toggle('open')" aria-label="Account menu">${avu(u)}${esc(u.n.split(" ")[0])}</button><span class="dd"><a href="#/profile/${u.id}">My profile</a><a href="#/edit">Edit profile</a><a href="#/saved">Saved gigs</a><a href="#/settings">Settings</a><a href="#/" onclick="out();return false">Log out</a></span></span>`:'<a href="#/login">Sign in</a><a class="btn l" href="#/join" style="padding:6px 16px">Join</a>')};
function out(){S.me=null;save();nav();location.hash!="#/"?location.hash="#/":route(1)}
function tp(b){const i=b.previousElementSibling;i.type=i.type=="password"?"text":"password";b.textContent=i.type=="password"?"Show":"Hide"}
function str(i){const v=i.value,k=[v.length>7,/\d/.test(v),/[A-Z]/.test(v),/[^\w\s]/.test(v)].filter(Boolean).length,b=i.closest("form").querySelector(".str i");b.style.width=k*25+"%";b.style.background=["#e5484d","#e5484d","#f5a524","#9bd22b","#5bb318"][k]}
async function doJoin(e){e.preventDefault();const f=e.target,v=n=>f[n].value.trim();
if(!v("n"))return bad(f,"Enter your name.");if(!/^\S+@\S+\.\S+$/.test(v("e")))return bad(f,"Enter a valid email address.");
if(f.p.value.length<8)return bad(f,"Use at least 8 characters for your password.");if(!f.t.checked)return bad(f,"Accept the terms to continue.");
const r=await Auth.signup({n:v("n"),email:v("e"),pw:f.p.value});if(r.err)return bad(f,r.err);location.hash="#/verify"}
async function doLogin(e){e.preventDefault();const f=e.target,r=await Auth.login(f.e.value.trim(),f.p.value);if(r.err)return bad(f,r.err);if(r.verify){location.hash="#/verify";return}const t=next;next="";location.hash=t&&t!="#/login"?t:"#/"}
function doVer(e){e.preventDefault();const f=e.target;if(f.c.value.trim()!=S.pend.code)return bad(f,"That code is not right. Check it and try again.");const u=S.users[S.pend.id];u.ok=1;S.me=u.id;S.pend=null;save();location.hash=u.t||u.b?(next||"#/"):"#/edit"}
function resend(){S.pend.code=code();save();route()}
const pvh=u=>`<div class="row" style="gap:16px;align-items:flex-start">${avu(u,"xl")}<div><h3 style="font-size:22px">${esc(u.n||"Your name")}</h3><p>${esc(u.t||"Your headline")}</p><p class="mut">${esc(u.loc||"Location")}</p></div></div><p style="margin:12px 0">${esc(u.b||"Your bio appears here.")}</p>${chips(u.s||[])}`;
const sk=v=>v.split(",").map(x=>x.trim()).filter(Boolean).slice(0,8);
function upd(f){const u={...S.users[S.me],n:f.n.value,t:f.t.value,loc:f.loc.value,b:f.b.value,s:sk(f.s.value),photo:ph};$("#pv").innerHTML=pvh(u);$("#pa").innerHTML=avu(u,"xl");$("#cc").textContent=u.b.length+"/300"}
function pic(i){const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement("canvas"),m=Math.min(im.width,im.height);c.width=c.height=200;c.getContext("2d").drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,200,200);ph=c.toDataURL("image/jpeg",.8);upd(i.form)};im.src=r.result};r.readAsDataURL(f)}
function saveP(e){e.preventDefault();const f=e.target;Object.assign(S.users[S.me],{n:f.n.value.trim(),t:f.t.value.trim(),loc:f.loc.value.trim(),b:f.b.value.trim(),s:sk(f.s.value),photo:ph});save();const t=next;next="";location.hash=t||"#/profile/"+S.me}
const COMMISSION=.1; // set your marketplace commission (share kept from each order)
const ST={new:"Waiting for seller",working:"In progress",delivered:"Delivered",revision:"Revision requested",done:"Completed"};
const stars=n=>"★".repeat(n)+"☆".repeat(5-n);
const revs=g=>[...S.o.filter(o=>o.rv&&o.id==g.id).map(o=>[user(o.by).n,o.rv.x,o.rv.r]),...(BASE.includes(g)?REV.map(r=>[r[0],r[1],5]):[])].map(([n,x,r])=>`<div class="card pad" style="margin-bottom:10px"><b>${esc(n)}</b> <span style="color:#f5a524">${stars(r)}</span><p>${esc(x)}</p></div>`).join("")||'<p class="mut">No reviews yet. They appear here once a buyer completes an order.</p>';
const ord=o=>{const g=find(o.id)||{p:[0,0,0]};o.st=o.st||"new";o.amt=o.amt??g.p[o.i];o.net=o.net??o.amt*(1-COMMISSION);o.ts=o.ts||Date.now();o.log=o.log||[[o.by,"placed","Order placed",o.ts]];return o};
const row=o=>{const g=find(o.id);if(!g)return"";const buy=o.by==S.me,p=user(buy?g.u:o.by);return`<a class="card nt pad row" href="#/order/${o.ref}"><div style="flex:1"><b>${esc(g.t)}</b><p class="mut">${buy?"Seller":"Buyer"}: ${esc(p.n)}, ${PK[o.i][0]}, $${o.amt}, ref ${o.ref}</p></div><span class="tag">${ST[o.st]}</span></a>`};
const bd=()=>{const n=S.o.map(ord).filter(o=>{const g=find(o.id);return g&&((o.by==S.me&&o.st=="delivered")||(g.u==S.me&&(o.st=="new"||o.st=="revision")))}).length;return n?` <span class="tag">${n}</span>`:""};
// Order actions: swap each branch for a fetch() to your PHP order endpoints
function step(ref,k,f,e){e&&e.preventDefault();const o=S.o.find(x=>x.ref==ref),g=find(o.id),v=n=>f&&f[n]?f[n].value.trim():"",L=(w,t,x)=>o.log.push([w,t,x,Date.now()]);
({start:()=>{o.st="working";L(g.u,"working","Seller started working on the order")},
deliver:()=>{o.st="delivered";L(g.u,"delivered",(v("x")||"Work delivered")+(v("fl")?" Files: "+v("fl"):""))},
approve:()=>{o.st="done";L(o.by,"done","Buyer approved the delivery")},
revise:()=>{o.st="revision";L(o.by,"revision",v("x")||"Revision requested")},
review:()=>{o.rv={r:+(f&&f.r.value)||5,x:v("x")};L(o.by,"review","Left a "+o.rv.r+" star review")}}[k])();const sl=k=="start"||k=="deliver",MS={start:"started your order",deliver:"delivered your order",approve:"approved the delivery",revise:"requested a revision",review:"left a review"};notify(sl?o.by:g.u,user(sl?g.u:o.by).n+" "+MS[k]+": "+g.t,"#/order/"+ref);save();route()}
const PG={how:["How Gigora works",["Find a gig. Search by keyword or browse a category, then compare the Basic, Standard and Premium packages.","Order with confidence. Pay at checkout in your currency and message the seller if you have questions.","Get your work. The seller delivers, you approve it or ask for a revision, and then you leave a review.","Start selling. Create a free profile, publish a gig with your prices and keywords, and manage orders from your Orders page."]],
terms:["Terms of service",["Sample text: replace this with terms written or reviewed by a lawyer before launch.","By using Gigora you agree to give accurate information, respect other members and use the platform only for lawful work.","Buyers pay through the platform and sellers deliver the work described in their gig. Disputes are reviewed by the Gigora team.","Gigora may suspend accounts that break these terms."]],
privacy:["Privacy policy",["Sample text: replace this with a privacy policy written or reviewed by a lawyer before launch.","We collect the details you give us, such as your name, email, profile and orders, to run the marketplace.","We do not sell your personal information. Payments are handled by a payment provider.","You can edit your profile or delete your account at any time from Settings."]]};
const faq=g=>g.f&&g.f.length?`<h2>FAQ</h2>${g.f.map(([q,a])=>`<details class="card pad"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}`:"";
const isFav=id=>S.me&&(S.fv[S.me]||[]).includes(id);
const heart=g=>`<span class="hrt ${isFav(g.id)?"on":""}" role="button" tabindex="0" aria-label="Save gig" onclick="fav(event,${g.id})" onkeydown="event.key=='Enter'&&fav(event,${g.id})">♥</span>`;
function fav(e,id){e.preventDefault();e.stopPropagation();if(!S.me){next=location.hash;location.hash="#/login";return}const a=S.fv[S.me]=S.fv[S.me]||[],i=a.indexOf(id);i<0?a.push(id):a.splice(i,1);save();route()}
const notify=(to,x,l)=>S.nt.unshift({to,x,l,t:Date.now(),r:0});
const unread=()=>S.nt.filter(n=>n.to==S.me&&!n.r).length;
function toast(m){document.body.insertAdjacentHTML("beforeend",`<div class="toast">${esc(m)}</div>`);setTimeout(()=>{const t=$(".toast");t&&t.remove()},2200)}
function saveGig(e,id){e.preventDefault();const f=e.target.elements,d={t:"I will "+f.t.value.trim().replace(/^i will\s+/i,""),c:f.c.value,k:f.k.value.split(",").map(x=>x.trim().toLowerCase()).filter(Boolean),d:f.d.value.trim(),f:f.f.value.split("\n").map(l=>l.split("|").map(x=>x.trim())).filter(a=>a[0]&&a[1]),p:[+f.p0.value,+f.p1.value,+f.p2.value]};
if(id){const g=S.g.find(x=>x.id==id&&x.u==S.me);if(g)Object.assign(g,d);save();toast("Gig updated");location.hash="#/sell"}else{S.g.unshift({id:Date.now(),u:S.me,...d});save();toast("Gig published");route()}}
function gx(id){const g=S.g.find(x=>x.id==id);g.x=!g.x;save();route()}
function gdel(id){if(S.o.some(o=>o.id==id))return alert("This gig has orders, so it cannot be deleted. Pause it instead.");if(!confirm("Delete this gig?"))return;S.g=S.g.filter(g=>g.id!=id);save();route()}
async function saveSet(e,k){e.preventDefault();const f=e.target,u=S.users[S.me];
if(k=="acct"){const m=f.e.value.trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(m))return bad(f,"Enter a valid email address.");if(Object.values(S.users).some(x=>x.id!=u.id&&x.email==m))return bad(f,"That email is already in use.");u.email=m}
if(k=="pw"){if(u.pw!=await sha(f.o.value))return bad(f,"Your current password is not right.");if(f.n.value.length<8)return bad(f,"Use at least 8 characters for the new password.");u.pw=await sha(f.n.value);f.reset()}
if(k=="pref"){u.cur=cur=f.c.value;u.nm=f.m.checked?1:0}
if(k=="pay")u.pay=f.m.value;
const er=f.querySelector(".err");if(er)er.textContent="";save();toast("Saved")}
function delAcc(){if(!confirm("Delete your account? This cannot be undone."))return;if(S.o.some(o=>o.st!="done"&&(o.by==S.me||(find(o.id)||{}).u==S.me)))return alert("Finish your open orders first.");delete S.users[S.me];S.g=S.g.filter(g=>g.u!=S.me);S.me=null;save();nav();location.hash!="#/"?location.hash="#/":route(1)}
function doForgot(e){e.preventDefault();const f=e.target,m=f.e.value.trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(m))return bad(f,"Enter a valid email address.");const u=Object.values(S.users).find(x=>x.email==m);S.rst={id:u?u.id:"",code:code()};save();route()}
async function doReset(e){e.preventDefault();const f=e.target;if(!S.rst.id||f.c.value.trim()!=S.rst.code)return bad(f,"That code is not right. Check it and try again.");if(f.p.value.length<8)return bad(f,"Use at least 8 characters for your password.");S.users[S.rst.id].pw=await sha(f.p.value);S.rst=null;save();toast("Password updated. Sign in with it now.");location.hash="#/login"}
addEventListener("click",e=>{if(!e.target.closest(".mn"))document.querySelectorAll(".mn.open").forEach(m=>m.classList.remove("open"))});
const RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
function ok(){document.body.insertAdjacentHTML("beforeend",'<div id="ok"><svg viewBox="0 0 52 52" width="96"><circle cx="26" cy="26" r="24" fill="none" stroke="#c8f542" stroke-width="3"/><path d="M14 27l8 8 16-17" fill="none" stroke="#c8f542" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>Order placed</div>');setTimeout(()=>{location.hash="#/orders";setTimeout(()=>$("#ok")&&$("#ok").remove(),500)},1400)}
function post(soft){
const hin=$(".hin"),h=$(".hero h1");
if(h&&!h.dataset.s){h.dataset.s=1;h.innerHTML=h.textContent.split(" ").map((w,i)=>`<span class="wd"><span style="--i:${i}">${w}</span></span>`).join("");requestAnimationFrame(()=>requestAnimationFrame(()=>hin.classList.add("go")))}
const io=new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");o.unobserve(e.target)}}),{threshold:.1});
document.querySelectorAll(".grid>*,#app h2,.two>*,#app .card.pad,.auth .f>*").forEach(el=>{el.classList.add("rv");el.style.setProperty("--i",Math.min([...el.parentNode.children].indexOf(el),8));soft||RM?el.classList.add("in"):io.observe(el)});
document.querySelectorAll("[data-n]").forEach(el=>{const n=+el.dataset.n,t0=performance.now();if(RM)return;(function f(t){const k=Math.min((t-t0)/700,1);el.textContent="$"+Math.round(n*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)})(t0)});
if($("#cv"))net()}
function net(){const c=$("#cv");if(RM)return;const x=c.getContext("2d");let w,h,P=[],m={x:-999,y:-999};
const fit=()=>{w=c.width=c.offsetWidth;h=c.height=c.offsetHeight;P=Array.from({length:Math.min(80,w/14|0)},()=>({x:Math.random()*w,y:Math.random()*h,vx:Math.random()-.5,vy:Math.random()-.5}))};fit();addEventListener("resize",fit);
c.parentNode.onpointermove=e=>{const r=c.getBoundingClientRect();m.x=e.clientX-r.left;m.y=e.clientY-r.top};c.parentNode.onpointerleave=()=>m.x=-999;
(function f(){if(!c.isConnected)return;x.fillStyle="rgba(7,8,10,.2)";x.fillRect(0,0,w,h);
for(const p of P){const dx=m.x-p.x,dy=m.y-p.y,d=Math.hypot(dx,dy);if(d<200&&d>1){p.vx+=dx/d*.06;p.vy+=dy/d*.06}p.vx*=.985;p.vy*=.985;p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>w)p.vx*=-1;if(p.y<0||p.y>h)p.vy*=-1;x.fillStyle="#c8f542";x.fillRect(p.x-1.5,p.y-1.5,3,3)}
for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const d=Math.hypot(P[i].x-P[j].x,P[i].y-P[j].y);if(d<120){x.strokeStyle=`rgba(200,245,66,${.4*(1-d/120)})`;x.beginPath();x.moveTo(P[i].x,P[i].y);x.lineTo(P[j].x,P[j].y);x.stroke()}}
requestAnimationFrame(f)})()}
if(!RM){
addEventListener("pointermove",e=>{const c=e.target.closest&&e.target.closest("a.card"),b=e.target.closest&&e.target.closest(".btn");
document.querySelectorAll("a.card[style*='--rx']").forEach(k=>{if(k!==c){k.style.removeProperty("--rx");k.style.removeProperty("--ry")}});
if(c){const r=c.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;c.style.setProperty("--rx",(.5-py)*8+"deg");c.style.setProperty("--ry",(px-.5)*8+"deg");c.style.setProperty("--mx",px*100+"%");c.style.setProperty("--my",py*100+"%")}
document.querySelectorAll(".btn[style*='translate']").forEach(k=>{if(k!==b)k.style.transform=""});
if(b){const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.2}px,${(e.clientY-r.top-r.height/2)*.3}px)`}});
let last=scrollY,v=0,sy=scrollY;const hd=$("header");
(function tick(){const y=scrollY;v+=((y-sy)-v)*.12;sy=y;document.body.style.setProperty("--sk",Math.max(-1.6,Math.min(1.6,v*.06))+"deg");
const hi=$(".hin");if(hi&&y<innerHeight){const k=y/innerHeight;hi.style.transform=`translateY(${y*.3}px) scale(${1-k*.07})`;hi.style.opacity=Math.max(0,1-k*1.15)}
if(Math.abs(y-last)>4){hd.classList.toggle("hide",y>last&&y>120);last=y}requestAnimationFrame(tick)})()}
if(RM){$("#ld").remove();route(1)}else{setTimeout(()=>{$("#ld").classList.add("out");route(1)},1500);setTimeout(()=>$("#ld").remove(),2600)}