import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type RecognitionAlternative = {
  transcript: string;
};

type RecognitionResult = {
  isFinal: boolean;
  0: RecognitionAlternative;
};

type RecognitionResultList = {
  length: number;
  [index: number]: RecognitionResult;
};

type RecognitionEvent = {
  resultIndex: number;
  results: RecognitionResultList;
};

type SpeechRecognitionInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

declare global {
  interface Window {
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
    SpeechRecognition?: SpeechRecognitionConstructor;
  }
}

export function useSpeechRecognition(onFinalTranscript?: (value: string) => void) {
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const [transcript, setTranscript] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState<string | undefined>(() => {
    if (typeof window === "undefined") return undefined;
    const ctor = window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null;
    return ctor ? undefined : "Speech recognition is not supported in this browser.";
  });

  const speechConstructor = useMemo<SpeechRecognitionConstructor | null>(() => {
    if (typeof window === "undefined") return null;
    return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null;
  }, []);

  useEffect(() => {
    if (!speechConstructor) {
      return;
    }

    const recognition = new speechConstructor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "auto";

    recognition.onresult = (event) => {
      let interimTranscript = "";
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const segment = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += segment;
        } else {
          interimTranscript += segment;
        }
      }

      if (finalTranscript) {
        setTranscript(finalTranscript);
        setIsRecording(true);
        onFinalTranscript?.(finalTranscript.trim());
      } else {
        setTranscript(interimTranscript);
      }
    };

    recognition.onerror = (event) => {
      setError(event.error);
      setIsRecording(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
      recognitionRef.current = null;
    };
  }, [onFinalTranscript, speechConstructor]);

  const start = useCallback(
    (language: string) => {
      if (!recognitionRef.current) {
        setError("Speech recognition is not initialized.");
        return;
      }

      recognitionRef.current.lang = language === "auto" ? "en-US" : language;
      recognitionRef.current.start();
      setTranscript("");
      setIsRecording(true);
      setError(undefined);
    },
    [],
  );

  const stop = useCallback(() => {
    if (!recognitionRef.current) return;
    recognitionRef.current.stop();
    setIsRecording(false);
  }, []);

  return {
    transcript,
    isRecording,
    error,
    start,
    stop,
  };
}
