/**
 * Universal browser microphone recorder -> 16 kHz mono 16-bit PCM WAV (base64).
 * Works across Chrome, Safari, iOS Safari, and Firefox without container-format
 * mismatches when sending audio to OpenRouter / Gemini multimodal endpoints.
 */

import type { UiLocale } from "@/types/nook";

let activeVoiceRecordingCount = 0;

export function isVoiceRecordingActive(): boolean {
  return activeVoiceRecordingCount > 0;
}

const KNOWN_RECORDER_PT_MESSAGES: Record<string, string> = {
  "Audio decoding is not supported in this browser.":
    "A decodificação de áudio não é suportada neste navegador.",
  "Microphone recording is not supported in this browser.":
    "A gravação pelo microfone não é suportada neste navegador.",
  "Recording failed. Please check microphone permissions.":
    "Falha na gravação. Verifique as permissões do microfone.",
  "Recording cancelled.": "Gravação cancelada.",
  "No audio captured. Try speaking a little longer.":
    "Nenhum áudio capturado. Tente falar um pouco mais.",
  "Could not process your recording. Please try again.":
    "Não foi possível processar sua gravação. Tente novamente.",
  "Recorder was already stopped.": "A gravação já havia sido encerrada.",
  "Could not stop recording. Please try again.":
    "Não foi possível parar a gravação. Tente novamente.",
};

const BROWSER_NETWORK_ERROR_RE =
  /^(?:failed to fetch|load failed|networkerror|network request failed|the internet connection appears to be offline|fetch failed|offline)$/i;

/**
 * Localize voice recording, microphone permission, and browser network errors so
 * raw English `DOMException` / `TypeError` / recorder messages never leak in PT mode.
 */
export function localizeClientError(
  err: unknown,
  locale: UiLocale,
  fallback: { en: string; pt: string },
  options?: { isRecorder?: boolean; hideRawMessageInPt?: boolean }
): string {
  const isPt = locale === "pt";
  const fallbackMsg = isPt ? fallback.pt : fallback.en;
  if (!(err instanceof Error)) {
    return fallbackMsg;
  }
  const raw = err.message.trim();
  const name = err.name ?? "";

  if (options?.isRecorder) {
    if (isPt && Object.hasOwn(KNOWN_RECORDER_PT_MESSAGES, raw)) {
      return KNOWN_RECORDER_PT_MESSAGES[raw];
    }
    if (
      name === "NotAllowedError" ||
      name === "PermissionDeniedError" ||
      name === "SecurityError" ||
      /permission denied|not allowed|denied by system/i.test(raw)
    ) {
      return isPt
        ? "O acesso ao microfone foi bloqueado. Verifique as permissões do navegador."
        : raw || fallbackMsg;
    }
    if (
      name === "NotFoundError" ||
      name === "DevicesNotFoundError" ||
      /device not found/i.test(raw)
    ) {
      return isPt
        ? "Nenhum microfone foi encontrado neste dispositivo."
        : "No microphone was found on this device.";
    }
    if (name === "NotReadableError" || name === "TrackStartError") {
      return isPt
        ? "Não foi possível usar o microfone agora. Feche outros apps que estejam usando áudio."
        : "Could not access the microphone right now. Check if another app is using it.";
    }
  }

  if (
    BROWSER_NETWORK_ERROR_RE.test(raw) ||
    /networkerror when attempting to fetch/i.test(raw)
  ) {
    return isPt
      ? "Erro de conexão. Verifique sua internet e tente novamente."
      : "Connection error. Please check your internet and try again.";
  }

  if (name === "TimeoutError" || /^(?:the operation timed out|signal timed out|request timed out)$/i.test(raw)) {
    return isPt
      ? "A solicitação demorou demais. Tente novamente."
      : "The request timed out. Please try again.";
  }

  if (isPt) {
    const isBrowserRuntimeError =
      name !== "Error" ||
      err instanceof TypeError ||
      err instanceof SyntaxError ||
      (typeof DOMException !== "undefined" && err instanceof DOMException);
    if (options?.isRecorder || options?.hideRawMessageInPt || isBrowserRuntimeError) {
      return fallbackMsg;
    }
  }

  return raw || fallbackMsg;
}

const OFFLINE_OR_NETWORK_MESSAGE_RE =
  /connection error|network error|no internet|offline|failed to fetch|couldn['’]t check right now|couldn['’]t reach|temporarily unavailable|request timed out|sem conexão|erro de conexão|erro de rede|não foi possível (?:corrigir|verificar) agora|temporariamente indisponível|demorou demais/i;

/**
 * Returns true when an error message represents an offline/network/reachability issue
 * (styled in calm neutral gray matching AskDrawer, rather than alarming red).
 */
export function isOfflineOrNetworkMessage(message: string | null | undefined): boolean {
  if (!message) return false;
  if (typeof navigator !== "undefined" && navigator.onLine === false) return true;
  return OFFLINE_OR_NETWORK_MESSAGE_RE.test(message);
}

export interface VoiceRecordingHandle {
  stop: () => Promise<{ base64Wav: string; durationSec: number; audioBlob: Blob }>;
  pause: () => void;
  resume: () => void;
  isPaused: () => boolean;
  cancel: () => void;
}

export function isVoiceRecordingSupported(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(
    navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === "function" &&
      typeof window.MediaRecorder !== "undefined"
  );
}

function writeAscii(view: DataView, offset: number, str: string) {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

/**
 * Downsample mono Float32 samples to targetRate (16 kHz) and encode as PCM16 WAV bytes.
 */
export function encodeMonoPcm16Wav(
  samples: Float32Array,
  inputSampleRate: number,
  targetSampleRate: number = 16000
): Uint8Array {
  let mono = samples;
  let sampleRate = inputSampleRate;

  if (samples.length > 0 && inputSampleRate > targetSampleRate) {
    const ratio = inputSampleRate / targetSampleRate;
    const nextLength = Math.max(1, Math.round(samples.length / ratio));
    const resampled = new Float32Array(nextLength);
    for (let i = 0; i < nextLength; i++) {
      const start = Math.floor(i * ratio);
      const end = Math.min(samples.length, Math.floor((i + 1) * ratio));
      let sum = 0;
      let count = 0;
      for (let j = start; j < end; j++) {
        sum += samples[j];
        count++;
      }
      resampled[i] = count > 0 ? sum / count : samples[Math.min(start, samples.length - 1)];
    }
    mono = resampled;
    sampleRate = targetSampleRate;
  }

  const dataByteLength = mono.length * 2;
  const buffer = new ArrayBuffer(44 + dataByteLength);
  const view = new DataView(buffer);

  writeAscii(view, 0, "RIFF");
  view.setUint32(4, 36 + dataByteLength, true);
  writeAscii(view, 8, "WAVE");
  writeAscii(view, 12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // Byte rate
  view.setUint16(32, 2, true); // Block align
  view.setUint16(34, 16, true); // Bits per sample
  writeAscii(view, 36, "data");
  view.setUint32(40, dataByteLength, true);

  let offset = 44;
  for (let i = 0; i < mono.length; i++) {
    const clamped = Math.max(-1, Math.min(1, mono[i]));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }

  return new Uint8Array(buffer);
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

/**
 * Pick the sharpest PCM16 sample rate that still keeps a single WAV clip safely
 * under the 4.3 MB base64 serverless body limit:
 * - <= 80s: 16 kHz (~3.41 MB base64 max)
 * - <= 115s: 12 kHz (~3.68 MB base64 max)
 * - > 115s: 8 kHz (~4.05 MB base64 at 190s)
 */
export function resolveAdaptiveWavSampleRate(durationSec: number): number {
  if (!Number.isFinite(durationSec) || durationSec <= 80) return 16000;
  if (durationSec <= 115) return 12000;
  return 8000;
}

async function blobToBase64Wav(
  blob: Blob,
  forcedTargetSampleRate?: number
): Promise<{ base64Wav: string; durationSec: number; audioBlob: Blob }> {
  const arrayBuffer = await blob.arrayBuffer();
  const AudioCtx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) {
    throw new Error("Audio decoding is not supported in this browser.");
  }
  const ctx = new AudioCtx();
  try {
    const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
    const length = decoded.length;
    const mono = new Float32Array(length);
    const channelCount = decoded.numberOfChannels;
    for (let ch = 0; ch < channelCount; ch++) {
      const data = decoded.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        mono[i] += data[i] / channelCount;
      }
    }
    // Keep normal Speak clips at crisp 16 kHz (and mid-length clips at 12 kHz), dropping to
    // 8 kHz only for extra-long (>115s) DELF monologues so every clip stays under upload limits.
    const targetRate =
      typeof forcedTargetSampleRate === "number" && forcedTargetSampleRate > 0
        ? forcedTargetSampleRate
        : resolveAdaptiveWavSampleRate(decoded.duration);
    const wavBytes = encodeMonoPcm16Wav(mono, decoded.sampleRate, targetRate);
    // Chrome's MediaRecorder WebM blobs omit duration headers (causing <audio> scrubbers
    // to jump to 100% immediately). Return a 16 kHz WAV Blob with exact duration metadata
    // for crisp, seekable in-session playback while keeping upload base64 compact.
    const playbackWavBytes =
      targetRate >= 16000
        ? wavBytes
        : encodeMonoPcm16Wav(mono, decoded.sampleRate, 16000);
    const playbackBuffer = playbackWavBytes.buffer.slice(
      playbackWavBytes.byteOffset,
      playbackWavBytes.byteOffset + playbackWavBytes.byteLength
    ) as ArrayBuffer;
    return {
      base64Wav: uint8ToBase64(wavBytes),
      durationSec: decoded.duration,
      audioBlob: new Blob([playbackBuffer], { type: "audio/wav" }),
    };
  } finally {
    await ctx.close().catch(() => {});
  }
}

export async function startVoiceRecording(options?: {
  onError?: (err: Error) => void;
  targetSampleRate?: number;
}): Promise<VoiceRecordingHandle> {
  if (!isVoiceRecordingSupported()) {
    throw new Error("Microphone recording is not supported in this browser.");
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
      channelCount: 1,
    },
  });
  const preferredMimeTypes = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
  ];
  const chosenMime = preferredMimeTypes.find(
    (mime) => typeof MediaRecorder.isTypeSupported === "function" && MediaRecorder.isTypeSupported(mime)
  );

  let tracksReleased = false;
  let countedAsActive = false;
  const stopTracks = () => {
    if (!tracksReleased) {
      tracksReleased = true;
      if (countedAsActive) {
        countedAsActive = false;
        activeVoiceRecordingCount = Math.max(0, activeVoiceRecordingCount - 1);
      }
    }
    for (const track of stream.getTracks()) {
      track.stop();
    }
  };

  let recorder: MediaRecorder;
  try {
    recorder = chosenMime
      ? new MediaRecorder(stream, { mimeType: chosenMime })
      : new MediaRecorder(stream);
  } catch (err) {
    stopTracks();
    throw err;
  }

  let cancelled = false;
  let failed = false;
  let failError: Error | null = null;
  let stopTimer: number | null = null;
  let pendingReject: ((err: Error) => void) | null = null;
  let stopPromise: ReturnType<VoiceRecordingHandle["stop"]> | null = null;

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };
  recorder.onerror = () => {
    if (cancelled) return;
    failed = true;
    const err = new Error("Recording failed. Please check microphone permissions.");
    failError = err;
    stopTracks();
    options?.onError?.(err);
  };

  // Flush chunks every 250ms so mobile Safari / Chrome never drops trailing audio
  try {
    recorder.start(250);
    activeVoiceRecordingCount += 1;
    countedAsActive = true;
  } catch (err) {
    recorder.onerror = null;
    stopTracks();
    throw err;
  }

  return {
    pause: () => {
      try {
        if (!cancelled && !failed && recorder.state === "recording" && typeof recorder.pause === "function") {
          recorder.pause();
        }
      } catch {
        // Ignore pause errors on browsers without MediaRecorder.pause
      }
    },
    resume: () => {
      try {
        if (!cancelled && !failed && recorder.state === "paused" && typeof recorder.resume === "function") {
          recorder.resume();
        }
      } catch {
        // Ignore resume errors
      }
    },
    isPaused: () => recorder.state === "paused",
    cancel: () => {
      cancelled = true;
      if (stopTimer !== null) {
        window.clearTimeout(stopTimer);
        stopTimer = null;
      }
      recorder.onstop = null;
      recorder.onerror = null;
      const rejectStop = pendingReject;
      pendingReject = null;
      try {
        if (recorder.state !== "inactive") recorder.stop();
      } catch {
        // Ignore recorder stop errors during cancellation
      } finally {
        stopTracks();
        rejectStop?.(new Error("Recording cancelled."));
      }
    },
    stop: () => {
      if (stopPromise) return stopPromise;
      stopPromise = new Promise((resolve, reject) => {
        if (cancelled) {
          stopTracks();
          reject(new Error("Recording cancelled."));
          return;
        }
        if (failed) {
          stopTracks();
          reject(failError ?? new Error("Recording failed. Please check microphone permissions."));
          return;
        }
        pendingReject = reject;
        recorder.onstop = async () => {
          if (stopTimer !== null) {
            window.clearTimeout(stopTimer);
            stopTimer = null;
          }
          pendingReject = null;
          stopTracks();
          if (cancelled) {
            reject(new Error("Recording cancelled."));
            return;
          }
          try {
            const blob = new Blob(chunks, {
              type: recorder.mimeType || chosenMime || "audio/webm",
            });
            if (blob.size === 0) {
              reject(new Error("No audio captured. Try speaking a little longer."));
              return;
            }
            const encoded = await blobToBase64Wav(blob, options?.targetSampleRate);
            if (cancelled) {
              reject(new Error("Recording cancelled."));
              return;
            }
            resolve(encoded);
          } catch (err) {
            reject(
              err instanceof Error
                ? err
                : new Error("Could not process your recording. Please try again.")
            );
          }
        };
        recorder.onerror = () => {
          failed = true;
          recorder.onstop = null;
          const err = new Error("Recording failed. Please check microphone permissions.");
          failError = err;
          if (stopTimer !== null) {
            window.clearTimeout(stopTimer);
            stopTimer = null;
          }
          pendingReject = null;
          stopTracks();
          reject(err);
        };
        if (recorder.state !== "inactive") {
          const delayMs = recorder.state === "paused" ? 0 : 120;
          // Brief 120ms tail grace when actively speaking so the final syllable isn't clipped
          stopTimer = window.setTimeout(() => {
            stopTimer = null;
            if (cancelled) return;
            if (recorder.state === "inactive") {
              pendingReject = null;
              stopTracks();
              reject(new Error("Recorder was already stopped."));
              return;
            }
            try {
              recorder.stop();
            } catch (err) {
              pendingReject = null;
              stopTracks();
              reject(
                err instanceof Error
                  ? err
                  : new Error("Could not stop recording. Please try again.")
              );
            }
          }, delayMs);
        } else {
          pendingReject = null;
          stopTracks();
          reject(new Error("Recorder was already stopped."));
        }
      });
      return stopPromise;
    },
  };
}
