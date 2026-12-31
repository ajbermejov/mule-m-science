const el=id=>document.getElementById(id);
if(el('query')&&el('searchGH')){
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
  el('found').textContent=count+' of '+qa.length+' project notes on this page.';
  el('nomatch').hidden=count>0;
  el('searchGH').href=target+(q?'?discussions_q='+encodeURIComponent(q):'');
  el('searchGH').textContent=q?'Search GitHub Discussions ↗':'Browse discussions on GitHub ↗';
 }
 el('query').addEventListener('input',filter);
 filter();
 const prompts=['Identify the step and the result you expected.','State the assumption under discussion. If there are competing explanations, describe an observation that could distinguish them.','Describe the current behavior and the proposed change.','Specify the variable, the control condition, and the expected measurement.','State the research objective, your contribution, and the proposed test.'];
 const sections=['Q&A','Science','Ideas','Modules','Collaborations'];
 function choose(){
  const n=Number(el('topic').value);
  el('topicLink').href=document.querySelectorAll('.topics a')[n].href;
  el('topicLink').textContent='Open '+sections[n]+' ↗';
  el('tip').textContent=prompts[n];
 }
 el('topic').onchange=choose;choose();
 el('empty').onclick=()=>{el('question').value='';el('question').focus();el('draftinfo').textContent='Draft cleared. Clipboard contents are unchanged.'};
 el('question').oninput=()=>{el('draftinfo').textContent='Review the draft before copying it. Leaving the page clears the draft.'}
 window.addEventListener('pagehide',()=>{el('question').value=el('question').defaultValue;el('query').value='';filter()});
}
const actions={
 teaching:['Describe the course level and the exercise you plan to teach.','I plan to use [exercise or model] to teach [topic] in [course or workshop] for [audience]. I would appreciate guidance on [specific topic].'],
 research:['State the research question, the model, and the proposed comparison.','I propose a study of [research topic] using [model or method] to compare [conditions] and measure [outcome]. My group can contribute [expertise or resources]. I would welcome a discussion of [specific collaboration].'],
 issue:['Describe the problem using a public example. Omit confidential details.','I encountered a problem on [page or module] in [browser and operating system]. To reproduce it with a public example, [steps]. I expected [result] but observed [result].'],
 confirm:['The license permits browser use of the official application for noncommercial study, teaching, and research. Confirmation is optional.','Please confirm whether the published terms cover using the official laboratory in a browser for [course or study]. I plan to [describe audience, access, and purpose].'],
 paper:['Identify the figure, its source, and the publication license. Third-party terms may require separate clearance.','I would like to include [figure or material] in [work, publisher, and proposed license]. The source components are [list]. Please clarify which rights you can grant and which require separate clearance.'],
 request:['For reuse of original code outside the license, request prior written permission. This includes independent hosting.','I request prior written permission to [modify, host, redistribute, integrate, or use commercially] the original MULE-M material [components]. The proposed use covers [access, territory, duration, audience, charges, and distribution]. Please specify the conditions in writing.'],
 web:['The application license applies to the materials distributed with the software. Identify the website text or activity you wish to reuse.','Please clarify the terms for [web page, exercise, or other material] at [public URL]. I intend to [use, audience, distribution, and funding]. Please confirm whether permission is needed.']
};
function publicReference(){
 const canonical=document.querySelector('link[rel="canonical"]')?.href||'https://mule-m.org/';
 const cite=el('intent').value;
 let reference='Web page: '+canonical+'\nMULE-M scientific website 1.14.1. MULE-M release 1.18.1 included the ST–T and Gₓ experiments. Earlier exercises retain their own laboratory references. Objective 08 includes the synthetic timing exercise from laboratory 1.9.0 at 1,000 Hz. The synthetic ST model comes from laboratory 1.9.0. The reference ECG figures use laboratory 1.8.0. The cell and electrode placement calculations use laboratory 1.8.2.';
 const chooser=el('requestScope');
 chooser.hidden=cite!=='paper'||!el('model10');
 if(!chooser.hidden){
  const module=el('requestedMaterial').value;
  if(module==='10')return reference+'\nModule 10. KCL 01 cardiac mesh and simulated ECG, 3 mm mesh. Source model by Qian and Bishop, CC BY 4.0, adapted by MULE-M.\nhttps://mule-m.org/#model10';
  if(module==='08')return reference+'\nModule 08. KCL 01 heart, torso and simulated ECG. Whole Torso Computational Models by Qian and Bishop, CC BY 4.0, adapted by MULE-M. https://doi.org/10.5281/zenodo.7253863\nhttps://mule-m.org/#thorax';
  return reference+'\nSource: [identify the figure or dataset and its license]';
 }
 if(cite==='paper' && typeof currentFigure!=='undefined' && currentFigure?.title && currentFigure?.origin){
  reference+='\nFigure: '+currentFigure.title+'\nSource: '+currentFigure.origin;
 }
 return reference;
}
function intent(){
 const a=actions[el('intent').value];
 el('decision').textContent=a[0];
 el('letter').value='Dear Alejandro Bermejo,\n\n'+a[1]+'\n\n'+publicReference()+'\nOrganization, if applicable: [name]\n\nSincerely,\n[Name]';
 el('draft').open=true;
 const subject='MULE-M: '+el('intent').selectedOptions[0].textContent;
 const body=el('letter').value.replace(/\r?\n/g,'\r\n');
 el('openEmail').href='mailto:bermejo@mule-m.org?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
 draftStatus.textContent=mailHelp;
}
const composer=el('intent').closest('.composer');
const draftStatus=composer.querySelector('[role=status]');
const mailHelp=draftStatus.textContent;
el('requestedMaterial').onchange=intent;
el('intent').onchange=intent;intent();el('draft').open=false;
composer.hidden=false;

const inquiryPanel=el('inquiry'), prepare=el('prepareInquiry'), rights=el('requestRights');
let opener=prepare;
function setInquiry(show){
 inquiryPanel.hidden=!show;
 for(const control of [prepare,rights])control.setAttribute('aria-expanded',String(show));
}
function closeInquiry(){setInquiry(false);opener.focus()}
function showInquiry(control,type){
 if(!inquiryPanel.hidden&&control===opener){closeInquiry();return}
 opener=control;
 el('intent').value=type;intent();el('draft').open=control===rights;
 setInquiry(true);el('intent').focus({preventScroll:true});inquiryPanel.scrollIntoView({block:'nearest'});
}
prepare.hidden=rights.hidden=false;
prepare.onclick=()=>showInquiry(prepare,'confirm');
rights.onclick=()=>showInquiry(rights,'request');
el('closeInquiry').onclick=closeInquiry;
inquiryPanel.addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target!==el('intent')){e.preventDefault();closeInquiry()}});
function showInquiryLink(){
 const id=location.hash.slice(1).split('?')[0];
 if(!id)return;
 const target=el(id);
 if(target && inquiryPanel.contains(target)){
  setInquiry(true);
  if(el('draft').contains(target))el('draft').open=true;
  target.scrollIntoView({block:'nearest'});
 }
}
window.addEventListener('hashchange',showInquiryLink);
window.addEventListener('load',showInquiryLink);

document.querySelectorAll('.copy[data-target="letter"],.copy[data-target="question"]').forEach(button=>button.onclick=async()=>{
 const field=el(button.dataset.target),status=button.closest('.tools').nextElementSibling;
 let ok=false;
 try{await navigator.clipboard.writeText(field.value);ok=true}catch{
  const area=field.closest('details');if(area)area.open=true;
  field.focus();field.select();
  try{ok=document.execCommand('copy')}catch{}
 }
 status.textContent=ok?(field.id==='question'?'Copied. Review the text before posting it on GitHub.':'Draft copied. Edit it in your email app before sending.'):'Text selected. Copy using the keyboard or device menu.';
});
let suggestedDraft;
function openAnchor(){
 const hash=location.hash.slice(1);
 const t=el(hash.startsWith('post?')?'post':hash);if(!t)return;
 if(t.id==='post'){
  const field=el('question');
  const protocol=/^post\?protocol=([123])$/.exec(hash)?.[1];
  const title=protocol&&t.getAttribute('data-protocol-'+protocol);
  if(field&&(field.value===field.defaultValue||field.value===suggestedDraft||(!field.value&&title))){
   suggestedDraft=title?'Protocol '+protocol+'. '+title+'\n\n'+field.defaultValue:field.defaultValue;
   field.value=suggestedDraft;
  }
 }
 for(let p=t;p;p=p.parentElement){if(p.tagName==='DETAILS')p.open=true}
 if(location.hash)t.scrollIntoView();
}
window.addEventListener('hashchange',openAnchor);window.addEventListener('load',openAnchor);
window.addEventListener('pageshow',e=>{if(e.persisted&&location.hash.startsWith('#post?'))openAnchor()});
