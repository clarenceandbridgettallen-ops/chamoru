'use strict';
/* CHamorU Orthography Explorer v1: public, ungraded written-recognition practice.
 * Cited factual principles only, not an unreviewed pronunciation or language-fluency course.
 * No learner database, rewards, audio, media, or third-party text is modified.
 */
(function(global){
  const SOURCE='https://kumisionchamoru.guam.gov/utugrafihan-chamoru-guahan/';
  const UNITS=[
    {id:'digraphs',title:'CH and NG are letters',tag:'Written alphabet',
      concept:'In the Guåhan CHamoru orthography, CH and NG each count as one letter, even though each is written with two characters.',
      sample:'CH  ·  NG',prompt:'When you alphabetize CHamoru text, how many letters does NG represent?',
      choices:['One letter','Two letters','Three letters'],answer:0,
      feedback:'NG is treated as one letter in this spelling system.'},
    {id:'vowels',title:'Six vowel symbols',tag:'Look closely',
      concept:'The official spelling system uses six written vowel symbols: a, å, e, i, o, u. The ring over å matters in written CHamoru.',
      sample:'A  Å  E  I  O  U',prompt:'Which character is a distinct vowel symbol from a?',
      choices:['y','å','ng'],answer:1,
      feedback:'The written symbols a and å are distinct. This does not, by itself, teach how to pronounce them.'},
    {id:'glottal',title:'The glottal-stop mark',tag:'Marks matter',
      concept:'A glottal stop can be represented in CHamoru writing by an apostrophe-like mark. Recognizing this mark is a written-language skill.',
      sample:"’   '",prompt:'Which option shows an apostrophe-like glottal-stop marker?',
      choices:['-',"'","/"],answer:1,
      feedback:'An apostrophe-like mark is used for the glottal stop. Its sound still requires verified audio instruction.'},
    {id:'speaking',title:'Spelling is not speaking',tag:'Source awareness',
      concept:'Learning an official spelling pattern is different from hearing that pattern spoken. Fluent-speaker review is needed before synthetic voice examples count as pronunciation lessons.',
      sample:'READ  ≠  HEAR',prompt:'Does correctly identifying a written symbol prove you can pronounce it?',
      choices:['Yes, automatically','No, it requires separate practice'],answer:1,
      feedback:'Written recognition and spoken pronunciation are different skills.'}
  ];
  let index=0,phase='learn',selected=null,checked=false,answers=new Array(UNITS.length).fill(null);
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function open(){if(typeof global.stop==='function')global.stop();index=0;phase='learn';selected=null;checked=false;answers=new Array(UNITS.length).fill(null);render()}
  function choose(i){if(phase!=='quiz'||checked||!Number.isInteger(i)||i<0||i>=UNITS[index].choices.length)return;selected=i;render()}
  function check(){if(phase!=='quiz'||selected===null||checked)return;checked=true;answers[index]=selected;render()}
  function next(){
    if(phase==='learn'){phase='quiz';selected=null;checked=false;render();return}
    if(phase==='quiz'&&!checked)return;
    if(index<UNITS.length-1){index++;phase='learn';selected=null;checked=false;render()}
    else{phase='summary';render()}
  }
  function back(){
    if(phase==='summary'){phase='quiz';index=UNITS.length-1;checked=true;selected=answers[index]}
    else if(phase==='quiz'){phase='learn';selected=null;checked=false;answers[index]=null}
    else if(index>0){index--;phase='quiz';selected=answers[index];checked=selected!==null}
    else{if(typeof global.guidedPractice==='function')global.guidedPractice();return}
    render()
  }
  function render(){
    const mount=document.getElementById('app');
    if(!mount)return;
    global.screen='orthography-explorer';
    const u=UNITS[index],correctCount=UNITS.reduce((n,u,i)=>n+Number(answers[i]===u.answer),0);
    let body='';
    if(phase==='learn'){
      body='<p class="muted">'+escape(u.concept)+'</p><div class="ortho-symbols">'+escape(u.sample)+'</div>'+
      '<p class="small muted">Read and notice the written pattern. Tap NEXT when you are ready to check it without seeing the explanation.</p>';
    }else if(phase==='quiz'){
      body='<p class="small muted">Independent written check · no sound needed.</p><h3>'+escape(u.prompt)+'</h3>'+
      '<div class="ortho-choices">'+u.choices.map((v,i)=>'<button type="button" class="choicebtn '+(selected===i?'pick':'')+'" '+(checked?'disabled':'')+' onclick="CHOrthography.choose('+i+')">'+escape(v)+'</button>').join('')+'</div>'+
      (checked?'<p class="ortho-result" role="status">'+(selected===u.answer?'Correct. ':'Not quite. ')+escape(u.feedback)+'</p>':'');
    }else{
      body='<h3>'+correctCount+' / '+UNITS.length+' correct on this practice round</h3>'+
        '<p class="muted">This is exploratory written recognition, not a graded unit, certificate, or pronunciation evaluation. No XP or mastery record was changed.</p>'+
        '<button class="secondary" onclick="CHOrthography.open()">↺ Practice again</button>';
    }
    const footer=phase==='summary'
      ?'<button class="secondary" onclick="CHOrthography.back()">← Review</button><button class="primary" onclick="guidedPractice()">NEXT: Practice & Explore →</button>'
      :'<button class="secondary" onclick="CHOrthography.back()">← Back</button>'+
        (phase==='quiz'&&!checked?'<button class="primary" '+(selected===null?'disabled':'')+' onclick="CHOrthography.check()">Check my answer →</button>':
          '<button class="primary" onclick="CHOrthography.next()">NEXT: '+(phase==='learn'?'Independent check':index===UNITS.length-1?'Results':'Next topic')+' →</button>');
    mount.innerHTML=(typeof global.guideNav==='function'?global.guideNav('practice'):'')+
      '<section class="panel"><div class="sectionLabel">ORTHOGRAPHY EXPLORER · WRITTEN PRACTICE · NOT GRADED</div><h2>'+escape(phase==='summary'?'What you learned':u.title)+'</h2>'+
      '<p class="small muted">Topic '+(index+1)+' of '+UNITS.length+' · '+escape(u.tag)+'. This is based on the Kumisión’s Guåhan orthography reference, not a spoken-language lesson.</p>'+
      '<div class="guide-track"><div class="guide-track-fill" style="width:'+Math.round((phase==='summary'?1:(index+(phase==='quiz'?.8:.15))/UNITS.length)*100)+'%"></div></div>'+
      body+'<p class="small muted">Written language reference: <a href="'+SOURCE+'" target="_blank" rel="noopener noreferrer">Kumisión i Fino’ CHamoru, Utugrafihan CHamoru Guåhan</a>. Guam and CNMI conventions may differ; no pronunciations are certified here.</p></section>'+
      '<div class="stickybar">'+footer+'</div>';
  }
  global.CHOrthography={open,back,next,choose,check,render,getStatus:()=>({phase,index,answers:answers.slice()})};
  global.orthographyExplorer=open;
})(window);
