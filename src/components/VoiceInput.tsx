import { useState, useRef, useEffect, useCallback } from "react";

import {
  Box,
  IconButton,
  Tooltip,
  Typography,
  CircularProgress,
} from "@mui/material";

import { Mic, MicOff, VolumeUp, VolumeOff } from "@mui/icons-material";

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  disabled?: boolean;
  language?: string;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  readonly length: number;
  readonly [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike extends Event {
  results: {
    readonly length: number;
    readonly [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechWindow {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
}

const speechLangMap: Record<string, string> = {
  en: "en-IN",
  hi: "hi-IN",
  ta: "ta-IN",
  te: "te-IN",
  bn: "bn-IN",
  mr: "mr-IN",
};

// Voice Input Component
export default function VoiceInput({
  onTranscript,
  disabled = false,
  language = "en",
}: VoiceInputProps) {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  // Check browser speech recognition support
  useEffect(() => {
    const speechWindow = window as unknown as SpeechWindow;

    const SpeechRecognitionClass =
      speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

    setSupported(Boolean(SpeechRecognitionClass));

    return () => {
      recognitionRef.current?.stop();
      recognitionRef.current = null;
    };
  }, []);

  // Start voice recognition
  const startListening = useCallback(() => {
    const speechWindow = window as unknown as SpeechWindow;
    const SpeechRecognitionClass =
      speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

    if (!SpeechRecognitionClass || disabled) return;

    const recognition = new SpeechRecognitionClass();

    recognition.lang = speechLangMap[language] || "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;

      if (transcript.trim()) {
        onTranscript(transcript);
      }

      setListening(false);
    };

    recognition.onerror = () => {
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    setListening(true);

    try {
      recognition.start();
    } catch {
      setListening(false);
    }
  }, [language, onTranscript, disabled]);

  // Stop voice recognition
  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
  }, []);

  if (!supported) return null;

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1,
      }}
    >
      <Tooltip title={listening ? "Stop listening" : "Voice input"}>
        <span>
          <IconButton
            onClick={listening ? stopListening : startListening}
            disabled={disabled}
            aria-label={listening ? "Stop listening" : "Start voice input"}
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2.5,
              bgcolor: listening ? "#dc5555" : "#f0f1ed",
              color: listening ? "white" : "#59685f",
              animation: listening ? "voicePulse 1.5s infinite" : "none",
              "&:hover": {
                bgcolor: listening ? "#bd3838" : "#fff0d7",
                color: listening ? "white" : "#bd791e",
              },
              "&.Mui-disabled": {
                opacity: 0.5,
              },
              "@keyframes voicePulse": {
                "0%, 100%": {
                  boxShadow: "0 0 0 0 rgba(220,85,85,0.35)",
                },
                "50%": {
                  boxShadow: "0 0 0 7px rgba(220,85,85,0)",
                },
              },
            }}
          >
            {listening ? <MicOff /> : <Mic />}
          </IconButton>
        </span>
      </Tooltip>

      {listening && (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.6,
          }}
        >
          <CircularProgress size={13} sx={{ color: "#dc5555" }} />

          <Typography
            variant="caption"
            sx={{
              color: "#dc5555",
              fontWeight: 600,
              whiteSpace: "nowrap",
            }}
          >
            Listening...
          </Typography>
        </Box>
      )}
    </Box>
  );
}

// Text-to-Speech Component
interface SpeakButtonProps {
  text: string;
  language?: string;
}

export function SpeakButton({ text, language = "en" }: SpeakButtonProps) {
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);

    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  const speak = () => {
    if (!supported) return;

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const clean = text
      .replace(/\*\*/g, "")
      .replace(/#{1,3}\s/g, "")
      .replace(/📎[^\n]*/g, "")
      .replace(/⚠️[^\n]*/g, "");

    const utterance = new SpeechSynthesisUtterance(clean.substring(0, 3000));

    utterance.lang = speechLangMap[language] || "en-IN";
    utterance.rate = 0.9;

    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  };

  if (!supported) return null;

  return (
    <Tooltip title={speaking ? "Stop reading" : "Read aloud"}>
      <IconButton
        size="small"
        onClick={speak}
        aria-label={speaking ? "Stop reading" : "Read answer aloud"}
        sx={{
          color: speaking ? "#bd791e" : "#929b94",
          "&:hover": {
            color: "#bd791e",
            bgcolor: "#fff0d7",
          },
        }}
      >
        {speaking ? (
          <VolumeOff fontSize="small" />
        ) : (
          <VolumeUp fontSize="small" />
        )}
      </IconButton>
    </Tooltip>
  );
}
