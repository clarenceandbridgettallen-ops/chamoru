'use strict';
/*
 * CHamorU original word-context acoustic candidate v1 (OFFLINE AND REVIEW ONLY).
 * A continuous na-na-like sequence labeled "Nåna" for reviewer discussion;
 * invented spectral profiles are NOT certified CHamoru pronunciation.
 * No source speaker recordings, copied voice, model weights, paid dependencies,
 * network use or app audio publication. Fluent phonetics and Android hearing are
 * independent release gates, not implied by a non-silent output.
 */
const FS=16000, F0=145, STATUS='ORIGINAL_WORD_CONTEXT_SIGNAL_NOT_VALIDATED_CHAMORU_SPEECH';
const UNITS=Object.freeze([
  {glyph:'n',kind:'nasal',ms:115,f1:300,f2:1000,noise:0},
  {glyph:'å',kind:'vowel',ms:225,f1:660,f2:1210,noise:0},
  {glyph:'n',kind:'nasal',ms:110,f1:300,f2:1000,noise:0},
  {glyph:'a',kind:'vowel',ms:220,f1:780,f2:1480,noise:0}
]);
function smoothstep(t){const x=Math.min(1,Math.max(0,t));return x*x*(3-2*x)}
function renderWordCandidate(rate=FS){
  if(!Number.isInteger(rate)||rate<12000||rate>48000)throw new RangeError('Sample rate out of range');
  const lengths=UNITS.map(u=>Math.round(rate*u.ms/1000));
  const count=lengths.reduce((a,b)=>a+b,0);
  const ends=[];let acc=0;for(const n of lengths){acc+=n;ends.push(acc)}
  const out=new Float64Array(count);
  const TRANSITION=Math.round(rate*.035);
  let phase=0,idx=0,start=0;
  const maxH=Math.floor(Math.min(5200,rate*.45)/(F0+8));
  for(let i=0;i<count;i++){
    while(i>=ends[idx]&&idx<UNITS.length-1){start=ends[idx];idx++}
    const unit=UNITS[idx],next=UNITS[Math.min(idx+1,UNITS.length-1)];
    const remain=ends[idx]-i;
    const blend=idx===UNITS.length-1?0:smoothstep((TRANSITION-remain)/TRANSITION);
    const f1=unit.f1*(1-blend)+next.f1*blend;
    const f2=unit.f2*(1-blend)+next.f2*blend;
    const progress=i/Math.max(1,count-1);
    const f0=F0+7*Math.sin(Math.PI*progress)-4*progress;
    phase+=2*Math.PI*f0/rate;
    // A continuous voiced glottal excitation colored by changing, original
    // two-resonance filters. This is a research approximation only.
    let value=0;
    const nasalMix=(unit.kind==='nasal'?1-blend:0)+(next.kind==='nasal'?blend:0);
    for(let h=1;h<=maxH;h++){
      const hz=h*f0;
      const v1=Math.exp(-.5*((hz-f1)/165)**2);
      const v2=Math.exp(-.5*((hz-f2)/265)**2);
      const nasal=.6*Math.exp(-.5*((hz-270)/120)**2);
      const strength=(.03+v1+.7*v2+nasalMix*nasal)/Math.pow(h,.83);
      const tilt=1-nasalMix*.28*Math.min(1,hz/3000);
      value+=strength*tilt*Math.sin(h*phase);
    }
    // No hard cuts between letters; brief external fade only.
    const envelope=Math.min(1,i/Math.max(1,rate*.022),(count-1-i)/Math.max(1,rate*.035));
    out[i]=Math.max(0,envelope)*value;
  }
  let peak=0;for(const v of out)peak=Math.max(peak,Math.abs(v));
  if(peak<1e-9)throw Error('Silent candidate');
  const samples=new Int16Array(count);
  let power=0,mean=0;
  for(let i=0;i<count;i++){
    const x=Math.max(-.68,Math.min(.68,out[i]/peak*.68));
    samples[i]=Math.round(x*32767);
    mean+=samples[i];power+=samples[i]*samples[i];
  }
  mean/=count;
  let acPower=0;for(const x of samples)acPower+=(x-mean)**2;
  const acRms=Math.sqrt(acPower/count)/32768;
  const acRmsDbfs=20*Math.log10(Math.max(acRms,1/32768));
  if(!(acRmsDbfs>-38&&acRmsDbfs<-.5))throw Error('Invalid AC signal level');
  return {samples,rate,metrics:{
    status:STATUS,experimental_label:'Nåna (unreviewed four-part acoustic candidate)',
    glyph_sequence:UNITS.map(x=>x.glyph),unit_kinds:UNITS.map(x=>x.kind),
    sample_rate_hz:rate,duration_s:Math.round(count/rate*1000)/1000,
    ac_rms_dbfs:Math.round(acRmsDbfs*100)/100,
    peak_abs:Math.max(...Array.from(samples, x=>Math.abs(x)))/32768,
    original_signal:true,fluent_review:'NOT PERFORMED',
    intelligibility:'NOT TESTED',android_heard:'NOT TESTED',
    publish_approved:false,license:'Original self-authored signal; no external audio used'
  }};
}
function makeWave(samples,rate){
  if(!(samples instanceof Int16Array)||samples.length===0)throw new TypeError('Expected nonempty PCM16');
  const buffer=Buffer.alloc(44+samples.length*2);
  buffer.write('RIFF',0);buffer.writeUInt32LE(36+samples.length*2,4);
  buffer.write('WAVEfmt ',8);buffer.writeUInt32LE(16,16);
  buffer.writeUInt16LE(1,20);buffer.writeUInt16LE(1,22);
  buffer.writeUInt32LE(rate,24);buffer.writeUInt32LE(rate*2,28);
  buffer.writeUInt16LE(2,32);buffer.writeUInt16LE(16,34);
  buffer.write('data',36);buffer.writeUInt32LE(samples.length*2,40);
  for(let i=0;i<samples.length;i++)buffer.writeInt16LE(samples[i],44+i*2);
  return buffer;
}
function writeReviewSample(file){
  const fs=require('node:fs'),path=require('node:path');
  if(typeof file!=='string'||!file.endsWith('.wav')||path.basename(file).startsWith('.'))throw Error('A new .wav filename is required');
  const {samples,rate,metrics}=renderWordCandidate();
  const output=makeWave(samples,rate);
  // Exclusive creation prevents accidental overwrite of evidence or old files.
  fs.writeFileSync(file,output,{flag:'wx'});
  return metrics;
}
if(require.main===module){
  const args=process.argv.slice(2),k=args.indexOf('--output');
  if(!args.includes('--unreviewed-experiment')||k<0||!args[k+1]){
    console.error('Usage: node scripts/word_context_synth_lab.js --unreviewed-experiment --output NEW_FILE.wav');
    process.exitCode=2;
  }else{
    try{console.log(JSON.stringify(writeReviewSample(args[k+1]),null,2))}
    catch(e){console.error(e.message);process.exitCode=2}
  }
}
module.exports={renderWordCandidate,makeWave,writeReviewSample,UNITS,STATUS};
