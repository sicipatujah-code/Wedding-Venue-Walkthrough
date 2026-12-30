"use strict";
const $=id=>document.getElementById(id),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const seg=(v,a,b)=>clamp((v-a)/(b-a)),ease=v=>{v=clamp(v);return v*v*(3-2*v)};
const motion=matchMedia("(prefers-reduced-motion: reduce)");
const stage=$("stage"),walk=$("walkthrough"),header=$("header"),film=$("film"),plate=$("plate"),ctx=film.getContext("2d",{alpha:false});
const chapters=[...document.querySelectorAll(".scene")],timelineBtns=[...document.querySelectorAll(".timeline-track button")],goBtns=[...document.querySelectorAll("[data-go]")];
const labels=["PEMBUKA","SELAMAT DATANG","SATU JANJI","AKAD NIKAH","RESEPSI","HARI BAHAGIA"];
const anchors=[0,.22,.41,.58,.76,.97];
const files=["entrance.webp","aisle.webp","garden.webp","reception.webp","overview.webp"];
const images=files.map((name,i)=>{let im=new Image();im.src="assets/"+name;im.addEventListener("load",()=>{if(!running&&!motion.matches){running=true;requestAnimationFrame(frame)}});return im});
let cw=0,ch=0,px=0,py=0,sx=0,sy=0,target=0,progress=0,last=performance.now(),active=-1,running=false,filmReady=false,lastRender=-1;
function size(){let d=Math.min(devicePixelRatio||1,1.5);cw=Math.round(stage.clientWidth*d);ch=Math.round(stage.clientHeight*d);if(cw&&ch){film.width=cw;film.height=ch;lastRender=-1;}}
size();new ResizeObserver(size).observe(stage);
function drawCover(im,zoom,offsetX,offsetY,alpha=1){
 if(!im.complete||!im.naturalWidth||!cw||!ch)return false;
 let scale=Math.max(cw/im.naturalWidth,ch/im.naturalHeight)*zoom;
 let w=im.naturalWidth*scale,h=im.naturalHeight*scale;
 let x=(cw-w)/2+clamp(offsetX,-Math.max(0,(w-cw)/2),Math.max(0,(w-cw)/2));
 let y=(ch-h)/2+clamp(offsetY,-Math.max(0,(h-ch)/2),Math.max(0,(h-ch)/2));
 ctx.globalAlpha=alpha;ctx.drawImage(im,x,y,w,h);ctx.globalAlpha=1;return true
}
// Original synthetic camera reel: each view has its own camera path and hold.
// Mixed adjacent views are rendered into a continuous cover-fitted 2D canvas.
// No external video or remote assets are needed.
const reel=[
 {start:0,end:.18,idx:0,from:1.015,to:1.48,x:0,y:-.03},
 {start:.10,end:.33,idx:1,from:1.08,to:1.43,x:0,y:.015},
 {start:.30,end:.56,idx:2,from:1.16,to:1.04,x:.01,y:0},
 {start:.53,end:.83,idx:3,from:1.26,to:1.02,x:-.035,y:.015},
 {start:.80,end:1,idx:4,from:1.30,to:1.015,x:0,y:0}
];
function renderFilm(p){
 if(!ctx||!cw||!ch||!images[0].naturalWidth)return;
 const weights=[1-ease(seg(p,.12,.20)),ease(seg(p,.12,.20))*(1-ease(seg(p,.29,.36))),ease(seg(p,.29,.36))*(1-ease(seg(p,.62,.69))),ease(seg(p,.62,.69))*(1-ease(seg(p,.81,.89))),ease(seg(p,.81,.89))];
 let base=weights.indexOf(Math.max(...weights));if(!images[base].naturalWidth)base=0;
 ctx.fillStyle="#253c2b";ctx.fillRect(0,0,cw,ch);
 function draw(i,alpha){const k=reel[i],t=ease(seg(p,k.start,k.end)),z=mix(k.from,k.to,t);return drawCover(images[i],z,(sx*.018+k.x*t)*cw, (sy*.013+k.y*t)*ch,alpha);}
 // Draw earlier view first; use normalized alphas for the next view.
 let drew=false,total=0;
 weights.forEach((w,i)=>{if(w<=.001||!images[i].naturalWidth)return;total+=w;drew=draw(i,drew?w/total:1)||drew});
 if(!drew)drew=draw(base,1);
 if(drew&&!filmReady){filmReady=true;film.classList.add("ready");plate.style.opacity="0"}
}
function updateTarget(){
 if(motion.matches){header.classList.add("solid");return}
 const r=walk.getBoundingClientRect(),dist=walk.offsetHeight-stage.offsetHeight;
 target=dist>0?clamp(-r.top/dist):0;
 header.classList.toggle("solid",r.bottom<=90);
 if(!running){running=true;last=performance.now();requestAnimationFrame(frame)}
}
function setActive(i){if(active===i)return;active=i;chapters.forEach((c,j)=>{let on=i===j;c.classList.toggle("active",on);c.setAttribute("aria-hidden",String(!on));c.inert=!on});
 timelineBtns.forEach((b,j)=>{if(j===i)b.setAttribute("aria-current","step");else b.removeAttribute("aria-current")});
 $("chapter-label").textContent=labels[i];$("prev").disabled=i===0;$("next").disabled=i===chapters.length-1;
}
function jump(i){i=clamp(i,0,chapters.length-1);if(motion.matches){chapters[i].scrollIntoView({behavior:"auto"});return}const travel=walk.offsetHeight-stage.offsetHeight;window.scrollTo({top:walk.offsetTop+travel*anchors[i],behavior:"smooth"})}
goBtns.forEach(btn=>btn.addEventListener("click",()=>jump(+btn.dataset.go)));$("prev").addEventListener("click",()=>jump(active-1));$("next").addEventListener("click",()=>jump(active+1));
const entry=document.querySelector(".entry-copy"),guestBox=document.querySelector(".entry-guest"),sign=$("spatial-sign"),aisleCopy=document.querySelector(".aisle-message"),promiseCopy=document.querySelector(".promise-copy"),ringStage=$("ring-stage"),venue=$("ceremony-card"),receptionHeading=document.querySelector(".reception-heading"),ceremonyHeading=document.querySelector(".scene-ceremony .venue-heading"),stack=[...document.querySelectorAll(".stack-card")],overview=document.querySelector(".overview-copy");
function frame(now){
 if(motion.matches){running=false;return}
 let dt=Math.min(64,now-last);last=now;progress+=(target-progress)*(1-Math.pow(.78,Math.max(dt,1)/16.667));if(Math.abs(target-progress)<.0002)progress=target;
 sx+=(px-sx)*.06;sy+=(py-sy)*.06;
 const p=progress;const c1=ease(seg(p,.10,.20)),c2=ease(seg(p,.30,.37)),c3=ease(seg(p,.46,.53)),c4=ease(seg(p,.64,.71)),c5=ease(seg(p,.81,.89));
 const op=[1-c1,c1*(1-c2),c2*(1-c3),c3*(1-c4),c4*(1-c5),c5],i=op.indexOf(Math.max(...op));setActive(i);
 chapters.forEach((c,j)=>{c.style.opacity=op[j];c.style.visibility=op[j]>.003?"visible":"hidden"});
 renderFilm(p);
 const h=ease(seg(p,.025,.18));entry.style.transform="translate3d("+(-h*100-sx*8)+"px,"+(h*50)+"px,0) scale("+(1+h*.13)+")";entry.style.filter="blur("+h*10+"px)";entry.style.opacity=1-h;guestBox.style.opacity=1-ease(seg(p,.06,.16));
 // A sign placed at the virtual vanishing point travels toward the visitor.
 const signIn=ease(seg(p,.10,.16)),q=ease(seg(p,.13,.22)),signOut=1-ease(seg(p,.17,.215));sign.style.opacity=signIn*signOut;sign.style.transform="translate(-50%,calc(-50% - "+q*36+"vh)) scale("+(0.65+q*3.0)+")";sign.style.filter="blur("+q*5+"px)";
 const ai=ease(seg(p,.17,.22)),ao=ease(seg(p,.29,.36));aisleCopy.style.opacity=ai*(1-ao);aisleCopy.style.filter="blur("+((1-ai)*9+ao*9)+"px)";aisleCopy.style.transform="translate(-50%,calc(-50% + "+((1-ai)*22-ao*30)+"px))";
 const pi=ease(seg(p,.34,.41)),po=ease(seg(p,.46,.53));promiseCopy.style.opacity=pi*(1-po);promiseCopy.style.filter="blur("+((1-pi)*8+po*8)+"px)";
 const ci=ease(seg(p,.50,.57)),co=ease(seg(p,.64,.71));ceremonyHeading.style.opacity=ci*(1-co);ceremonyHeading.style.filter="blur("+((1-ci)*7+co*8)+"px)";ceremonyHeading.style.transform="translate3d("+((1-ci)*22-co*35)+"px,0,0)";
 venue.style.opacity=ci*(1-co);venue.style.filter="blur("+((1-ci)*7+co*8)+"px)";venue.style.transform=innerWidth<=760?"translate3d(0,"+((1-ci)*30+co*18)+"px,0)":"translate3d("+((1-ci)*35+co*35)+"px,-50%,0) perspective(1100px) rotateY("+(-7*(1-ci*.7))+"deg)";
 const ri=ease(seg(p,.67,.74)),ro=ease(seg(p,.81,.89));receptionHeading.style.opacity=ri*(1-ro);receptionHeading.style.filter="blur("+((1-ri)*7+ro*8)+"px)";
 stack.forEach((card,j)=>{let t=ease(seg(p,.675+j*.013,.73+j*.013));card.style.opacity=t*(1-ro);card.style.filter="blur("+((1-t)*9+ro*7)+"px)";let y=(1-t)*40+ro*24,rot=innerWidth>760?(j-1)*-4*(1-t):0;card.style.transform="perspective(1000px) translateY("+y+"px) rotateY("+rot+"deg) scale("+(0.92+.08*t)+")"});
 const oi=ease(seg(p,.85,.94));overview.style.opacity=oi;overview.style.filter="blur("+((1-oi)*10)+"px)";overview.style.transform="translate(-50%,-50%) scale("+(1.05-.05*oi)+")";
 $("progress").style.transform="scaleX("+p+")";stage.dataset.progress=p;stage.dataset.scene=i;ringStage.style.setProperty("--ring-turn",((p-.4)*40)+"deg");
 const rect=walk.getBoundingClientRect();header.classList.toggle("solid",rect.bottom<=90);if(rect.bottom<=0||rect.top>innerHeight){running=false;return}requestAnimationFrame(frame)
}
function setupReveals(){if(!("IntersectionObserver" in window)||motion.matches)return;document.documentElement.classList.add("motion-enabled");const observer=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("visible");observer.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll(".reveal:not(.visible)").forEach(e=>observer.observe(e))}
function motionSetup(){if(motion.matches){chapters.forEach(c=>{c.classList.add("active");c.inert=false;c.setAttribute("aria-hidden","false");c.style.removeProperty("opacity");c.style.removeProperty("visibility")});[entry,guestBox,sign,aisleCopy,promiseCopy,venue,ceremonyHeading,receptionHeading,...stack,overview].forEach(e=>["opacity","filter","transform"].forEach(p=>e.style.removeProperty(p)));header.classList.add("solid");stage.dataset.scene=2;stage.dataset.progress=.41;document.documentElement.classList.remove("motion-enabled")}else{active=-1;updateTarget();setupReveals()}}
window.addEventListener("scroll",updateTarget,{passive:true});window.addEventListener("resize",()=>{size();updateTarget()},{passive:true});window.addEventListener("pointermove",e=>{px=clamp(e.clientX/innerWidth-.5,-.5,.5);py=clamp(e.clientY/innerHeight-.5,-.5,.5)},{passive:true});window.addEventListener("pointerout",e=>{if(!e.relatedTarget)px=py=0});motion.addEventListener("change",motionSetup);motionSetup();
ringStage.addEventListener("pointermove",e=>{if(motion.matches)return;const r=ringStage.getBoundingClientRect();ringStage.style.setProperty("--ring-x",((e.clientX-r.left)/r.width-.5)*25+"px");ringStage.style.setProperty("--ring-y",((e.clientY-r.top)/r.height-.5)*20+"px")});ringStage.addEventListener("pointerleave",()=>{ringStage.style.setProperty("--ring-x","0px");ringStage.style.setProperty("--ring-y","0px")});
const guest=(new URLSearchParams(location.search).get("to")||"").trim();if(guest){$("guest").textContent=guest.slice(0,100);$("name").value=guest.slice(0,90)}
const menu=$("menu-toggle"),nav=$("nav");function closeMenu(){nav.classList.remove("open");menu.setAttribute("aria-expanded","false");menu.setAttribute("aria-label","Buka menu")}menu.addEventListener("click",()=>{if(nav.classList.toggle("open")){menu.setAttribute("aria-expanded","true");menu.setAttribute("aria-label","Tutup menu")}else closeMenu()});nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",closeMenu));document.addEventListener("keydown",e=>{if(e.key==="Escape")closeMenu()});
const date=new Date("2027-08-22T08:00:00+07:00").getTime();function countdown(){let diff=Math.max(0,date-Date.now()),nums=[Math.floor(diff/86400000),Math.floor(diff%86400000/3600000),Math.floor(diff%3600000/60000),Math.floor(diff%60000/1000)];["days","hours","minutes","seconds"].forEach((k,i)=>document.querySelectorAll('[data-count="'+k+'"]').forEach(el=>el.textContent=String(nums[i]).padStart(2,"0")))}countdown();setInterval(countdown,1000);
$("calendar").addEventListener("click",()=>{let ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Nayla Arga//Demo//ID","BEGIN:VEVENT","UID:venue-wedding-nayla-arga-20270822@example.local","DTSTAMP:20261230T000000Z","DTSTART:20270822T010000Z","DTEND:20270822T070000Z","SUMMARY:Pernikahan Nayla & Arga (Contoh)","LOCATION:Bandung, Jawa Barat","DESCRIPTION:Akad 08.00 WIB dan resepsi 11.00 - 14.00 WIB. Jadwal contoh.","END:VEVENT","END:VCALENDAR"].join("\r\n");let u=URL.createObjectURL(new Blob([ics],{type:"text/calendar;charset=utf-8"})),a=document.createElement("a");a.href=u;a.download="Nayla-Arga.ics";a.click();setTimeout(()=>URL.revokeObjectURL(u),1200)});
let opener;const lb=$("lightbox");document.querySelectorAll(".gallery-card").forEach(btn=>{btn.addEventListener("click",()=>{opener=btn;$("lightbox-img").src=btn.dataset.photo;$("lightbox-img").alt=btn.dataset.alt;lb.showModal();$("close-photo").focus()});if(!motion.matches)btn.addEventListener("pointermove",e=>{if(e.pointerType!=="mouse")return;let r=btn.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;btn.style.transform="perspective(1000px) rotateX("+(-y*5)+"deg) rotateY("+(x*5)+"deg)"});btn.addEventListener("pointerleave",()=>btn.style.removeProperty("transform"))});$("close-photo").addEventListener("click",()=>lb.close());lb.addEventListener("click",e=>{if(e.target===lb)lb.close()});lb.addEventListener("close",()=>{opener?.focus();$("lightbox-img").removeAttribute("src")});
const form=$("rsvp-form"),attendance=$("attendance"),guests=$("guests");function guestCount(){guests.disabled=attendance.value==="Tidak hadir";if(guests.disabled)guests.value="1"}attendance.addEventListener("change",guestCount);try{let saved=JSON.parse(localStorage.getItem("nayla-arga-venue-rsvp")||"null");if(saved&&!guest){$("name").value=saved.name||"";attendance.value=saved.attendance||"";guests.value=saved.guests||"1";$("wish").value=saved.wish||"";guestCount();$("form-status").textContent="Konfirmasi sebelumnya tersimpan di perangkat ini."}}catch{}$("name").addEventListener("input",e=>e.target.setCustomValidity(""));form.addEventListener("submit",e=>{e.preventDefault();if(!form.reportValidity())return;let name=$("name").value.trim();if(!name){$("name").setCustomValidity("Nama tidak boleh kosong.");$("name").reportValidity();return}let data={name,attendance:attendance.value,guests:attendance.value==="Tidak hadir"?"0":guests.value,wish:$("wish").value.trim()};try{localStorage.setItem("nayla-arga-venue-rsvp",JSON.stringify(data));$("form-status").textContent="Terima kasih, "+name+". Konfirmasi tersimpan di perangkat ini."}catch{$("form-status").textContent="Konfirmasi belum dapat disimpan. Silakan coba kembali."}});
