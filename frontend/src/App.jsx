import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, useScroll, useTransform, useSpring, useInView, AnimatePresence } from 'framer-motion';
import Webcam from 'react-webcam';
import axios from 'axios';
import {
    Hand,
    Zap,
    Globe,
    Shield,
    Camera,
    Cpu,
    ArrowRight,
    Github,
    Twitter,
    ChevronDown,
    Activity,
    Maximize2,
    RefreshCw
} from 'lucide-react';

const API_URL = 'http://localhost:8000';

const Navbar = () => {
    return (
        <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 bg-white/5 backdrop-blur-md border-b border-white/10">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
                    <Hand className="text-white w-5 h-5" />
                </div>
                <span className="font-bold text-xl tracking-tight text-white">SignSense</span>
            </div>
            <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white/70">
                <a href="#features" className="hover:text-emerald-400 transition-colors">Features</a>
                <a href="#demo" className="hover:text-emerald-400 transition-colors">Live Demo</a>
            </div>
            <button className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-semibold rounded-full transition-all transform hover:scale-105 active:scale-95">
                Get Started
            </button>
        </nav>
    );
};

const FeatureCard = ({ icon: Icon, title, description, delay }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
            transition={{ duration: 0.6, delay }}
            className="p-8 rounded-3xl bg-zinc-900 border border-white/5 hover:border-emerald-500/30 transition-colors group"
        >
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-6 group-hover:bg-emerald-500/20 transition-colors">
                <Icon className="text-emerald-500 w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
            <p className="text-zinc-400 leading-relaxed">{description}</p>
        </motion.div>
    );
};

export default function App() {
    const { scrollYProgress } = useScroll();
    const scale = useTransform(scrollYProgress, [0, 0.2], [1, 0.95]);
    const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
    const springScroll = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

    // Prediction Logic
    const webcamRef = useRef(null);
    const [prediction, setPrediction] = useState('WAITING...');
    const [isEngineActive, setIsEngineActive] = useState(false);
    const [fingers, setFingers] = useState([0, 0, 0, 0, 0]);
    const [latency, setLatency] = useState(0);

    const capture = useCallback(async () => {
        if (!isEngineActive || !webcamRef.current) return;

        const imageSrc = webcamRef.current.getScreenshot();
        if (!imageSrc) return;

        const startTime = Date.now();
        try {
            const fetchResponse = await fetch(imageSrc);
            const blob = await fetchResponse.blob();

            const formData = new FormData();
            formData.append('file', blob, 'screenshot.jpg');

            const response = await axios.post(`${API_URL}/predict`, formData);

            if (response.data) {
                setPrediction(response.data.prediction.toUpperCase());
                if (response.data.fingers_status) {
                    setFingers(response.data.fingers_status);
                }
                setLatency(Date.now() - startTime);
            }
        } catch (error) {
            console.error('Error predicting:', error);
            setPrediction('OFFLINE');
        }
    }, [isEngineActive]);

    useEffect(() => {
        let interval;
        if (isEngineActive) {
            interval = setInterval(() => {
                capture();
            }, 400);
        }
        return () => clearInterval(interval);
    }, [isEngineActive, capture]);

    const fingerNames = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'];

    return (
        <div className="min-h-screen bg-black text-white selection:bg-emerald-500 selection:text-black font-sans overflow-x-hidden">
            {/* Progress Bar */}
            <motion.div
                className="fixed top-0 left-0 right-0 h-1 bg-emerald-500 z-[60] origin-left"
                style={{ scaleX: springScroll }}
            />

            <Navbar />

            {/* Hero Section */}
            <section className="relative min-h-screen flex flex-col items-center justify-center px-6 overflow-hidden py-32">
                <div className="absolute inset-0 z-0 text-white/5 pointer-events-none">
                    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/20 rounded-full blur-[120px] animate-pulse" />
                    <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] animate-pulse delay-1000" />
                </div>

                <motion.div
                    style={{ scale, opacity }}
                    className="relative z-10 text-center max-w-4xl"
                >
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-widest mb-8"
                    >
                        <Zap className="w-3 h-3" />
                        AI-POWERED HAND SIGN PREDICTION
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="text-6xl md:text-8xl font-bold tracking-tighter mb-8 leading-[0.9]"
                    >
                        REAL-TIME <span className="text-emerald-500">GESTURE</span> RECOGNITION
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.4 }}
                        className="text-xl text-zinc-400 mb-10 max-w-2xl mx-auto leading-relaxed"
                    >
                        Translate complex hand signals into meaningful predictions instantly. Built with FastAPI and MediaPipe for ultimate precision.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.6 }}
                        className="flex flex-col sm:flex-row items-center justify-center gap-4"
                    >
                        <a href="#demo" className="w-full sm:w-auto px-8 py-4 bg-emerald-500 text-black font-bold rounded-2xl hover:bg-emerald-400 transition-all flex items-center justify-center gap-2 group">
                            Launch Demo <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </a>
                        <button className="w-full sm:w-auto px-8 py-4 bg-zinc-900 text-white font-bold rounded-2xl border border-white/10 hover:bg-zinc-800 transition-all">
                            View Source
                        </button>
                    </motion.div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.5, duration: 1 }}
                    className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-zinc-500"
                >
                    <span className="text-xs uppercase tracking-widest font-bold">Scroll to explore</span>
                    <motion.div
                        animate={{ y: [0, 8, 0] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                    >
                        <ChevronDown className="w-5 h-5" />
                    </motion.div>
                </motion.div>
            </section>

            {/* Features Grid */}
            <section id="features" className="py-32 px-6 max-w-7xl mx-auto">
                <div className="mb-20">
                    <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">HIGH-PERFORMANCE <span className="text-zinc-500">ENGINE.</span></h2>
                    <p className="text-zinc-400 text-lg max-w-xl">Powered by robust backend processing and elegant frontend interfaces.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <FeatureCard
                        icon={Zap}
                        title="FastAPI Backend"
                        description="Highly efficient Python backend handling frame-by-frame processing with MediaPipe integration."
                        delay={0.1}
                    />
                    <FeatureCard
                        icon={Globe}
                        title="Real-time Flow"
                        description="Smooth data transmission from browser to server with immediate predictive feedback."
                        delay={0.2}
                    />
                    <FeatureCard
                        icon={Shield}
                        title="Advanced Scoring"
                        description="Analyzes individual finger joints to calculate precise gesture states for high confidence."
                        delay={0.3}
                    />
                </div>
            </section>

            {/* Interactive Demo Section */}
            <section id="demo" className="py-32 px-6">
                <div className="max-w-6xl mx-auto rounded-[40px] bg-zinc-900 border border-white/5 overflow-hidden relative group shadow-2xl shadow-emerald-500/5">
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent pointer-events-none" />

                    <div className="flex flex-col lg:flex-row h-full">
                        {/* Camera Area */}
                        <div className="flex-1 bg-black relative min-h-[400px]">
                            {isEngineActive ? (
                                <div className="w-full h-full">
                                    <Webcam
                                        audio={false}
                                        ref={webcamRef}
                                        screenshotFormat="image/jpeg"
                                        className="w-full h-full object-contain"
                                        videoConstraints={{
                                            facingMode: "user"
                                        }}
                                    />
                                    <div className="absolute top-6 left-6 flex gap-3">
                                        <div className="px-3 py-1 bg-black/60 backdrop-blur-md rounded-full border border-white/10 flex items-center gap-2 text-xs font-bold text-emerald-500 uppercase tracking-widest">
                                            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                                            Live Stream
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center gap-6 p-12 text-center">
                                    <div className="w-20 h-20 rounded-full bg-zinc-800 flex items-center justify-center border border-white/5">
                                        <Camera className="w-8 h-8 text-zinc-500" />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-bold mb-2">Camera Access Required</h3>
                                        <p className="text-zinc-500 max-w-sm">Grant permission to enable the real-time prediction engine.</p>
                                    </div>
                                    <button
                                        onClick={() => setIsEngineActive(true)}
                                        className="px-8 py-3 bg-emerald-500 text-black font-bold rounded-xl hover:bg-emerald-400 transition-all active:scale-95"
                                    >
                                        Allow Camera
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Analysis Area */}
                        <div className="w-full lg:w-[400px] border-l border-white/5 p-8 flex flex-col">
                            <div className="mb-8">
                                <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold block mb-2">Current Prediction</span>
                                <div className="bg-black/40 rounded-2xl border border-white/10 p-6">
                                    <AnimatePresence mode="wait">
                                        <motion.div
                                            key={prediction}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="text-4xl font-black text-emerald-500 font-mono tracking-tighter"
                                        >
                                            "{prediction}"
                                        </motion.div>
                                    </AnimatePresence>
                                </div>
                            </div>

                            <div className="flex-1 mb-8">
                                <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold block mb-4 text-center border-b border-white/5 pb-2">Finger Analysis</span>
                                <div className="space-y-4">
                                    {fingerNames.map((name, index) => (
                                        <div key={name} className="flex items-center justify-between">
                                            <span className="text-sm text-zinc-400">{name}</span>
                                            <div className="flex items-center gap-3">
                                                <span className={`text-[10px] font-bold uppercase ${fingers[index] ? 'text-emerald-500' : 'text-zinc-600'}`}>
                                                    {fingers[index] ? 'Extended' : 'Folded'}
                                                </span>
                                                <div className="w-16 h-1 bg-zinc-800 rounded-full overflow-hidden">
                                                    <motion.div
                                                        animate={{ width: fingers[index] ? '100%' : '20%' }}
                                                        className={`h-full ${fingers[index] ? 'bg-emerald-500' : 'bg-zinc-700'}`}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center justify-between px-2 text-xs text-zinc-500 font-bold">
                                    <div className="flex items-center gap-2">
                                        <Activity size={14} className="text-emerald-500" />
                                        <span>LATENCY</span>
                                    </div>
                                    <span>{latency}ms</span>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={() => setIsEngineActive(!isEngineActive)}
                                        className="px-4 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-white/10 text-xs font-bold transition-all"
                                    >
                                        {isEngineActive ? 'STOP ENGINE' : 'START ENGINE'}
                                    </button>
                                    <button
                                        onClick={() => {
                                            setPrediction('RESETTING...')
                                            setFingers([0, 0, 0, 0, 0])
                                        }}
                                        className="px-4 py-3 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-xs font-bold hover:bg-emerald-500/20 transition-all flex items-center justify-center gap-2"
                                    >
                                        <RefreshCw size={14} /> RESET
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-20 px-6 border-t border-white/5">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
                            <Hand className="text-white w-5 h-5" />
                        </div>
                        <span className="font-bold text-xl tracking-tight text-white">SignSense</span>
                    </div>
                    <div className="flex gap-12 text-zinc-500 text-sm font-bold uppercase tracking-widest">
                        <a href="#" className="hover:text-emerald-500 transition-colors">Privacy</a>
                        <a href="#" className="hover:text-emerald-500 transition-colors">Terms</a>
                        <a href="https://github.com" className="hover:text-emerald-500 transition-colors flex items-center gap-2">
                            <Github size={16} /> GitHub
                        </a>
                    </div>
                    <span className="text-zinc-600 text-[10px] font-bold uppercase tracking-widest">© 2026 SIGNSENSE AI.</span>
                </div>
            </footer>
        </div>
    );
}
