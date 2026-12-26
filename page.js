const el=id=>document.getElementById(id);
if(el('query')){
 const qa=[...document.querySelectorAll('.faq')];
 const target=el('searchGH').href;
 function filter(){
  const q=el('query').value.trim(),terms=q.toLowerCase().split(/\s+/).filter(Boolean);
  let count=0;
  qa.forEach(d=>{
   const full=(d.textContent+' '+d.dataset.tags).toLowerCase();
   d.hidden=!terms.every(t=>full.includes(t));
   if(!d.hidden)count++;
  });
  el('found').textContent=count+' of '+qa.length+' project notes. Your search stays on this page.';
  el('nomatch').hidden=count>0;
  el('searchGH').href=target+(q?'?discussions_q='+encodeURIComponent(q):'');
  el('searchGH').textContent=q?'Search GitHub Discussions ↗':'Browse discussions on GitHub ↗';
 }
 el('query').addEventListener('input',filter);
 filter();
 const prompts=['Tell readers which step you are trying to complete.','Name the assumption you question and the observation that would distinguish two explanations.','Describe a feature you use and a change that would improve it.','Specify the variable to change, the control and the expected measurement.','State the research question, the contribution you offer and the test for the result.'];
 const sections=['Q&A','Science','Ideas','Modules','Collaborations'];
 function choose(){
  const n=Number(el('topic').value);
  el('topicLink').href=document.querySelectorAll('.topics a')[n].href;
  el('topicLink').textContent='Open '+sections[n]+' ↗';
  el('tip').textContent=prompts[n];
 }
 el('topic').onchange=choose;choose();
 el('empty').onclick=()=>{el('question').value='';el('question').focus();el('draftinfo').textContent='Draft cleared on this page. Any copy on your clipboard is separate.'};
 el('question').oninput=()=>{el('draftinfo').textContent='Review before copying. Drafts stay on this page until you leave.'}
 window.addEventListener('pagehide',()=>{el('question').value=el('question').defaultValue;el('query').value='';filter()});
}
const actions={
 teaching:['Describe the course level and the exercise you plan to teach.','I am planning [course or workshop] for [audience]. I would like to use [exercise or model] to teach [topic]. Could you advise me on [specific question]?'],
 research:['State the research question, the model, and the proposed comparison.','I would like to study [research question] using [model or method]. I propose comparing [conditions] and measuring [outcome]. My group can contribute [expertise or resources]. Would you be interested in [specific collaboration]?'],
 issue:['Describe the problem using a public example. Omit confidential details.','I encountered a problem on [page or module] in [browser and operating system]. To reproduce it with a public example, [steps]. I expected [result] but observed [result].'],
 confirm:['The license permits you to use the official application in a browser for noncommercial study, teaching, and research. Confirmation is optional.','Please confirm whether the published terms cover using the official laboratory in a browser for [course or study]. I plan to [describe audience, access, and purpose].'],
 paper:['Identify the figure, its source, and the publication license. Third-party terms may require separate clearance.','I would like to include [figure or material] in [work, publisher, and proposed license]. The source components are [list]. Please clarify which rights you can grant and which require separate clearance.'],
 request:['For reuse of original code outside the license, request prior written permission. This includes independent hosting.','I request prior written permission to [modify, host, redistribute, integrate, or use commercially] the following original MULE-M material: [components]. Scope: [access, territory, duration, audience, charges, and distribution]. Please specify the conditions in writing.'],
 web:['The application license applies to the materials distributed with the software. Identify the website text or activity you wish to reuse.','Please clarify the terms for [web page, exercise, or other material] at [public URL]. I intend to [use, audience, distribution, and funding]. Please confirm whether permission is needed.']
};
function intent(){
 const a=actions[el('intent').value];
 el('decision').textContent=a[0];
 el('letter').value='Dear Alejandro Bermejo,\n\n'+a[1]+'\n\nVersion or date: [specify]\nOrganization, if applicable: [name]\n\nSincerely,\n[Name]';
 el('draft').open=true;
 const subject='MULE-M: '+el('intent').selectedOptions[0].textContent;
 const body=el('letter').value.replace(/\r?\n/g,'\r\n');
 el('openEmail').href='mailto:bermejo@mule-m.org?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
 draftStatus.textContent=mailHelp;
}
const composer=el('intent').closest('.composer');
const draftStatus=composer.querySelector('[role=status]');
const mailHelp=draftStatus.textContent;
el('intent').onchange=intent;intent();el('draft').open=false;
composer.hidden=false;
document.querySelectorAll('.copy').forEach(button=>button.onclick=async()=>{
 const field=el(button.dataset.target),status=button.closest('.tools').nextElementSibling;
 let ok=false;
 try{await navigator.clipboard.writeText(field.value);ok=true}catch{
  const area=field.closest('details');if(area)area.open=true;
  field.focus();field.select();
  try{ok=document.execCommand('copy')}catch{}
 }
 status.textContent=ok?(field.id==='question'?'Text copied. Review your copy before posting to GitHub.':'Copied. Edit your copy privately before using it.'):'Text selected. Copy using the keyboard or device menu.';
});
function openAnchor(){
 const t=el(location.hash.slice(1));if(!t)return;
 for(let p=t;p;p=p.parentElement){if(p.tagName==='DETAILS')p.open=true}
 if(location.hash)t.scrollIntoView();
}
window.addEventListener('hashchange',openAnchor);window.addEventListener('load',openAnchor);
