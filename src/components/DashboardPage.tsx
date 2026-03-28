import { useState, useEffect } from "react";
import { LayoutDashboard, ArrowLeft, CheckCircle2, Clock, AlertTriangle, ShieldAlert, Info } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";

interface SOSReport {
  id: number;
  input: string;
  disaster_type: string;
  severity: "CRITICAL" | "HIGH" | "MODERATE";
  summary: string;
  timestamp: string;
  status: "active" | "resolved";
}

export default function DashboardPage() {
  const [reports, setReports] = useState<SOSReport[]>([]);
  const [filter, setFilter] = useState<"active" | "resolved">("active");

  useEffect(() => {
    const savedReports = JSON.parse(localStorage.getItem("citizen_sos_reports") || "[]");
    setReports(savedReports);
  }, []);

  const markAsResolved = (id: number) => {
    const updatedReports = reports.map((report) =>
      report.id === id ? { ...report, status: "resolved" as const } : report
    );
    setReports(updatedReports);
    localStorage.setItem("citizen_sos_reports", JSON.stringify(updatedReports));
  };

  const filteredReports = reports.filter((report) => report.status === filter);

  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case "CRITICAL":
        return "bg-red-600 text-white";
      case "HIGH":
        return "bg-orange-600 text-white";
      case "MODERATE":
        return "bg-yellow-600 text-white";
      default:
        return "bg-zinc-600 text-white";
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "CRITICAL":
        return <ShieldAlert className="w-5 h-5" />;
      case "HIGH":
        return <AlertTriangle className="w-5 h-5" />;
      case "MODERATE":
        return <Info className="w-5 h-5" />;
      default:
        return <Info className="w-5 h-5" />;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans selection:bg-red-500/30">
      <header className="p-6 flex items-center justify-between max-w-7xl mx-auto w-full border-b border-zinc-900 sticky top-0 bg-zinc-950/80 backdrop-blur-md z-10">
        <Link to="/" className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors group">
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-bold uppercase tracking-widest text-xs text-zinc-500">Exit Dashboard</span>
        </Link>
        <div className="flex items-center gap-2">
          <LayoutDashboard className="w-5 h-5 text-red-600" />
          <span className="text-sm font-black tracking-tighter uppercase">CitizenSOS Admin</span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 md:py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 md:mb-12">
          <div>
            <h1 className="text-3xl md:text-4xl font-black mb-2 uppercase tracking-tight leading-tight">Emergency Dashboard</h1>
            <p className="text-zinc-400 text-[14px] md:text-base leading-relaxed">Real-time monitoring and coordination of reported disasters.</p>
          </div>
          
          {/* Filter Tabs */}
          <div className="flex bg-zinc-900 p-1 rounded-xl border border-zinc-800 w-full md:w-auto overflow-x-auto">
            <button
              onClick={() => setFilter("active")}
              className={`flex-1 md:flex-none px-4 md:px-6 h-11 md:h-12 rounded-lg font-bold text-[14px] transition-all whitespace-nowrap ${
                filter === "active" ? "bg-red-600 text-white shadow-lg" : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              ACTIVE ({reports.filter(r => r.status === 'active').length})
            </button>
            <button
              onClick={() => setFilter("resolved")}
              className={`flex-1 md:flex-none px-4 md:px-6 h-11 md:h-12 rounded-lg font-bold text-[14px] transition-all whitespace-nowrap ${
                filter === "resolved" ? "bg-zinc-700 text-white shadow-lg" : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              RESOLVED ({reports.filter(r => r.status === 'resolved').length})
            </button>
          </div>
        </div>

        {/* Reports List */}
        <div className="grid grid-cols-1 gap-4 md:gap-6">
          <AnimatePresence mode="popLayout">
            {filteredReports.length > 0 ? (
              filteredReports.map((report) => (
                <motion.div
                  key={report.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 md:p-8 flex flex-col md:flex-row gap-6 hover:border-zinc-700 transition-colors group"
                >
                  <div className="flex-1 space-y-4">
                    <div className="flex items-center gap-3 flex-wrap">
                      <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 ${getSeverityStyles(report.severity)}`}>
                        {getSeverityIcon(report.severity)}
                        {report.severity}
                      </div>
                      <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        {report.timestamp}
                      </span>
                    </div>
                    
                    <div>
                      <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight mb-1 leading-tight">{report.disaster_type}</h3>
                      <p className="text-zinc-300 text-base md:text-lg leading-relaxed">{report.summary}</p>
                    </div>

                    <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                      <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest block mb-2">Original Input</span>
                      <p className="text-zinc-500 text-[14px] italic leading-relaxed">"{report.input}"</p>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between items-end gap-4 w-full md:w-auto">
                    {report.status === "active" && (
                      <button
                        onClick={() => markAsResolved(report.id)}
                        className="w-full md:w-auto bg-zinc-800 hover:bg-green-600 text-zinc-400 hover:text-white font-black h-12 px-6 rounded-xl text-[14px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-95 group-hover:bg-zinc-700 group-hover:text-zinc-200"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Mark Resolved
                      </button>
                    )}
                    {report.status === "resolved" && (
                      <div className="w-full md:w-auto text-green-500 flex items-center justify-center gap-2 font-black uppercase tracking-widest text-[14px] bg-green-500/10 h-12 px-4 rounded-lg border border-green-500/20">
                        <CheckCircle2 className="w-4 h-4" />
                        Resolved
                      </div>
                    )}
                  </div>
                </motion.div>
              ))
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20 bg-zinc-900/50 border border-dashed border-zinc-800 rounded-3xl"
              >
                <LayoutDashboard className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                <p className="text-zinc-500 font-bold uppercase tracking-widest text-[14px]">No {filter} reports found</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <footer className="p-8 text-center border-t border-zinc-900 mt-12">
        <p className="text-zinc-500 font-medium">
          CitizenSOS Admin Coordination • <span className="text-zinc-400">Emergency Response Network</span>
        </p>
      </footer>
    </div>
  );
}

