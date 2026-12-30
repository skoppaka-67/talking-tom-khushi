/**
 * Zero-cost Hands-Free "Silly Cat Echo" using pure Web Audio API + MediaRecorder + VAD.
 * Continuously listens for speech (Voice Activity Detection), records a sentence,
 * plays it back in Talking Tom's cute high-pitched voice with real-time 3D lip-sync,
 * and automatically resumes listening for the next sentence!
 */

export type EchoState = 'idle' | 'listening' | 'recording' | 'playing' | 'paused';

export const VAD_SPEECH_THRESHOLD = 0.022;
export const VAD_SILENCE_MS = 850;
export const VAD_MAX_RECORD_MS = 5500;
export const VAD_MIN_RECORD_MS = 350;

export function shouldStartRecording(rms: number, threshold = VAD_SPEECH_THRESHOLD): boolean {
  return rms >= threshold;
}

export function shouldStopRecording(
  elapsedMs: number,
  silenceMs: number,
  maxRecordMs = VAD_MAX_RECORD_MS,
  silenceLimitMs = VAD_SILENCE_MS
): boolean {
  if (elapsedMs >= maxRecordMs) return true;
  if (elapsedMs >= VAD_MIN_RECORD_MS && silenceMs >= silenceLimitMs) return true;
  return false;
}

export interface HandsFreeEchoCallbacks {
  onStateChange?: (state: EchoState) => void;
  onLevel?: (level: number) => void;
  onMouthUpdate?: (amount: number) => void;
  onError?: (err: string) => void;
}

class EchoEngine {
  private stream: MediaStream | null = null;
  private audioCtx: AudioContext | null = null;
  private micSource: MediaStreamAudioSourceNode | null = null;
  private micAnalyser: AnalyserNode | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private activeSource: AudioBufferSourceNode | null = null;
  private chunks: Blob[] = [];
  private rafId: number | null = null;
  private resumeTimer: number | null = null;

  private running = false;
  private paused = false;
  private state: EchoState = 'idle';
  private callbacks: HandsFreeEchoCallbacks = {};

  private recordStartTime = 0;
  private lastLoudTime = 0;
  private loudFrames = 0;

  isSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      typeof MediaRecorder !== 'undefined'
    );
  }

  getState(): EchoState {
    return this.state;
  }

  private setState(next: EchoState) {
    if (this.state !== next) {
      this.state = next;
      this.callbacks.onStateChange?.(next);
    }
  }

  async startHandsFree(callbacks: HandsFreeEchoCallbacks): Promise<boolean> {
    if (!this.isSupported()) {
      callbacks.onError?.('unsupported');
      return false;
    }

    this.stopHandsFree();
    this.callbacks = callbacks;
    this.running = true;
    this.paused = false;

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      if (!this.running) {
        this.releaseStream();
        return false;
      }

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!this.audioCtx) this.audioCtx = new AudioCtx();
      if (this.audioCtx.state === 'suspended') await this.audioCtx.resume();

      this.micSource = this.audioCtx.createMediaStreamSource(this.stream);
      this.micAnalyser = this.audioCtx.createAnalyser();
      this.micAnalyser.fftSize = 512;
      this.micSource.connect(this.micAnalyser);

      this.setState('listening');
      this.startVadLoop();
      return true;
    } catch {
      this.running = false;
      this.setState('idle');
      this.releaseStream();
      callbacks.onError?.('mic-denied');
      return false;
    }
  }

  /** Temporarily pause VAD (e.g., while Tom is speaking via TTS so he doesn't echo himself). */
  setPaused(shouldPause: boolean) {
    this.paused = shouldPause;
    if (!this.running) return;

    if (shouldPause) {
      if (this.state === 'recording' && this.mediaRecorder?.state === 'recording') {
        try {
          this.mediaRecorder.ondataavailable = null;
          this.mediaRecorder.onstop = null;
          this.mediaRecorder.stop();
        } catch {
          // ignore
        }
      }
      if (this.state !== 'playing') {
        this.setState('paused');
      }
    } else if (this.state === 'paused') {
      if (this.resumeTimer) clearTimeout(this.resumeTimer);
      this.resumeTimer = window.setTimeout(() => {
        if (this.running && !this.paused && this.state === 'paused') {
          this.loudFrames = 0;
          this.setState('listening');
        }
      }, 380);
    }
  }

  private startVadLoop() {
    if (!this.micAnalyser) return;
    const dataArray = new Uint8Array(this.micAnalyser.fftSize);

    const tick = () => {
      if (!this.running || !this.micAnalyser) return;

      this.micAnalyser.getByteTimeDomainData(dataArray);
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) {
        const v = (dataArray[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / dataArray.length);
      this.callbacks.onLevel?.(Math.min(1, rms * 6));

      const now = Date.now();

      if (!this.paused) {
        if (this.state === 'listening') {
          if (shouldStartRecording(rms)) {
            this.loudFrames += 1;
            if (this.loudFrames >= 3) {
              this.beginRecording();
            }
          } else {
            this.loudFrames = 0;
          }
        } else if (this.state === 'recording') {
          if (shouldStartRecording(rms, VAD_SPEECH_THRESHOLD * 0.75)) {
            this.lastLoudTime = now;
          }
          const elapsed = now - this.recordStartTime;
          const silence = now - this.lastLoudTime;
          if (shouldStopRecording(elapsed, silence)) {
            this.finishRecording();
          }
        }
      }

      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  private beginRecording() {
    if (!this.stream || !this.running) return;
    this.chunks = [];
    try {
      this.mediaRecorder = new MediaRecorder(this.stream);
    } catch {
      return;
    }

    this.mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) this.chunks.push(e.data);
    };

    this.mediaRecorder.onstop = () => {
      void this.playRecordedChunks();
    };

    this.recordStartTime = Date.now();
    this.lastLoudTime = this.recordStartTime;
    this.loudFrames = 0;
    this.setState('recording');
    this.mediaRecorder.start();
  }

  private finishRecording() {
    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      try {
        this.mediaRecorder.stop();
      } catch {
        this.setState(this.paused ? 'paused' : 'listening');
      }
    }
  }

  private async playRecordedChunks() {
    if (!this.running || !this.audioCtx || this.chunks.length === 0) {
      this.callbacks.onMouthUpdate?.(0);
      if (this.running) this.setState(this.paused ? 'paused' : 'listening');
      return;
    }

    this.setState('playing');
    try {
      const blob = new Blob(this.chunks, {
        type: this.mediaRecorder?.mimeType || 'audio/webm',
      });
      const arrayBuffer = await blob.arrayBuffer();
      if (!this.running || !this.audioCtx) return;
      if (this.audioCtx.state === 'suspended') await this.audioCtx.resume();

      const audioBuffer = await this.audioCtx.decodeAudioData(arrayBuffer);
      if (!this.running || !this.audioCtx) return;

      const source = this.audioCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.playbackRate.value = 1.45; // Cute high-pitched Talking Tom voice!

      const outAnalyser = this.audioCtx.createAnalyser();
      outAnalyser.fftSize = 256;
      const outData = new Uint8Array(outAnalyser.frequencyBinCount);

      source.connect(outAnalyser);
      outAnalyser.connect(this.audioCtx.destination);
      this.activeSource = source;

      let playing = true;
      const animateMouth = () => {
        if (!playing || !this.running) return;
        outAnalyser.getByteTimeDomainData(outData);
        let sum = 0;
        for (let i = 0; i < outData.length; i++) {
          const v = (outData[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / outData.length);
        this.callbacks.onMouthUpdate?.(Math.min(1, rms * 5.5));
        requestAnimationFrame(animateMouth);
      };
      animateMouth();

      source.onended = () => {
        playing = false;
        this.activeSource = null;
        this.callbacks.onMouthUpdate?.(0);
        if (!this.running) return;
        // Brief settle delay before listening again so speaker tail doesn't re-trigger mic
        if (this.resumeTimer) clearTimeout(this.resumeTimer);
        this.resumeTimer = window.setTimeout(() => {
          if (this.running) {
            this.loudFrames = 0;
            this.setState(this.paused ? 'paused' : 'listening');
          }
        }, 380);
      };

      source.start();
    } catch {
      this.callbacks.onMouthUpdate?.(0);
      if (this.running) {
        this.setState(this.paused ? 'paused' : 'listening');
      }
    }
  }

  private releaseStream() {
    if (this.micSource) {
      try {
        this.micSource.disconnect();
      } catch {
        // ignore
      }
      this.micSource = null;
    }
    this.micAnalyser = null;
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
  }

  stopHandsFree(): void {
    this.running = false;
    this.paused = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.resumeTimer !== null) {
      clearTimeout(this.resumeTimer);
      this.resumeTimer = null;
    }
    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      try {
        this.mediaRecorder.ondataavailable = null;
        this.mediaRecorder.onstop = null;
        this.mediaRecorder.stop();
      } catch {
        // ignore
      }
    }
    this.mediaRecorder = null;
    if (this.activeSource) {
      try {
        this.activeSource.stop();
      } catch {
        // ignore
      }
      this.activeSource = null;
    }
    this.releaseStream();
    this.callbacks.onMouthUpdate?.(0);
    this.callbacks.onLevel?.(0);
    this.setState('idle');
  }
}

export const echoEngine = new EchoEngine();
