"use client";

import { motion } from "framer-motion";
import { FileText, Clock, AlertTriangle, Download, ActivitySquare, Home, Loader2, Stethoscope, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import api from "@/lib/api";

export default function HistoryPage() {
    const [history, setHistory] = useState<any[]>([]);
    const [appointments, setAppointments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [histRes, appsRes] = await Promise.all([
                    api.get("/user-history"),
                    api.get("/appointments")
                ]);
                setHistory(histRes.data);
                setAppointments(appsRes.data.filter((a: any) => a.status === "completed"));
            } catch (err) {
                console.error("Failed to fetch history", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const combinedTimeline = [
        ...history.map(h => ({ ...h, type: "check" })),
        ...appointments.map(a => ({ ...a, type: "appointment", date: a.dateCreated }))
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[80vh]">
                <Loader2 className="w-12 h-12 text-[#2563eb] animate-spin" />
            </div>
        );
    }

    return (
        <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-8 pb-32">

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-4">
                <Link href="/" className="p-2 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition-all group" title="Back to Home">
                    <Home className="w-5 h-5 text-gray-400 group-hover:text-white" />
                </Link>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight mb-2">Medical History</h1>
                    <p className="text-gray-400">Timeline of your past symptom checks and AI predictions.</p>
                </div>
            </motion.div>

            <div className="space-y-6">
                {combinedTimeline.length === 0 ? (
                    <div className="glass-panel p-12 text-center rounded-3xl">
                        <ActivitySquare className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-400">No medical history found. Start a new diagnosis to see records here.</p>
                        <Link href="/dashboard/symptoms" className="text-[#2563eb] font-bold mt-4 inline-block hover:underline">Start Symptom Check</Link>
                    </div>
                ) : combinedTimeline.map((item, i) => (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        key={i}
                        className="flex gap-6 relative"
                    >
                        {/* Timeline Line */}
                        <div className="hidden md:flex flex-col items-center">
                            <div className={`w-4 h-4 rounded-full ${item.type === 'appointment' ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.8)]' : 'bg-[#2563eb] shadow-[0_0_10px_rgba(37,99,235,0.8)]'} mt-2`} />
                            {i !== combinedTimeline.length - 1 && <div className="w-0.5 h-full bg-white/10 mt-2" />}
                        </div>

                        {item.type === 'check' ? (
                            <div className="glass-panel p-6 rounded-3xl flex-1 border border-white/5 hover:border-[#2563eb]/30 transition-all group relative overflow-hidden">
                                {item.risk_level === "High" && (
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 blur-[40px] pointer-events-none" />
                                )}

                                <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
                                    <div className="flex items-center gap-2 text-gray-400 text-sm">
                                        <Clock className="w-4 h-4" />
                                        <span>{new Date(item.date).toLocaleString()}</span>
                                    </div>
                                    <div className="flex items-center gap-3 mt-4 md:mt-0">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${item.risk_level === 'High' ? 'bg-red-500/20 text-red-500 border-red-500/30' : item.risk_level === 'Medium' ? 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30' : 'bg-green-500/20 text-green-500 border-green-500/30'}`}>
                                            {item.risk_level} Risk
                                        </span>
                                        {item.emergency && <span className="text-xs text-red-500 font-bold bg-red-500/10 px-2 py-1 rounded-full animate-pulse">Emergency</span>}
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <span className="text-sm text-gray-400 uppercase tracking-wider font-bold">Symptoms Reported</span>
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {item.symptoms.map((s: string) => <span key={s} className="px-3 py-1 bg-white/5 rounded-full text-sm font-medium border border-white/5">{s}</span>)}
                                        </div>
                                    </div>

                                    <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div className="flex items-center gap-3">
                                            <ActivitySquare className="w-5 h-5 text-[#00d6ff]" />
                                            <div>
                                                <p className="text-sm text-gray-400">AI Prediction</p>
                                                <p className="text-lg font-bold">{item.predictions[0]?.disease} ({Math.round(item.predictions[0]?.probability * 100)}%)</p>
                                            </div>
                                        </div>
                                        <button className="flex items-center justify-center gap-2 text-sm font-bold bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl transition-all h-full">
                                            <FileText className="w-4 h-4" /> View Full Report
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="glass-panel p-6 rounded-3xl flex-1 border border-white/5 hover:border-green-500/30 transition-all group relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 blur-[40px] pointer-events-none" />
                                
                                <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
                                    <div className="flex items-center gap-2 text-gray-400 text-sm">
                                        <Clock className="w-4 h-4" />
                                        <span>Completed Appointment</span>
                                    </div>
                                    <div className="flex items-center gap-3 mt-4 md:mt-0">
                                        <span className="px-3 py-1 rounded-full text-xs font-bold border bg-green-500/20 text-green-500 border-green-500/30 flex items-center gap-1">
                                            <CheckCircle2 className="w-3 h-3" /> Visit Completed
                                        </span>
                                    </div>
                                </div>

                                <div className="p-5 bg-white/5 rounded-2xl border border-white/5 flex flex-col sm:flex-row items-center gap-6">
                                    <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-green-500 to-[#00d6ff] flex items-center justify-center font-bold text-2xl text-white shadow-lg shrink-0">
                                        {item.doctorName.charAt(0)}
                                    </div>
                                    <div className="text-center sm:text-left">
                                        <h3 className="text-xl font-bold">{item.doctorName}</h3>
                                        <p className="text-[#00d6ff] text-sm font-medium">{item.specialty}</p>
                                        <p className="text-gray-400 text-xs mt-1">{item.hospital}</p>
                                    </div>
                                    <div className="sm:ml-auto text-center sm:text-right">
                                        <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">Scheduled Time</p>
                                        <p className="text-sm font-bold text-white mt-1">{item.appointmentTime}</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </motion.div>
                ))}
            </div>

        </div>
    );
}
