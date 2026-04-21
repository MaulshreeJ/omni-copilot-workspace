"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AudioLines, Mic, MicOff, Send, Sparkles, X, Activity, Heart } from "lucide-react";

import { createId } from "@/lib/utils";
import { useAppStore } from "@/lib/store/app-store";
import { Button } from "@/components/ui/button";

type StreamEvent = {
  event: string;
  data: unknown;
};

type VoiceStep = {
  id: string;
  agent: string;
  message: string;
  status: "running" | "completed" | "failed";
};

type VoiceLanguageMode = "auto" | "english" | "hindi";
type VoiceGender = "female" | "male";
type VoicePlaybackMode = "low-latency" | "studio";

type TtsResponse = {
  ok?: boolean;
  audioBase64?: string;
  mimeType?: string;
};

interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  }
}

function parseSseChunk(raw: string): StreamEvent[] {
  const packets = raw.split("\n\n").filter(Boolean);
  const events: StreamEvent[] = [];

  for (const packet of packets) {
    const lines = packet.split("\n");
    let event = "message";
    const dataLines: string[] = [];

    for (const line of lines) {
      if (line.startsWith("event:")) {
        event = line.slice(6).trim();
      }
      if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trim());
      }
    }

    const text = dataLines.join("\n");
    let data: unknown = text;
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
    events.push({ event, data });
  }

  return events;
}

function detectLanguage(text: string) {
  if (/[\u0900-\u097F]/.test(text)) {
    return "hi";
  }

  const lowered = text.toLowerCase();
  const hindiHints = ["hai", "kya", "kar", "kr", "mera", "mujhe", "nahi", "haan"];
  const words = lowered.split(/[^a-z]+/).filter(Boolean);
  const score = words.filter((token) => hindiHints.includes(token)).length;
  return score >= 2 ? "hi" : "en";
}

function resolveReplyLanguage(command: string, mode: VoiceLanguageMode): "hi" | "en" {
  if (mode === "hindi") {
    return "hi";
  }
  if (mode === "english") {
    return "en";
  }
  return detectLanguage(command) as "hi" | "en";
}

function getRecognitionLocale(mode: VoiceLanguageMode): string {
  if (mode === "hindi") {
    return "hi-IN";
  }
  if (mode === "english") {
    return "en-US";
  }
  return "en-IN";
}

function buildFallbackSpeech(text: string, language: "hi" | "en") {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = language === "hi" ? "hi-IN" : "en-US";
  utterance.rate = 1;
  utterance.pitch = 1;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

export function OmniVoiceLauncher() {
  const selectedModel = useAppStore((s) => s.selectedModel);

  const [isArenaOpen, setIsArenaOpen] = useState(false);
  const [isEntering, setIsEntering] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [commandDraft, setCommandDraft] = useState("");
  const [lastCommand, setLastCommand] = useState("");
  const [assistantResponse, setAssistantResponse] = useState("");
  const [steps, setSteps] = useState<VoiceStep[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [voiceLanguageMode, setVoiceLanguageMode] = useState<VoiceLanguageMode>("auto");
  const [voiceGender, setVoiceGender] = useState<VoiceGender>("female");
  const [playbackMode, setPlaybackMode] = useState<VoicePlaybackMode>("low-latency");

  const chatIdRef = useRef<string>(createId("voice"));
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const finalTranscriptRef = useRef("");

  const listeningSupported = useMemo(
    () => typeof window !== "undefined" && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition),
    []
  );

  const openArena = () => {
    setError(null);
    setIsEntering(true);
    window.setTimeout(() => {
      setIsEntering(false);
      setIsArenaOpen(true);
    }, 2000);
  };

  const closeArena = () => {
    if (recognitionRef.current && isListening) {
      try {
        recognitionRef.current.stop();
      } catch {
        // noop
      }
    }
    setIsListening(false);
    setIsArenaOpen(false);
  };

  const addStep = (agent: string, message: string, status: "running" | "completed" | "failed") => {
    setSteps((prev) => [
      ...prev,
      {
        id: createId("voice-step"),
        agent,
        message,
        status
      }
    ]);
  };

  const playTts = useCallback(async (
    text: string,
    sourceCommand: string,
    languageMode: VoiceLanguageMode,
    gender: VoiceGender,
    mode: VoicePlaybackMode
  ) => {
    const lang = resolveReplyLanguage(sourceCommand || text, languageMode);
    let fallbackStarted = false;

    const startFallback = () => {
      if (fallbackStarted) {
        return;
      }
      fallbackStarted = true;
      buildFallbackSpeech(text, lang);
    };

    const fallbackTimer =
      mode === "low-latency"
        ? window.setTimeout(() => {
            startFallback();
          }, 900)
        : null;

    try {
      const response = await fetch("/api/voice/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language: lang, voiceGender: gender })
      });

      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
      }

      if (fallbackStarted) {
        return;
      }

      if (!response.ok) {
        startFallback();
        return;
      }

      const payload = (await response.json()) as TtsResponse;
      if (!payload.ok || !payload.audioBase64 || !payload.mimeType) {
        startFallback();
        return;
      }

      const src = `data:${payload.mimeType};base64,${payload.audioBase64}`;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }

      const audio = new Audio(src);
      audioRef.current = audio;
      await audio.play();
    } catch {
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
      }
      startFallback();
    }
  }, []);

  const runCommand = useCallback(async () => {
    const command = commandDraft.trim();
    if (!command || isRunning) {
      return;
    }

    setError(null);
    setIsRunning(true);
    setAssistantResponse("");
    setSteps([]);
    setLastCommand(command);

    addStep("VoiceArena", "Sending command to Omni", "running");

    try {
      const commandLanguage = resolveReplyLanguage(command, voiceLanguageMode);
      const languageHint =
        commandLanguage === "hi"
          ? "Reply strictly in Hindi."
          : "Reply strictly in English.";

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatId: chatIdRef.current,
          message: `${command}\n\n${languageHint}`,
          model: selectedModel
        })
      });

      if (!response.ok || !response.body) {
        let messageText = `Voice command failed (${response.status})`;
        try {
          const payload = (await response.json()) as { error?: string };
          if (payload?.error) {
            messageText = payload.error;
          }
        } catch {
          // noop
        }
        throw new Error(messageText);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let assistantText = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) {
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const boundary = buffer.lastIndexOf("\n\n");
        if (boundary === -1) {
          continue;
        }

        const packetText = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);

        const events = parseSseChunk(packetText);
        for (const evt of events) {
          if (evt.event === "token") {
            const token = typeof evt.data === "string" ? evt.data : "";
            assistantText += token;
            setAssistantResponse(assistantText);
          }

          if (evt.event === "status" && typeof evt.data === "object" && evt.data !== null) {
            const data = evt.data as { agent?: string; message?: string; status?: "running" | "completed" | "failed" };
            if (data.agent && data.message && data.status) {
              addStep(data.agent, data.message, data.status);
            }
          }

          if (evt.event === "error") {
            const errText = typeof evt.data === "string" ? evt.data : "Unknown voice stream error";
            throw new Error(errText);
          }
        }
      }

      await playTts(assistantText, command, voiceLanguageMode, voiceGender, playbackMode);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown voice execution error";
      setError(msg);
      addStep("VoiceArena", msg, "failed");
    } finally {
      setIsRunning(false);
    }
  }, [commandDraft, isRunning, playbackMode, playTts, selectedModel, voiceGender, voiceLanguageMode]);

  const startListening = () => {
    if (!listeningSupported || isListening) {
      return;
    }

    const RecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!RecognitionCtor) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }

    finalTranscriptRef.current = commandDraft.trim();
    const recognition = new RecognitionCtor();
    recognition.lang = getRecognitionLocale(voiceLanguageMode);
    recognition.interimResults = true;
    recognition.continuous = true;

    recognition.onresult = (event: any) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const phrase = String(event.results[i][0]?.transcript || "").trim();
        if (!phrase) {
          continue;
        }

        if (event.results[i].isFinal) {
          finalTranscriptRef.current = `${finalTranscriptRef.current} ${phrase}`.trim();
        } else {
          interim = `${interim} ${phrase}`.trim();
        }
      }

      setCommandDraft(`${finalTranscriptRef.current} ${interim}`.trim());
    };

    recognition.onerror = (event: any) => {
      setError(`Mic error: ${event?.error || "unknown"}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
      setIsListening(true);
      setError(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to start microphone";
      setError(msg);
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (!recognitionRef.current) {
      return;
    }
    try {
      recognitionRef.current.stop();
    } catch {
      // noop
    }
    setIsListening(false);
  };

  return (
    <>
      <motion.button
        onClick={openArena}
        className="fixed bottom-24 right-6 z-[70] overflow-hidden rounded-full border border-primary/20 bg-white/60 dark:bg-black/60 p-4 text-primary shadow-2xl backdrop-blur-xl"
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.9 }}
      >
        <div className="relative">
          <AudioLines className="h-6 w-6" />
          {isListening && (
            <motion.div
              className="absolute inset-0 rounded-full bg-primary/20"
              animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          )}
        </div>
      </motion.button>

      <AnimatePresence>
        {isEntering && (
          <motion.div
            className="fixed inset-0 z-[75] grid place-items-center bg-white/10 dark:bg-black/10 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.1, opacity: 0 }}
              className="flex flex-col items-center gap-6"
            >
              <div className="relative h-24 w-24">
                <motion.div
                  className="absolute inset-0 rounded-full border-2 border-primary/30"
                  animate={{ scale: [1, 1.2, 1], rotate: 360 }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                />
                <motion.div
                  className="absolute inset-2 rounded-full border-2 border-rose-500/50"
                  animate={{ scale: [1.2, 1, 1.2], rotate: -360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Heart className="h-8 w-8 text-primary fill-current" />
                </div>
              </div>
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary animate-bounce">Heating Sugar Hearts</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isArenaOpen && (
          <motion.div
            className="fixed inset-x-4 top-24 z-[80] mx-auto max-w-lg"
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
          >
            <div className="relative overflow-hidden rounded-[2.5rem] border border-black/5 bg-white/80 p-6 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.2)] backdrop-blur-3xl dark:border-white/10 dark:bg-black/80">
              <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/5 to-pink-500/5" />
              
              <header className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-rose-500 to-pink-400 flex items-center justify-center text-white shadow-sm">
                    <Heart className="h-4 w-4 fill-current" />
                  </div>
                  <div>
                    <h2 className="text-sm font-black text-foreground dark:text-white tracking-tight">Sweet Intelligence</h2>
                    <p className="text-[9px] font-black uppercase tracking-widest text-primary-foreground/60">Candy Arena</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={closeArena} className="rounded-full hover:bg-black/5">
                  <X className="h-4 w-4" />
                </Button>
              </header>

              <div className="space-y-6">
                <div className="flex flex-col items-center justify-center py-4">
                  <motion.div
                    className="relative flex h-32 w-32 items-center justify-center rounded-full bg-primary/10"
                    animate={{ 
                      boxShadow: isListening 
                        ? ["0 0 0px rgba(255,182,193,0)", "0 0 40px rgba(255,182,193,0.3)", "0 0 0px rgba(255,182,193,0)"] 
                        : "0 0 0px rgba(0,0,0,0)" 
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <AnimatePresence>
                      {isListening && (
                        <>
                          <motion.div
                            className="absolute inset-0 rounded-full border-2 border-primary/20"
                            initial={{ scale: 1 }}
                            animate={{ scale: [1, 1.4, 1.8], opacity: [0.6, 0.3, 0] }}
                            transition={{ duration: 2, repeat: Infinity }}
                          />
                          <motion.div
                            className="absolute inset-0 rounded-full border-2 border-pink-400/20"
                            initial={{ scale: 1 }}
                            animate={{ scale: [1, 1.2, 1.5], opacity: [0.5, 0.2, 0] }}
                            transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
                          />
                        </>
                      )}
                    </AnimatePresence>
                    <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-rose-500 text-white shadow-[0_10px_40px_-10px_rgba(244,63,94,0.5)]">
                      {isListening ? <Heart className="h-8 w-8 fill-current animate-pulse" /> : <Heart className="h-8 w-8" />}
                    </div>
                  </motion.div>
                  
                  <div className="mt-6 w-full text-center">
                    <p className="text-sm font-medium text-foreground dark:text-white min-h-[1.5rem]">
                      {commandDraft || "Listening for command..."}
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground font-medium italic">
                      {assistantResponse && `“${assistantResponse.slice(0, 80)}${assistantResponse.length > 80 ? '...' : ''}”`}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Button
                    onClick={isListening ? stopListening : startListening}
                    disabled={!listeningSupported || isRunning}
                    className={`h-12 rounded-2xl font-bold uppercase tracking-wider text-xs ${isListening ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-primary text-white hover:bg-primary/90'}`}
                  >
                    {isListening ? "Stop Mic" : "Start Mic"}
                  </Button>
                  <Button
                    onClick={() => {
                      stopListening();
                      void runCommand();
                    }}
                    disabled={isRunning || !commandDraft.trim()}
                    className="h-12 rounded-2xl bg-foreground text-background dark:bg-white dark:text-black font-bold uppercase tracking-wider text-xs"
                  >
                    {isRunning ? "Running..." : "Execute"}
                  </Button>
                </div>

                <div className="rounded-2xl bg-black/5 dark:bg-white/5 p-4 space-y-4">
                   <div className="flex items-center gap-2 mb-2">
                     <Activity className="h-3 w-3 text-primary" />
                     <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Internal Feed</p>
                   </div>
                   <div className="max-h-24 overflow-y-auto space-y-2 text-[11px] font-medium custom-scrollbar">
                     {steps.length === 0 ? (
                       <p className="text-muted-foreground italic">No active operations.</p>
                     ) : (
                       steps.slice(-3).map((step) => (
                         <div key={step.id} className="flex items-center gap-2">
                           <span className="text-primary">→</span>
                           <span className="text-foreground dark:text-white/90">{step.agent}:</span>
                           <span className="text-muted-foreground truncate">{step.message}</span>
                         </div>
                       ))
                     )}
                   </div>
                </div>

                <div className="flex items-center justify-center gap-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                   <span>{voiceLanguageMode}</span>
                   <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                   <span>{voiceGender}</span>
                   <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                   <span>{playbackMode}</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
