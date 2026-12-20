/* 가상 예시: 교육을 의뢰하면 강사진이 시간표에 배치되는 모습 */
(()=>{
const D=document.getElementById('demo'),q=s=>D.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const A={정경:'jeong',이보람:'lee',이지현:'jih',정민경:'min',정은영:'eun',주민정:'joo',최현영:'choi',한규영:'han'};
const X=[
 {t:'중간관리자 하루',m:'팀장·파트장 30명 교육이에요. 오전엔 소통과 피드백, 오후엔 같이 몸으로 하는 활동을 넣고 싶어요.',s:'중간관리자 하루 과정',r:[['10:00','11:50','중간관리자 소통·피드백','정경 주민정'],['13:00','14:50','컬러 힐링 팀빌딩','정민경'],['15:00','16:00','우리 팀 실행 과제 정하기','정경']]},
 {t:'조직문화 · CS',m:'이번 워크숍 주제는 조직문화와 CS예요. 40명이고 오후에 4시간 할 수 있어요.',s:'반나절 워크숍',r:[['13:00','14:50','소통과 조직문화','정경'],['15:00','16:40','CS 교육','주민정'],['16:40','17:00','팀 약속 정하기','정경 주민정']]},
 {t:'힐링 워크숍',m:'직원들이 많이 지쳤어요. 하루 동안 쉬면서 힐링하는 워크숍을 하고 싶어요.',s:'하루 힐링 워크숍',r:[['10:00','11:50','마음챙김','정경'],['13:00','14:50','라탄 만들기','최현영'],['15:00','16:50','향으로 쉬는 시간','이보람']]},
 {t:'팀장 교육',m:'팀장 교육이에요. 리더십이랑 AI 보고서 작성, 스트레칭도 넣고 싶어요.',s:'팀장 하루 과정',r:[['10:00','11:50','리더십과 중간관리자','정경'],['13:00','13:50','오피스 필라테스','이지현'],['14:00','16:50','AI 보고서 작성','정경']]}];
const pic=n=>`<img src="${A[n]}.jpg" alt="${n} 강사">`;
q('.ros').innerHTML=Object.keys(A).map(n=>`<li data-n="${n}"><img src="${A[n]}.jpg" alt=""><span>${n}</span></li>`).join('');
q('.pick').innerHTML=X.map((x,i)=>`<button type="button" data-i="${i}">${x.t}</button>`).join('');
let run=0;const bub=(c,t)=>{const b=document.createElement('p');b.className=c;b.textContent=t;q('.log').append(b);return b};
async function play(i,auto){
 const me=++run,x=X[i],ok=()=>me===run,wait=ms=>still?0:new Promise(f=>setTimeout(f,ms));
 D.querySelectorAll('.pick button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
 D.querySelectorAll('.ros li').forEach(l=>l.className='');
 q('.log').textContent='';q('.ttl').textContent=x.s;const inp=q('.inp span');inp.textContent='';
 q('.tt').innerHTML=x.r.map(r=>`<li><time>${r[0]}<i>${r[1]}</i></time><div><b></b><span></span></div><p></p></li>`).join('');
 await wait(700);
 if(!still){q('.inp').classList.add('on');for(const c of x.m){if(!ok())return;inp.textContent+=c;await wait(c===' '?75:48)}await wait(450);if(!ok())return;q('.inp').classList.remove('on')}
 inp.textContent='';bub('me',x.m);await wait(650);if(!ok())return;
 const w=bub('us wait','주제에 맞는 강사를 찾고 있어요');await wait(1000);if(!ok())return;
 const need=new Set(x.r.flatMap(r=>r[3].split(' ')));D.querySelectorAll('.ros li').forEach(l=>l.className=need.has(l.dataset.n)?'on':'off');
 await wait(700);
 for(let k=0;k<x.r.length;k++){if(!ok())return;
  const [, ,topic,who]=x.r[k],li=q('.tt').children[k],ns=who.split(' ');
  li.querySelector('b').textContent=topic;li.querySelector('span').textContent=ns.join(' · ')+' 강사';li.querySelector('p').innerHTML=ns.map(pic).join('');li.className='in';
  if(!still){li.querySelectorAll('img').forEach((im,j)=>{const a=q(`.ros li[data-n="${ns[j]}"] img`).getBoundingClientRect(),b=im.getBoundingClientRect(),dx=a.left+a.width/2-b.left-b.width/2,dy=a.top+a.height/2-b.top-b.height/2,s=a.width/b.width;
   im.animate([{transform:`translate(${dx}px,${dy}px) scale(${s})`},{transform:`translate(${dx*.45}px,${dy*.5-34}px) scale(1.25)`,offset:.55},{transform:'none'}],{duration:950,easing:'cubic-bezier(.45,.05,.25,1)'})});
   li.querySelector('div').animate([{opacity:0},{opacity:0,offset:.6},{opacity:1}],{duration:1150})}
  await wait(1150)}
 if(!ok())return;w.className='us';w.textContent='이렇게 구성하면 어떨까요? 강사 일정과 예산을 확인한 뒤 확정해 드릴게요.';
 if(auto&&!still&&i<X.length-1){await wait(5000);if(ok())play(i+1,true)}
}
q('.pick').onclick=e=>{const b=e.target.closest('button');if(b)play(+b.dataset.i)};
/* 화면에 들어오면 한 번 시작하고, 세 가지를 보여 준 뒤 멈춤 */
q('.tt').innerHTML='<li></li><li></li><li></li>';
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();if(!run)play(0,true)}},{threshold:.35}).observe(D);
})();
