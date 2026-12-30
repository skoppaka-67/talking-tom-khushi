import { describe, expect, it } from 'vitest';
import {
  shouldStartRecording,
  shouldStopRecording,
  VAD_MAX_RECORD_MS,
  VAD_SILENCE_MS,
  VAD_SPEECH_THRESHOLD,
} from './echoEngine';

describe('echoEngine VAD helpers', () => {
  it('starts recording only when microphone RMS exceeds speech threshold', () => {
    expect(shouldStartRecording(0.005)).toBe(false);
    expect(shouldStartRecording(VAD_SPEECH_THRESHOLD - 0.001)).toBe(false);
    expect(shouldStartRecording(VAD_SPEECH_THRESHOLD)).toBe(true);
    expect(shouldStartRecording(0.12)).toBe(true);
  });

  it('stops recording after silence limit once minimum duration has passed', () => {
    expect(shouldStopRecording(200, VAD_SILENCE_MS + 100)).toBe(false);
    expect(shouldStopRecording(500, 300)).toBe(false);
    expect(shouldStopRecording(500, VAD_SILENCE_MS)).toBe(true);
    expect(shouldStopRecording(VAD_MAX_RECORD_MS, 0)).toBe(true);
  });
});
