/**
 * Zero-cost "Silly Cat Echo" using pure Web Audio API + MediaRecorder.
 * Records short toddler speech/babbling and plays it back at a cute high-pitched cat speed
 * while driving Tom's 3D mouth lip-sync in real time!
 */
class EchoEngine {
  private mediaRecorder: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private stream: MediaStream | null = null;
  private audioCtx: AudioContext | null = null;
  private rafId: number | null = null;

  isSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      typeof MediaRecorder !== 'undefined'
    );
  }

  async recordAndEcho(options: {
    durationMs?: number;
    onRecordingStart?: () => void;
    onPlaybackStart?: () => void;
    onMouthUpdate?: (amount: number) => void;
    onComplete?: () => void;
    onError?: (err: string) => void;
  }): Promise<void> {
    if (!this.isSupported()) {
      options.onError?.('unsupported');
      return;
    }

    this.stop();

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.chunks = [];
      this.mediaRecorder = new MediaRecorder(this.stream);

      this.mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) this.chunks.push(e.data);
      };

      this.mediaRecorder.onstop = async () => {
        this.releaseStream();
        try {
          const blob = new Blob(this.chunks, { type: this.mediaRecorder?.mimeType || 'audio/webm' });
          const arrayBuffer = await blob.arrayBuffer();
          const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          if (!this.audioCtx) this.audioCtx = new AudioCtx();
          if (this.audioCtx.state === 'suspended') await this.audioCtx.resume();

          const audioBuffer = await this.audioCtx.decodeAudioData(arrayBuffer);
          const source = this.audioCtx.createBufferSource();
          source.buffer = audioBuffer;
          source.playbackRate.value = 1.45; // Cute Talking Tom high-pitched voice!

          const analyser = this.audioCtx.createAnalyser();
          analyser.fftSize = 256;
          const dataArray = new Uint8Array(analyser.frequencyBinCount);

          source.connect(analyser);
          analyser.connect(this.audioCtx.destination);

          options.onPlaybackStart?.();

          const updateMouth = () => {
            analyser.getByteTimeDomainData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
              const v = (dataArray[i] - 128) / 128;
              sum += v * v;
            }
            const rms = Math.sqrt(sum / dataArray.length);
            options.onMouthUpdate?.(Math.min(1, rms * 5.5));
            this.rafId = requestAnimationFrame(updateMouth);
          };

          updateMouth();

          source.onended = () => {
            if (this.rafId !== null) cancelAnimationFrame(this.rafId);
            this.rafId = null;
            options.onMouthUpdate?.(0);
            options.onComplete?.();
          };

          source.start();
        } catch {
          options.onError?.('playback-failed');
        }
      };

      options.onRecordingStart?.();
      this.mediaRecorder.start();

      setTimeout(() => {
        if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
          this.mediaRecorder.stop();
        }
      }, options.durationMs ?? 3200);
    } catch {
      this.releaseStream();
      options.onError?.('mic-denied');
    }
  }

  private releaseStream() {
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
  }

  stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      try {
        this.mediaRecorder.stop();
      } catch {
        // ignore
      }
    }
    this.releaseStream();
  }
}

export const echoEngine = new EchoEngine();
