import { AmbientCoverType, ChairAcoustic, SynthParams } from '../game/types';

interface ActiveVoice {
  oscMain: OscillatorNode;
  oscSub: OscillatorNode;
  lfo: OscillatorNode;
  lfoFreqGain: GainNode;
  lfoAmpGain: GainNode;
  lfoFilterGain: GainNode;
  flapVca: GainNode;
  formantFilter: BiquadFilterNode;
  honkFilter: BiquadFilterNode;
  noiseSrc: AudioBufferSourceNode;
  hissFilter: BiquadFilterNode;
  hissGain: GainNode;
  wetBp1: BiquadFilterNode;
  wetBp2: BiquadFilterNode;
  wetLfo: OscillatorNode;
  wetLfoGain1: GainNode;
  wetLfoGain2: GainNode;
  wetGain: GainNode;
  voiceOut: GainNode;
  bubbleTimer: number | null;
  startedAt: number;
  stopped: boolean;
}

class SphincterSynthEngine {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private masterGain: GainNode | null = null;
  private acousticInput: GainNode | null = null;
  private acousticDryGain: GainNode | null = null;
  private acousticWetGain: GainNode | null = null;
  private acousticFilter: BiquadFilterNode | null = null;
  private acousticBodyBoost: BiquadFilterNode | null = null;
  private convolver: ConvolverNode | null = null;
  private meshDelayGain: GainNode | null = null;

  private noiseBuffer: AudioBuffer | null = null;
  private leatherIR: AudioBuffer | null = null;
  private glassIR: AudioBuffer | null = null;

  private activeVoice: ActiveVoice | null = null;
  private currentParams: SynthParams = {
    pitch: 50,
    flutter: 45,
    wetness: 55,
    acoustic: 'mesh',
    contour: 'drop',
  };
  private muted = false;
  private timeDomainData = new Uint8Array(512);

  public unlock(): void {
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.85, this.ctx.currentTime, 0.02);
    }
  }

  private ensureContext(): AudioContext {
    if (this.ctx) {
      return this.ctx;
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    this.ctx = ctx;

    // Generate shared noise buffer (2.5s)
    const bufferLen = Math.floor(ctx.sampleRate * 2.5);
    const noiseBuffer = ctx.createBuffer(1, bufferLen, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferLen; i++) {
      const white = Math.random() * 2 - 1;
      // Blend white and pink noise for organic wet/air texture
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (white * 0.55 + (b0 + b1 + b2) * 1.2)));
    }
    this.noiseBuffer = noiseBuffer;

    // Generate synthetic impulse responses for Executive Leather and Glass Boardroom
    this.leatherIR = this.createImpulseResponse(ctx, 0.36, 4.5, false);
    this.glassIR = this.createImpulseResponse(ctx, 1.45, 2.2, true);

    // Master chain: acoustic processor -> warm soft clipper -> compressor -> analyser -> masterGain -> destination
    const acousticInput = ctx.createGain();
    const acousticFilter = ctx.createBiquadFilter();
    acousticFilter.type = 'lowpass';
    acousticFilter.frequency.value = 16000;

    const acousticBodyBoost = ctx.createBiquadFilter();
    acousticBodyBoost.type = 'peaking';
    acousticBodyBoost.frequency.value = 180;
    acousticBodyBoost.Q.value = 1.2;
    acousticBodyBoost.gain.value = 0;

    const acousticDryGain = ctx.createGain();
    acousticDryGain.gain.value = 0.95;

    const acousticWetGain = ctx.createGain();
    acousticWetGain.gain.value = 0.0;

    const convolver = ctx.createConvolver();
    convolver.buffer = this.leatherIR;

    const meshDelay = ctx.createDelay(0.05);
    meshDelay.delayTime.value = 0.013;
    const meshDelayGain = ctx.createGain();
    meshDelayGain.gain.value = 0.16;

    const softClipper = ctx.createWaveShaper();
    softClipper.curve = this.makeDistortionCurve(14);
    softClipper.oversample = '2x';

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -12;
    compressor.knee.value = 14;
    compressor.ratio.value = 6;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.12;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.72;
    this.timeDomainData = new Uint8Array(analyser.fftSize);

    const masterGain = ctx.createGain();
    masterGain.gain.value = this.muted ? 0 : 0.85;

    // Wire acoustic stage
    acousticInput.connect(acousticFilter);
    acousticFilter.connect(acousticBodyBoost);

    // Dry path
    acousticBodyBoost.connect(acousticDryGain);
    acousticDryGain.connect(softClipper);

    // Subtle mesh comb path
    acousticBodyBoost.connect(meshDelay);
    meshDelay.connect(meshDelayGain);
    meshDelayGain.connect(softClipper);

    // Convolver reverb path
    acousticBodyBoost.connect(convolver);
    convolver.connect(acousticWetGain);
    acousticWetGain.connect(softClipper);

    softClipper.connect(compressor);
    compressor.connect(analyser);
    analyser.connect(masterGain);
    masterGain.connect(ctx.destination);

    this.acousticInput = acousticInput;
    this.acousticFilter = acousticFilter;
    this.acousticBodyBoost = acousticBodyBoost;
    this.acousticDryGain = acousticDryGain;
    this.acousticWetGain = acousticWetGain;
    this.convolver = convolver;
    this.meshDelayGain = meshDelayGain;
    this.analyser = analyser;
    this.masterGain = masterGain;

    this.applyAcoustic(this.currentParams.acoustic);

    return ctx;
  }

  private createImpulseResponse(
    ctx: AudioContext,
    durationSec: number,
    decayRate: number,
    brightGlass: boolean
  ): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * durationSec);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const channelData = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, decayRate);
        let sample = (Math.random() * 2 - 1) * env;
        if (brightGlass) {
          // Emphasize hard reflective early slaps for glass conference room
          const slap1 = Math.floor(ctx.sampleRate * (0.022 + ch * 0.003));
          const slap2 = Math.floor(ctx.sampleRate * (0.051 + ch * 0.005));
          const slap3 = Math.floor(ctx.sampleRate * (0.089 + ch * 0.004));
          if (i === slap1) sample += 0.85;
          if (i === slap2) sample += 0.65;
          if (i === slap3) sample += 0.45;
        } else {
          // Warm damped leather decay (simple 1-pole smoothing)
          if (i > 0) {
            sample = sample * 0.45 + channelData[i - 1] * 0.55;
          }
        }
        channelData[i] = sample;
      }
    }
    return impulse;
  }

  private makeDistortionCurve(amount: number): Float32Array<ArrayBuffer> {
    const samples = 1024;
    const buffer = new ArrayBuffer(samples * 4);
    const curve = new Float32Array(buffer);
    const deg = Math.PI / 180;
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  public applyAcoustic(acoustic: ChairAcoustic): void {
    this.currentParams.acoustic = acoustic;
    if (
      !this.ctx ||
      !this.acousticFilter ||
      !this.acousticBodyBoost ||
      !this.acousticDryGain ||
      !this.acousticWetGain ||
      !this.convolver ||
      !this.meshDelayGain
    ) {
      return;
    }

    const now = this.ctx.currentTime;
    switch (acoustic) {
      case 'mesh':
        this.acousticFilter.frequency.setTargetAtTime(14000, now, 0.03);
        this.acousticBodyBoost.frequency.setTargetAtTime(260, now, 0.03);
        this.acousticBodyBoost.gain.setTargetAtTime(1.5, now, 0.03);
        this.acousticDryGain.gain.setTargetAtTime(0.98, now, 0.03);
        this.acousticWetGain.gain.setTargetAtTime(0.06, now, 0.03);
        this.meshDelayGain.gain.setTargetAtTime(0.18, now, 0.03);
        if (this.leatherIR) this.convolver.buffer = this.leatherIR;
        break;
      case 'leather':
        this.acousticFilter.frequency.setTargetAtTime(5200, now, 0.03);
        this.acousticBodyBoost.frequency.setTargetAtTime(175, now, 0.03);
        this.acousticBodyBoost.gain.setTargetAtTime(7.5, now, 0.03);
        this.acousticDryGain.gain.setTargetAtTime(0.92, now, 0.03);
        this.acousticWetGain.gain.setTargetAtTime(0.38, now, 0.03);
        this.meshDelayGain.gain.setTargetAtTime(0.04, now, 0.03);
        if (this.leatherIR) this.convolver.buffer = this.leatherIR;
        break;
      case 'glass':
        this.acousticFilter.frequency.setTargetAtTime(16000, now, 0.03);
        this.acousticBodyBoost.frequency.setTargetAtTime(340, now, 0.03);
        this.acousticBodyBoost.gain.setTargetAtTime(4.0, now, 0.03);
        this.acousticDryGain.gain.setTargetAtTime(0.88, now, 0.03);
        this.acousticWetGain.gain.setTargetAtTime(0.76, now, 0.03);
        this.meshDelayGain.gain.setTargetAtTime(0.08, now, 0.03);
        if (this.glassIR) this.convolver.buffer = this.glassIR;
        break;
      case 'cushion':
        this.acousticFilter.frequency.setTargetAtTime(520, now, 0.03);
        this.acousticBodyBoost.frequency.setTargetAtTime(95, now, 0.03);
        this.acousticBodyBoost.gain.setTargetAtTime(6.0, now, 0.03);
        this.acousticDryGain.gain.setTargetAtTime(0.9, now, 0.03);
        this.acousticWetGain.gain.setTargetAtTime(0.04, now, 0.03);
        this.meshDelayGain.gain.setTargetAtTime(0.0, now, 0.03);
        break;
    }
  }

  private mapBaseFrequency(pitch: number): number {
    // 0 -> 46 Hz (sub-bass rumble), 50 -> 108 Hz (baritone horn), 100 -> 265 Hz (high squeaker)
    return 46 * Math.pow(5.75, pitch / 100);
  }

  public startSqueeze(params: SynthParams): void {
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    // Stop any previous dangling voice cleanly
    if (this.activeVoice) {
      this.stopSqueeze();
    }

    this.currentParams = { ...params };
    this.applyAcoustic(params.acoustic);

    const now = ctx.currentTime;
    const baseFreq = this.mapBaseFrequency(params.pitch);
    const flutterNorm = params.flutter / 100;
    const wetNorm = params.wetness / 100;

    // 1. Primary brassy sawtooth + chesty triangle sub
    const oscMain = ctx.createOscillator();
    oscMain.type = 'sawtooth';

    const oscSub = ctx.createOscillator();
    oscSub.type = 'triangle';

    // Pitch envelope contour
    if (params.contour === 'question') {
      // Confused upward inflection ("prrrrt?!")
      oscMain.frequency.setValueAtTime(baseFreq * 0.86, now);
      oscMain.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, now + 0.14);
      oscMain.frequency.exponentialRampToValueAtTime(baseFreq * 1.54, now + 0.68);
      oscSub.frequency.setValueAtTime(baseFreq * 0.43, now);
      oscSub.frequency.exponentialRampToValueAtTime(baseFreq * 0.77, now + 0.68);
    } else if (params.contour === 'rumble') {
      // Catastrophic drooping sub rumble
      oscMain.frequency.setValueAtTime(baseFreq * 1.35, now);
      oscMain.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.09);
      oscMain.frequency.exponentialRampToValueAtTime(Math.max(30, baseFreq * 0.72), now + 2.2);
      oscSub.frequency.setValueAtTime(baseFreq * 0.65, now);
      oscSub.frequency.exponentialRampToValueAtTime(Math.max(24, baseFreq * 0.36), now + 2.2);
    } else {
      // Classic downward pitch-envelope pop & sag
      oscMain.frequency.setValueAtTime(baseFreq * 1.28, now);
      oscMain.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.065);
      oscMain.frequency.exponentialRampToValueAtTime(Math.max(34, baseFreq * 0.82), now + 1.8);
      oscSub.frequency.setValueAtTime(baseFreq * 0.62, now);
      oscSub.frequency.exponentialRampToValueAtTime(Math.max(25, baseFreq * 0.41), now + 1.8);
    }

    const oscSubGain = ctx.createGain();
    oscSubGain.gain.value = 0.35 + (1 - params.pitch / 100) * 0.35;

    // 2. Flutter LFO modulating pitch, amplitude, and filter cutoff
    const lfo = ctx.createOscillator();
    lfo.type = flutterNorm > 0.65 ? 'square' : 'sine';
    const lfoRate = 7 + flutterNorm * 56;
    lfo.frequency.setValueAtTime(lfoRate, now);

    const lfoFreqGain = ctx.createGain();
    lfoFreqGain.gain.setValueAtTime(baseFreq * (0.04 + flutterNorm * 0.32), now);

    const flapVca = ctx.createGain();
    flapVca.gain.setValueAtTime(0.68, now);

    const lfoAmpGain = ctx.createGain();
    lfoAmpGain.gain.setValueAtTime(0.08 + flutterNorm * 0.44, now);

    // 3. Resonant formant & nasal honk filters
    const formantFilter = ctx.createBiquadFilter();
    formantFilter.type = 'lowpass';
    const baseCutoff = 260 + (params.pitch / 100) * 1450 + wetNorm * 420;
    formantFilter.frequency.setValueAtTime(baseCutoff, now);
    formantFilter.Q.setValueAtTime(3.2 + (1 - flutterNorm * 0.25) * 4.2, now);

    const lfoFilterGain = ctx.createGain();
    lfoFilterGain.gain.setValueAtTime(110 + flutterNorm * 460, now);

    const honkFilter = ctx.createBiquadFilter();
    honkFilter.type = 'peaking';
    honkFilter.frequency.setValueAtTime(360 + (params.pitch / 100) * 520, now);
    honkFilter.Q.setValueAtTime(2.6, now);
    honkFilter.gain.setValueAtTime(7.5, now);

    // 4. Noise source for smooth leaky hiss + wet squelches
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = this.noiseBuffer;
    noiseSrc.loop = true;

    // Dry air hiss (prominent when flutter is low)
    const hissFilter = ctx.createBiquadFilter();
    hissFilter.type = 'bandpass';
    hissFilter.frequency.setValueAtTime(1600 + (params.pitch / 100) * 1900, now);
    hissFilter.Q.setValueAtTime(1.5, now);

    const hissGain = ctx.createGain();
    const hissLevel = Math.max(0.03, (1 - flutterNorm) * 0.36 * (1 - wetNorm * 0.4));
    hissGain.gain.setValueAtTime(hissLevel, now);

    // Wet squelch dual modulated resonant bandpass filters
    const wetBp1 = ctx.createBiquadFilter();
    wetBp1.type = 'bandpass';
    wetBp1.frequency.setValueAtTime(480 + wetNorm * 320, now);
    wetBp1.Q.setValueAtTime(5.2, now);

    const wetBp2 = ctx.createBiquadFilter();
    wetBp2.type = 'bandpass';
    wetBp2.frequency.setValueAtTime(1120 + wetNorm * 480, now);
    wetBp2.Q.setValueAtTime(7.4, now);

    const wetLfo = ctx.createOscillator();
    wetLfo.type = 'sawtooth';
    wetLfo.frequency.setValueAtTime(11 + wetNorm * 24 + flutterNorm * 10, now);

    const wetLfoGain1 = ctx.createGain();
    wetLfoGain1.gain.setValueAtTime(220 + wetNorm * 420, now);
    const wetLfoGain2 = ctx.createGain();
    wetLfoGain2.gain.setValueAtTime(340 + wetNorm * 680, now);

    const wetGain = ctx.createGain();
    wetGain.gain.setValueAtTime(Math.pow(wetNorm, 1.35) * 1.45, now);

    // Master voice output envelope
    const voiceOut = ctx.createGain();
    voiceOut.gain.setValueAtTime(0.001, now);
    voiceOut.gain.linearRampToValueAtTime(0.92, now + 0.032);

    // Wire oscillators
    oscMain.connect(formantFilter);
    oscSub.connect(oscSubGain);
    oscSubGain.connect(formantFilter);
    formantFilter.connect(honkFilter);
    honkFilter.connect(flapVca);
    flapVca.connect(voiceOut);

    // Wire LFOs
    lfo.connect(lfoFreqGain);
    lfoFreqGain.connect(oscMain.frequency);
    lfo.connect(lfoAmpGain);
    lfoAmpGain.connect(flapVca.gain);
    lfo.connect(lfoFilterGain);
    lfoFilterGain.connect(formantFilter.frequency);

    // Wire noise paths
    noiseSrc.connect(hissFilter);
    hissFilter.connect(hissGain);
    hissGain.connect(voiceOut);

    noiseSrc.connect(wetBp1);
    noiseSrc.connect(wetBp2);
    wetBp1.connect(wetGain);
    wetBp2.connect(wetGain);
    wetGain.connect(voiceOut);

    wetLfo.connect(wetLfoGain1);
    wetLfoGain1.connect(wetBp1.frequency);
    wetLfo.connect(wetLfoGain2);
    wetLfoGain2.connect(wetBp2.frequency);

    if (this.acousticInput) {
      voiceOut.connect(this.acousticInput);
    }

    oscMain.start(now);
    oscSub.start(now);
    lfo.start(now);
    noiseSrc.start(now);
    wetLfo.start(now);

    // Schedule juicy randomized wet bubble/squelch bursts when wetness > 30
    const bubbleTimer = window.setInterval(() => {
      if (!this.activeVoice || this.activeVoice.stopped) return;
      const w = this.currentParams.wetness / 100;
      if (w < 0.28) return;
      if (Math.random() < 0.28 + w * 0.65) {
        this.triggerWetBubble(w);
      }
    }, 68);

    this.activeVoice = {
      oscMain,
      oscSub,
      lfo,
      lfoFreqGain,
      lfoAmpGain,
      lfoFilterGain,
      flapVca,
      formantFilter,
      honkFilter,
      noiseSrc,
      hissFilter,
      hissGain,
      wetBp1,
      wetBp2,
      wetLfo,
      wetLfoGain1,
      wetLfoGain2,
      wetGain,
      voiceOut,
      bubbleTimer,
      startedAt: performance.now(),
      stopped: false,
    };
  }

  private triggerWetBubble(wetNorm: number): void {
    if (!this.ctx || !this.acousticInput || !this.noiseBuffer) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Resonant liquid "bloop/squelch" micro-burst
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const startFreq = 140 + Math.random() * 280;
    const endFreq = startFreq * (1.7 + Math.random() * 1.4);
    const dur = 0.035 + Math.random() * 0.055;

    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);

    const g = ctx.createGain();
    const vol = (0.14 + Math.random() * 0.26) * wetNorm;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(g);
    g.connect(this.acousticInput);
    osc.start(now);
    osc.stop(now + dur + 0.01);

    // Extra sloppy splat noise impulse at high danger wetness
    if (wetNorm > 0.62 && Math.random() < 0.55) {
      const n = ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(650 + Math.random() * 900, now);
      bp.frequency.exponentialRampToValueAtTime(220 + Math.random() * 250, now + 0.07);
      bp.Q.value = 6;

      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(0.32 * wetNorm, now + 0.01);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

      n.connect(bp);
      bp.connect(ng);
      ng.connect(this.acousticInput);
      n.start(now, Math.random() * 1.5, 0.09);
    }
  }

  public updateParams(params: SynthParams): void {
    this.currentParams = { ...params };
    this.applyAcoustic(params.acoustic);

    if (!this.activeVoice || this.activeVoice.stopped || !this.ctx) {
      return;
    }

    const now = this.ctx.currentTime;
    const baseFreq = this.mapBaseFrequency(params.pitch);
    const flutterNorm = params.flutter / 100;
    const wetNorm = params.wetness / 100;
    const v = this.activeVoice;

    v.oscMain.frequency.setTargetAtTime(baseFreq, now, 0.035);
    v.oscSub.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.035);
    v.lfo.frequency.setTargetAtTime(7 + flutterNorm * 56, now, 0.03);
    v.lfoFreqGain.gain.setTargetAtTime(baseFreq * (0.04 + flutterNorm * 0.32), now, 0.03);
    v.lfoAmpGain.gain.setTargetAtTime(0.08 + flutterNorm * 0.44, now, 0.03);
    v.formantFilter.frequency.setTargetAtTime(260 + (params.pitch / 100) * 1450 + wetNorm * 420, now, 0.035);
    v.lfoFilterGain.gain.setTargetAtTime(110 + flutterNorm * 460, now, 0.035);
    v.honkFilter.frequency.setTargetAtTime(360 + (params.pitch / 100) * 520, now, 0.035);

    const hissLevel = Math.max(0.03, (1 - flutterNorm) * 0.36 * (1 - wetNorm * 0.4));
    v.hissGain.gain.setTargetAtTime(hissLevel, now, 0.03);
    v.wetGain.gain.setTargetAtTime(Math.pow(wetNorm, 1.35) * 1.45, now, 0.03);
    v.wetLfo.frequency.setTargetAtTime(11 + wetNorm * 24 + flutterNorm * 10, now, 0.04);
  }

  public stopSqueeze(): number {
    if (!this.activeVoice || !this.ctx) {
      return 0;
    }

    const v = this.activeVoice;
    this.activeVoice = null;
    if (v.stopped) return 0;
    v.stopped = true;

    const heldMs = performance.now() - v.startedAt;
    if (v.bubbleTimer !== null) {
      window.clearInterval(v.bubbleTimer);
      v.bubbleTimer = null;
    }

    const now = this.ctx.currentTime;
    // Realistic trailing pitch drop & clean release tail (zero clicks)
    try {
      v.oscMain.frequency.cancelScheduledValues(now);
      v.oscMain.frequency.setTargetAtTime(
        Math.max(28, this.mapBaseFrequency(this.currentParams.pitch) * 0.65),
        now,
        0.045
      );
      v.voiceOut.gain.cancelScheduledValues(now);
      v.voiceOut.gain.setValueAtTime(Math.max(0.001, v.voiceOut.gain.value), now);
      v.voiceOut.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

      const stopAt = now + 0.18;
      v.oscMain.stop(stopAt);
      v.oscSub.stop(stopAt);
      v.lfo.stop(stopAt);
      v.noiseSrc.stop(stopAt);
      v.wetLfo.stop(stopAt);
    } catch {
      // Safe guard if nodes already stopped
    }

    // Subtle trailing wetness splat if released from high wetness
    if (this.currentParams.wetness >= 70 && heldMs > 200) {
      this.triggerWetBubble(this.currentParams.wetness / 100);
    }

    return heldMs;
  }

  /** Returns waveform bytes + live RMS amplitude (0..1) for oscilloscope & stage FX */
  public readTelemetry(): { waveform: Uint8Array; rms: number } {
    if (!this.analyser) {
      return { waveform: this.timeDomainData, rms: 0 };
    }
    this.analyser.getByteTimeDomainData(this.timeDomainData);
    let sumSq = 0;
    for (let i = 0; i < this.timeDomainData.length; i++) {
      const normalized = (this.timeDomainData[i] - 128) / 128;
      sumSq += normalized * normalized;
    }
    const rms = Math.min(1, Math.sqrt(sumSq / this.timeDomainData.length) * 2.4);
    return { waveform: this.timeDomainData, rms };
  }

  // =========================================================================
  // COMEDY ACTION PROCEDURAL SFX
  // =========================================================================

  /** 1. Aggressive Chair Squeak: metallic swivel screech + hydraulic hiss */
  public playChairSqueak(): void {
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') void ctx.resume();
    if (!this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(720, now);
    osc.frequency.exponentialRampToValueAtTime(1680, now + 0.11);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.22);
    osc.frequency.exponentialRampToValueAtTime(2150, now + 0.36);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1450, now);
    bp.Q.value = 11;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.42, now + 0.025);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.18);
    gain.gain.linearRampToValueAtTime(0.38, now + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

    osc.connect(bp);
    bp.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.44);
  }

  /** 2. Audible "Oh No..." Whisper: breathy formant-filtered descending two-syllable whisper */
  public playOhNoWhisper(): void {
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') void ctx.resume();
    if (!this.masterGain || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const syllables = [
      { start: 0.0, dur: 0.22, f1: 520, f2: 920, pitch: 215 }, // "Oh..."
      { start: 0.26, dur: 0.34, f1: 430, f2: 800, pitch: 165 }, // "...no..."
    ];

    for (const s of syllables) {
      const t0 = now + s.start;
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const voice = ctx.createOscillator();
      voice.type = 'triangle';
      voice.frequency.setValueAtTime(s.pitch, t0);
      voice.frequency.exponentialRampToValueAtTime(s.pitch * 0.78, t0 + s.dur);

      const voiceGain = ctx.createGain();
      voiceGain.gain.value = 0.12;

      const form1 = ctx.createBiquadFilter();
      form1.type = 'bandpass';
      form1.frequency.setValueAtTime(s.f1, t0);
      form1.Q.value = 6.5;

      const form2 = ctx.createBiquadFilter();
      form2.type = 'bandpass';
      form2.frequency.setValueAtTime(s.f2, t0);
      form2.Q.value = 7.5;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, t0);
      env.gain.linearRampToValueAtTime(0.55, t0 + 0.04);
      env.gain.exponentialRampToValueAtTime(0.001, t0 + s.dur);

      noise.connect(form1);
      noise.connect(form2);
      voice.connect(voiceGain);
      voiceGain.connect(form1);

      form1.connect(env);
      form2.connect(env);
      env.connect(this.masterGain);

      noise.start(t0, Math.random(), s.dur + 0.05);
      voice.start(t0);
      voice.stop(t0 + s.dur + 0.02);
    }
  }

  /** 3. Awkward Penguin Waddle: shuffling squeaky steps + panicked evacuation fanfare */
  public playPenguinWaddle(): void {
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') void ctx.resume();
    if (!this.masterGain) return;

    const now = ctx.currentTime;
    const steps = 6;
    for (let i = 0; i < steps; i++) {
      const t = now + i * 0.17;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      const base = i % 2 === 0 ? 310 : 370;
      osc.frequency.setValueAtTime(base, t);
      osc.frequency.exponentialRampToValueAtTime(base * 1.45, t + 0.07);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.22, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);

      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.1);
    }
  }

  // =========================================================================
  // OFFICE AMBIENCE & UI CUES
  // =========================================================================

  public playAmbientCoverCue(type: AmbientCoverType): void {
    if (type === 'none' || !this.ctx || this.ctx.state !== 'running' || !this.masterGain || !this.noiseBuffer) {
      return;
    }
    const ctx = this.ctx;
    const now = ctx.currentTime;

    if (type === 'printer') {
      // Rhythmic laser printer stepper pulses
      for (let i = 0; i < 4; i++) {
        const t = now + i * 0.18;
        const osc = ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime(i % 2 === 0 ? 220 : 285, t);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 620;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.06, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        osc.connect(lp);
        lp.connect(g);
        g.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.15);
      }
    } else if (type === 'espresso') {
      // Steam wand hiss
      const n = ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 2600;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
      n.connect(hp);
      hp.connect(g);
      g.connect(this.masterGain);
      n.start(now, 0, 1.0);
    } else if (type === 'cough') {
      // Coworker double cough
      for (let i = 0; i < 2; i++) {
        const t = now + i * 0.24;
        const n = ctx.createBufferSource();
        n.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(680, t);
        bp.Q.value = 2.4;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.14, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        n.connect(bp);
        bp.connect(g);
        g.connect(this.masterGain);
        n.start(t, 0.2, 0.18);
      }
    } else if (type === 'hvac') {
      const n = ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 340;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.2);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
      n.connect(lp);
      lp.connect(g);
      g.connect(this.masterGain);
      n.start(now, 0, 1.15);
    }
  }

  public playSlackPing(urgent = false): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const notes = urgent ? [660, 520] : [587.33, 880];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.085;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.08, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  public playVictoryJingle(): void {
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') void ctx.resume();
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const t = now + i * 0.11;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  public playGameOverTrombone(): void {
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') void ctx.resume();
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    const notes = [311.13, 293.66, 277.18, 261.63];
    notes.forEach((freq, i) => {
      const t = now + i * 0.24;
      const dur = i === 3 ? 0.65 : 0.21;
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      if (i === 3) {
        osc.frequency.linearRampToValueAtTime(freq * 0.88, t + dur);
      }
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 950;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    });
  }
}

export const fartSynth = new SphincterSynthEngine();
