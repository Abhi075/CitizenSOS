import React, { useState, useRef, useEffect } from "react";
import { AlertCircle, ArrowLeft, Mic, MicOff, Camera, Send, Loader2, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini
const GEMINI_API_KEY = "AIzaSyA9_NuxBrcbUvLNTeeG3ojSY8OmzqgeI3o";
const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

type Severity = "CRITICAL" | "HIGH" | "MODERATE" | null;

interface AnalysisResult {
  severity: Severity;
  disasterType: string;
  instructions: string[];
  summary: string;
}

export default function ReportPage() {
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isSpeechSupported, setIsSpeechSupported] = useState(true);
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const recognitionRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSpeechSupported(false);
      return;
    }

    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = 'en-US';

    recognitionRef.current.onstart = () => {
      setIsListening(true);
    };

    recognitionRef.current.onresult = (event: any) => {
      let finalTranscript = "";
      let interimTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }
      
      if (finalTranscript) {
        console.log("Speech Final Transcript:", finalTranscript);
        setText((prev) => prev + (prev ? " " : "") + finalTranscript);
      }
    };

    recognitionRef.current.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      if (event.error === 'not-allowed') {
        setError("Microphone access denied. Please check your browser permissions.");
      } else {
        setError(`Speech recognition error: ${event.error}`);
      }
      setIsListening(false);
    };

    recognitionRef.current.onend = () => {
      setIsListening(false);
    };

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const toggleListening = () => {
    if (!isSpeechSupported) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      try {
        setError(null);
        recognitionRef.current?.start();
      } catch (err) {
        console.error("Failed to start speech recognition", err);
        setIsListening(false);
      }
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    const inputText = text.trim();
    if (!inputText && !image) {
      setError("Please provide some information about the emergency.");
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      console.log("API KEY:", GEMINI_API_KEY);
      console.log("Input being sent:", inputText);
      
      const model = "gemini-3-flash-preview";
      const prompt = `Analyze this emergency report. Identify the disaster type, classify severity as CRITICAL, HIGH, or MODERATE, and provide immediate safety instructions. 
      
      Report: ${inputText}
      
      Return the response in JSON format.`;

      const contents: any[] = [{ text: prompt }];
      
      if (image) {
        const base64Data = image.split(",")[1];
        const mimeType = image.split(";")[0].split(":")[1];
        contents.push({
          inlineData: {
            data: base64Data,
            mimeType: mimeType,
          },
        });
      }

      const response = await ai.models.generateContent({
        model,
        contents: { parts: contents },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              severity: { type: Type.STRING, enum: ["CRITICAL", "HIGH", "MODERATE"] },
              disasterType: { type: Type.STRING },
              instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
              summary: { type: Type.STRING },
            },
            required: ["severity", "disasterType", "instructions", "summary"],
          },
        },
      });

      console.log("API Response:", response);

      const data = JSON.parse(response.text || "{}");
      
      // Store the report in localStorage
      const newReport = {
        id: Date.now(),
        input: text,
        disaster_type: data.disasterType,
        severity: data.severity,
        summary: data.summary,
        timestamp: new Date().toLocaleString(),
        status: "active"
      };

      const existingReports = JSON.parse(localStorage.getItem("citizen_sos_reports") || "[]");
      localStorage.setItem("citizen_sos_reports", JSON.stringify([newReport, ...existingReports]));

      // Redirect to ResultPage with the analysis data
      navigate("/result", { state: { result: data } });
    } catch (err: any) {
      console.error("CRITICAL: Gemini Analysis Failed", {
        error: err,
        message: err.message,
        stack: err.stack,
        timestamp: new Date().toISOString()
      });
      setError("Failed to analyze emergency. Please try again or call 112.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans selection:bg-red-500/30">
      <header className="p-6 flex items-center justify-between max-w-4xl mx-auto w-full border-b border-zinc-900 sticky top-0 bg-zinc-950/80 backdrop-blur-md z-10">
        <Link to="/" className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors group">
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-bold uppercase tracking-widest text-xs">Exit Report</span>
        </Link>
        <div className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <span className="text-sm font-black tracking-tighter uppercase">CitizenSOS</span>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 md:py-12">
        <div className="mb-8 md:mb-12">
          <h1 className="text-3xl md:text-4xl font-black mb-2 uppercase tracking-tight leading-tight">Report Emergency</h1>
          <p className="text-zinc-400 text-[14px] md:text-base leading-relaxed">Describe what's happening. AI will triage and guide you.</p>
        </div>

        <div className="space-y-6">
          {/* Input Area */}
          <div className="space-y-4">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Describe the emergency... (e.g., 'There is a fire in the building next to me')"
              className="w-full min-h-[120px] md:h-48 bg-zinc-900 border border-zinc-800 rounded-2xl p-4 md:p-6 text-base md:text-lg focus:outline-none focus:border-red-600/50 transition-all resize-none placeholder:text-zinc-600 leading-relaxed"
            />
            
            <div className="flex flex-col items-center gap-6">
              <div className="flex items-center justify-center gap-4 w-full">
                <button
                  onClick={toggleListening}
                  disabled={!isSpeechSupported}
                  className={`w-20 h-20 md:w-24 md:h-24 rounded-full flex items-center justify-center transition-all active:scale-95 shadow-xl ${
                    !isSpeechSupported ? "bg-zinc-800 text-zinc-600 cursor-not-allowed" :
                    isListening ? "bg-red-600 text-white animate-pulse" : "bg-zinc-800 text-zinc-400 hover:text-white"
                  }`}
                  title={!isSpeechSupported ? "Speech Recognition Not Supported" : isListening ? "Stop Listening" : "Voice Input"}
                >
                  {isListening ? <MicOff className="w-8 h-8 md:w-10 md:h-10" /> : <Mic className="w-8 h-8 md:w-10 md:h-10" />}
                </button>
                
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className={`w-14 h-14 md:w-16 md:h-16 rounded-2xl flex items-center justify-center transition-all active:scale-95 ${
                    image ? "bg-red-600/20 text-red-500 border border-red-600/50" : "bg-zinc-800 text-zinc-400 hover:text-white"
                  }`}
                  title="Upload Photo"
                >
                  <Camera className="w-6 h-6 md:w-7 md:h-7" />
                </button>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                className="hidden"
              />
            </div>
          </div>

          {/* Image Preview */}
          <AnimatePresence>
            {image && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="relative inline-block"
              >
                <img src={image} alt="Emergency" className="w-24 h-24 md:w-32 md:h-32 object-cover rounded-xl border border-zinc-800" />
                <button
                  onClick={() => setImage(null)}
                  className="absolute -top-2 -right-2 bg-red-600 text-white p-1.5 rounded-full hover:bg-red-700 transition-colors shadow-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={isAnalyzing || (!text && !image)}
            className="w-full h-14 md:h-16 bg-red-600 hover:bg-red-700 disabled:bg-zinc-800 disabled:text-zinc-600 text-white font-black rounded-2xl text-lg md:text-xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-[0_0_40px_-10px_rgba(220,38,38,0.3)]"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                ANALYZING...
              </>
            ) : (
              <>
                <Send className="w-6 h-6" />
                SUBMIT REPORT
              </>
            )}
          </button>

          {error && (
            <p className="text-red-500 text-center font-bold text-[14px] bg-red-500/10 p-4 rounded-xl border border-red-500/20 leading-relaxed">
              {error}
            </p>
          )}
        </div>
      </main>

      <footer className="p-8 text-center border-t border-zinc-900 mt-12">
        <p className="text-zinc-500 font-medium">
          In immediate danger? <span className="text-red-600 font-bold">Call 112 right now</span>
        </p>
      </footer>
    </div>
  );
}


