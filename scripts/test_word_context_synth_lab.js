'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {renderWordCandidate,makeWave,writeReviewSample,UNITS,STATUS}=require('./word_context_synth_lab');

test('original candidate has four explicit consonant/vowel time regions and no release approval',()=>{
 const x=renderWordCandidate();
 assert.deepEqual(UNITS.map(u=>u.glyph),['n','å','n','a']);
 assert.deepEqual(x.metrics.unit_kinds,['nasal','vowel','nasal','vowel']);
 assert.equal(x.metrics.publish_approved,false);
 assert.equal(x.metrics.fluent_review,'NOT PERFORMED');
 assert.equal(x.metrics.intelligibility,'NOT TESTED');
 assert.equal(x.metrics.android_heard,'NOT TESTED');
 assert.equal(x.metrics.status,STATUS);
});
test('continuous word-context PCM signal is audible-range energy, bounded and non-silent',()=>{
 const x=renderWordCandidate();
 assert.equal(x.rate,16000);
 assert.equal(x.samples.length,10720);
 assert.equal(x.metrics.duration_s,.67);
 assert.ok(x.metrics.ac_rms_dbfs>-30&&x.metrics.ac_rms_dbfs< -3);
 assert.ok(x.metrics.peak_abs>0.1&&x.metrics.peak_abs<=.681);
 assert.ok(x.samples.some(v=>Math.abs(v)>100));
 assert.ok(x.samples.every(v=>Number.isInteger(v)&&v>=-32768&&v<=32767));
});
test('same input yields exactly same output and higher sample rate preserves duration',()=>{
 const a=renderWordCandidate(),b=renderWordCandidate(),c=renderWordCandidate(22050);
 assert.deepEqual(a.samples,b.samples);
 assert.equal(c.metrics.duration_s,a.metrics.duration_s);
 assert.notEqual(c.samples.length,a.samples.length);
});
test('reject nonsense sampling rates rather than silently creating invalid PCM',()=>{
 for(const value of [0,8000,48001,16000.1,NaN,null,'16000'])
   assert.throws(()=>renderWordCandidate(value));
});
test('PCM16 WAV header and RIFF frame sizes are structurally valid',()=>{
 const {samples,rate}=renderWordCandidate();
 const wav=makeWave(samples,rate);
 assert.equal(wav.toString('ascii',0,4),'RIFF');
 assert.equal(wav.toString('ascii',8,16),'WAVEfmt ');
 assert.equal(wav.toString('ascii',36,40),'data');
 assert.equal(wav.readUInt32LE(4)+8,wav.length);
 assert.equal(wav.readUInt32LE(40)+44,wav.length);
 assert.equal(wav.readUInt16LE(22),1);
 assert.equal(wav.readUInt16LE(34),16);
 assert.equal(wav.readUInt32LE(24),16000);
 assert.equal(wav.readInt16LE(44),samples[0]);
});
test('review WAV can only be created once and cannot overwrite its own evidence',()=>{
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'chamoru-review-'));
 const file=path.join(folder,'review-only.wav');
 try{
   const m=writeReviewSample(file);
   assert.equal(m.publish_approved,false);
   assert.ok(fs.statSync(file).size>10000);
   assert.throws(()=>writeReviewSample(file),/EEXIST/);
   assert.throws(()=>writeReviewSample(path.join(folder,'bad.mp3')));
 }finally{
   if(fs.existsSync(file))fs.unlinkSync(file);
   fs.rmdirSync(folder);
 }
});
test('all signal code remains offline without licensed third-party media or network',()=>{
 const src=fs.readFileSync(path.join(__dirname,'word_context_synth_lab.js'),'utf8');
 assert.doesNotMatch(src,/\bfetch\s*\(|https?:\/\/|child_process|XMLHttpRequest|espeak|mediaDevices|speechSynthesis/);
 assert.match(src,/NOT_VALIDATED_CHAMORU_SPEECH/);
});
