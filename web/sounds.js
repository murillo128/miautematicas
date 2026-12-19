/* Gentle, original sound effects synthesized locally. No files, network or microphone.
   Call unlock() from a user gesture. pause() silences immediately in the background. */
(function () {
  'use strict';
  var context = null, master = null, enabled = true, suspended = false, lastPlay = 0;
  var sources = [];
  var AudioCtor = window.AudioContext || window.webkitAudioContext;
  function ensure() {
    if (!AudioCtor || !enabled) return false;
    if (!context) {
      try {
        context = new AudioCtor();
        master = context.createGain();
        master.gain.value = 0.19;
        var limiter = context.createDynamicsCompressor();
        limiter.threshold.value = -13;
        limiter.knee.value = 12;
        limiter.ratio.value = 5;
        limiter.attack.value = 0.004;
        limiter.release.value = 0.15;
        master.connect(limiter); limiter.connect(context.destination);
      } catch (_) {context = null;return false;}
    }
    return true;
  }
  function unlock() {
    suspended = false;
    if (!ensure()) return Promise.resolve(false);
    try {return Promise.resolve(context.resume()).then(function () {return true;},function () {return false;});}
    catch (_) {return Promise.resolve(false);}
  }
  function track(source) {
    sources.push(source);
    source.onended = function () {var i=sources.indexOf(source);if(i>=0)sources.splice(i,1);try{source.disconnect();}catch(_){}};
  }
  function note(frequency, delay, duration, volume, type, endFrequency) {
    var t=context.currentTime+delay, osc=context.createOscillator(), envelope=context.createGain();
    osc.type=type||'sine';osc.frequency.setValueAtTime(frequency,t);
    if(endFrequency)osc.frequency.exponentialRampToValueAtTime(endFrequency,t+duration*.78);
    envelope.gain.setValueAtTime(0,t);envelope.gain.linearRampToValueAtTime(volume,t+.012);
    envelope.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(envelope);envelope.connect(master);track(osc);osc.start(t);osc.stop(t+duration+.03);
    osc.addEventListener('ended',function(){envelope.disconnect();});
  }
  function meow(delay, pitch) {
    // Two moving vocal formants turn a small harmonic source into a soft "miaou".
    var t=context.currentTime+delay, duration=.48, voice=context.createOscillator(), env=context.createGain();
    voice.type='sawtooth';
    voice.frequency.setValueAtTime(460*pitch,t);
    voice.frequency.exponentialRampToValueAtTime(720*pitch,t+.085);
    voice.frequency.exponentialRampToValueAtTime(520*pitch,t+.24);
    voice.frequency.exponentialRampToValueAtTime(330*pitch,t+duration);
    var f1=context.createBiquadFilter(),f2=context.createBiquadFilter(),quiet=context.createGain();
    f1.type='bandpass';f1.Q.value=3.7;f1.frequency.setValueAtTime(1700,t);f1.frequency.exponentialRampToValueAtTime(820,t+duration);
    f2.type='lowpass';f2.Q.value=.8;f2.frequency.value=2300;
    quiet.gain.value=.5;
    env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(.58,t+.06);
    env.gain.setValueAtTime(.48,t+.18);env.gain.exponentialRampToValueAtTime(.0001,t+duration);
    voice.connect(f1);f1.connect(f2);f2.connect(env);env.connect(quiet);quiet.connect(master);
    track(voice);voice.start(t);voice.stop(t+duration+.03);
    voice.addEventListener('ended',function(){f1.disconnect();f2.disconnect();env.disconnect();quiet.disconnect();});
    note(460*pitch,delay,.42,.09,'sine',330*pitch);
  }
  function play(name) {
    if(!enabled||suspended||!ensure())return;
    if(context.state==='suspended'){try{context.resume().catch(function(){});}catch(_){} }
    // Avoid accidental double taps becoming a loud cluster of overlapping effects.
    var now=Date.now();if(now-lastPlay<65)return;lastPlay=now;
    if(name==='meow') {meow(0,1);}
    else if(name==='correct') {note(660,0,.2,.4);note(880,.1,.25,.4);note(1100,.21,.33,.31);meow(.29,1.05);}
    else if(name==='tryAgain') {note(470,0,.16,.28,'sine',420);note(560,.13,.2,.23);}
    else if(name==='finish') {[[523,0],[659,.12],[784,.24],[1047,.4],[784,.64],[1047,.8]].forEach(function(n){note(n[0],n[1],.32,.32);});meow(1.03,1.1);}
    else if(name==='reveal') {note(587,0,.14,.29);note(784,.09,.22,.33);}
    else if(name==='unlock') {note(523,0,.25,.32);note(659,.14,.25,.32);note(784,.28,.25,.32);note(1047,.43,.45,.34);meow(.7,.95);}
    else {note(820,0,.09,.24,'sine',610);}
  }
  function stopAll() {
    sources.slice().forEach(function(s){try{s.stop();}catch(_){}});sources=[];
  }
  function pause() {
    suspended=true;stopAll();
    if(context&&context.state==='running'){try{context.suspend().catch(function(){});}catch(_){}}
  }
  function resume() {suspended=false;return unlock();}
  function setEnabled(value) {
    enabled=!!value;
    if(!enabled)stopAll();
    return enabled;
  }
  document.addEventListener('visibilitychange',function(){if(document.hidden)pause();else suspended=false;});
  window.addEventListener('app-paused',pause);
  window.addEventListener('app-resumed',function(){suspended=false;});
  window.CatSounds=Object.freeze({unlock:unlock,play:play,setEnabled:setEnabled,pause:pause,resume:resume,isEnabled:function(){return enabled;}});
}());
