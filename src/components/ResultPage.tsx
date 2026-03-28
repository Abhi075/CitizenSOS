import { useState } from "react";
import { useLocation, Link, Navigate } from "react-router-dom";
import { AlertCircle, ArrowLeft, Phone, ShieldCheck, Info, Shield, ChevronDown, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

type Severity = "CRITICAL" | "HIGH" | "MODERATE";

interface AnalysisResult {
  severity: Severity;
  disasterType: string;
  instructions: string[];
  summary: string;
}

const SAFETY_TIPS: Record<string, string[]> = {
  FLOOD: [
    "Move to higher ground immediately",
    "Avoid walking in moving water",
    "Turn off electricity at the breaker",
    "Keep emergency kit ready (water, torch, medicines, documents in waterproof bag)",
    "Follow local evacuation routes",
  ],
  FIRE: [
    "Stay low to avoid smoke inhalation",
    "Feel doors before opening — if hot, don't open",
    "Never use elevators during a fire",
    "Meet at a designated safe spot outside",
    "Never go back inside for belongings",
  ],
  EARTHQUAKE: [
    "Drop, Cover, Hold under a sturdy table",
    "Stay away from windows and heavy furniture",
    "After shaking stops, check for gas leaks",
    "Expect aftershocks — stay alert",
    "Move to open ground away from buildings",
  ],
  ACCIDENT: [
    "Do not move an injured person unless in immediate danger",
    "Apply pressure to stop bleeding",
    "Keep the person warm and conscious",
    "Do not give food or water to injured person",
    "Take photos of the scene for authorities",
  ],
  MEDICAL: [
    "Keep the person still and calm",
    "Loosen tight clothing around neck and chest",
    "Do not give medication unless prescribed",
    "Monitor breathing continuously",
    "Be ready to perform CPR if trained",
  ],
};

export default function ResultPage() {
  const location = useLocation();
  const result = location.state?.result as AnalysisResult;
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  if (!result) {
    return <Navigate to="/report" replace />;
  }

  const getSeverityStyles = (severity: Severity) => {
    switch (severity) {
      case "CRITICAL":
        return {
          bg: "bg-red-600",
          text: "text-red-500",
          border: "border-red-600/50",
          glow: "shadow-[0_0_50px_-10px_rgba(220,38,38,0.5)]",
          label: "CRITICAL EMERGENCY",
        };
      case "HIGH":
        return {
          bg: "bg-orange-600",
          text: "text-orange-500",
          border: "border-orange-600/50",
          glow: "shadow-[0_0_50px_-10px_rgba(234,88,12,0.5)]",
          label: "HIGH SEVERITY",
        };
      case "MODERATE":
        return {
          bg: "bg-yellow-600",
          text: "text-yellow-500",
          border: "border-yellow-600/50",
          glow: "shadow-[0_0_50px_-10px_rgba(202,138,4,0.5)]",
          label: "MODERATE RISK",
        };
    }
  };

  const styles = getSeverityStyles(result.severity);

  const getSafetyTips = (disasterType: string) => {
    const type = disasterType.toUpperCase();
    if (type.includes("FLOOD")) return SAFETY_TIPS.FLOOD;
    if (type.includes("FIRE")) return SAFETY_TIPS.FIRE;
    if (type.includes("EARTHQUAKE")) return SAFETY_TIPS.EARTHQUAKE;
    if (type.includes("ACCIDENT") || type.includes("CRASH")) return SAFETY_TIPS.ACCIDENT;
    if (type.includes("MEDICAL") || type.includes("HEALTH") || type.includes("INJURY")) return SAFETY_TIPS.MEDICAL;
    return null;
  };

  const currentSafetyTips = getSafetyTips(result.disasterType);

  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans selection:bg-red-500/30">
      <header className="p-6 flex items-center justify-between max-w-4xl mx-auto w-full border-b border-zinc-900">
        <Link to="/report" className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors group">
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-bold uppercase tracking-widest text-xs">New Report</span>
        </Link>
        <div className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <span className="text-sm font-black tracking-tighter uppercase">CitizenSOS</span>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 md:py-12 pb-32 md:pb-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-6 md:space-y-8"
        >
          {/* Severity Badge */}
          <div className="flex justify-center">
            <div className={`${styles.bg} ${styles.glow} px-6 py-2.5 rounded-full text-[14px] font-black tracking-widest uppercase text-center`}>
              {styles.label}
            </div>
          </div>

          {/* Immediate Action */}
          <div className="text-center space-y-4">
            <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight leading-tight">
              {result.disasterType} DETECTED
            </h1>
            <div className="w-full bg-white/5 border border-white/10 p-4 md:p-6 rounded-2xl">
              <p className="text-lg md:text-2xl font-bold text-white leading-relaxed">
                Immediate Action: <span className={styles.text}>{result.instructions[0]}</span>
              </p>
            </div>
          </div>

          {/* Survival Guide */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 md:p-8 space-y-6">
            <h3 className="text-lg md:text-xl font-black flex items-center gap-2 uppercase tracking-tight">
              <ShieldCheck className={`w-6 h-6 ${styles.text}`} />
              3-Step Survival Guide
            </h3>
            <div className="space-y-6">
              {result.instructions.slice(0, 3).map((step, i) => (
                <div key={i} className="flex gap-4 md:gap-6 items-start">
                  <div className={`w-10 h-10 rounded-xl ${styles.bg} flex items-center justify-center flex-shrink-0 font-black text-xl`}>
                    {i + 1}
                  </div>
                  <p className="text-base md:text-lg text-zinc-200 font-medium leading-relaxed pt-1">
                    {step}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Safety Guide Accordion */}
          {currentSafetyTips && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">
              <button
                onClick={() => setIsGuideOpen(!isGuideOpen)}
                className="w-full p-6 md:p-8 flex items-center justify-between hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Shield className={`w-6 h-6 ${styles.text}`} />
                  <h3 className="text-lg md:text-xl font-black uppercase tracking-tight">Safety Steps</h3>
                </div>
                {isGuideOpen ? <ChevronUp className="w-6 h-6 text-zinc-500" /> : <ChevronDown className="w-6 h-6 text-zinc-500" />}
              </button>
              <AnimatePresence>
                {isGuideOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                  >
                    <div className="px-6 md:px-8 pb-6 md:pb-8 pt-2 border-t border-zinc-800/50">
                      <p className="text-zinc-500 text-[14px] font-black uppercase tracking-widest mb-6">Prevention Tips</p>
                      <ul className="space-y-4">
                        {currentSafetyTips.map((tip, i) => (
                          <li key={i} className="flex gap-4 items-start text-zinc-300 text-[14px] md:text-base leading-relaxed">
                            <div className={`w-1.5 h-1.5 rounded-full ${styles.bg} mt-2.5 flex-shrink-0`} />
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Emergency Contact - Sticky on Mobile */}
          <div className="fixed bottom-0 left-0 right-0 p-4 bg-zinc-950/80 backdrop-blur-lg border-t border-zinc-900 md:relative md:p-8 md:bg-red-600/10 md:border-red-600/30 md:rounded-3xl md:flex md:flex-row md:items-center md:justify-between md:gap-6 z-20">
            <div className="hidden md:flex items-center gap-4">
              <div className="bg-red-600 p-3 rounded-2xl">
                <Phone className="w-8 h-8 text-white" />
              </div>
              <div>
                <h4 className="font-black uppercase tracking-tight text-xl">Emergency Services</h4>
                <p className="text-zinc-400">Authorities have been notified</p>
              </div>
            </div>
            <a
              href="tel:112"
              className="w-full md:w-auto bg-red-600 hover:bg-red-700 text-white font-black h-14 md:h-16 px-8 rounded-2xl text-xl md:text-2xl flex items-center justify-center gap-3 transition-all active:scale-95 shadow-lg"
            >
              <Phone className="w-6 h-6 md:hidden" />
              CALL 112
            </a>
          </div>

          {/* Reassuring Message */}
          <div className="text-center py-8">
            <div className="inline-flex items-center gap-2 text-zinc-500 mb-4">
              <span className="text-[14px] font-bold uppercase tracking-widest">Safety Status: Active Monitoring</span>
            </div>
            <p className="text-zinc-400 text-base md:text-lg italic max-w-md mx-auto leading-relaxed">
              "Stay calm. Help is on the way. Follow the steps above and keep your device charged."
            </p>
          </div>
        </motion.div>
      </main>

      <footer className="p-8 text-center border-t border-zinc-900">
        <p className="text-zinc-500 font-medium">
          CitizenSOS AI Analysis • <span className="text-zinc-400">Real-time Response</span>
        </p>
      </footer>
    </div>
  );
}

