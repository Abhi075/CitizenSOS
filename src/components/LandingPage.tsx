import { AlertCircle, Mic, Bot, Compass, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col font-sans selection:bg-red-500/30">
      {/* Header */}
      <header className="p-6 flex items-center justify-between max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="bg-red-600 p-1.5 rounded-lg">
            <AlertCircle className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-black tracking-tighter uppercase">CitizenSOS</span>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 text-center max-w-4xl mx-auto w-full py-8 md:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl md:text-7xl font-black tracking-tight mb-4 leading-[1.1] md:leading-[0.9]">
            Your AI guide in <br />
            <span className="text-red-600">any emergency</span>
          </h1>
          <p className="text-zinc-400 text-base md:text-xl max-w-xl mx-auto mb-8 md:mb-12 leading-relaxed">
            Instant disaster identification and guided safety steps when every second counts.
          </p>
        </motion.div>

        {/* How it works */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8 w-full mb-12 md:mb-16">
          {[
            {
              icon: <Mic className="w-8 h-8 text-red-600" />,
              title: "Describe your emergency",
              desc: "Speak, type, or upload a photo of what's happening.",
            },
            {
              icon: <Bot className="w-8 h-8 text-red-600" />,
              title: "AI understands instantly",
              desc: "Identifies disaster type and severity in real-time.",
            },
            {
              icon: <Compass className="w-8 h-8 text-red-600" />,
              title: "Get guided to safety",
              desc: "Clear steps + emergency contacts tailored to you.",
            },
          ].map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl text-left hover:border-red-600/50 transition-colors"
            >
              <div className="mb-4">{step.icon}</div>
              <h3 className="text-lg md:text-xl font-bold mb-2">{step.title}</h3>
              <p className="text-zinc-400 text-sm md:text-base leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </section>

        {/* Actions */}
        <div className="flex flex-col items-center gap-6 w-full max-w-sm px-4 md:px-0">
          <Link
            to="/report"
            className="w-full bg-red-600 hover:bg-red-700 text-white font-black h-14 md:h-16 rounded-2xl text-lg md:text-xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-[0_0_40px_-10px_rgba(220,38,38,0.5)]"
          >
            REPORT EMERGENCY
            <ArrowRight className="w-6 h-6" />
          </Link>
          <Link
            to="/dashboard"
            className="text-zinc-500 hover:text-zinc-300 font-bold transition-colors uppercase tracking-widest text-[14px]"
          >
            View Dashboard (Admin)
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-8 text-center border-t border-zinc-900">
        <p className="text-zinc-500 font-medium">
          In immediate danger? <span className="text-red-600 font-bold">Call 112 right now</span>
        </p>
      </footer>
    </div>
  );
}
