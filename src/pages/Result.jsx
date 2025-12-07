import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import { calculateDOPE, getDominantType } from '../lib/dopeLogic';
import { descriptions } from '../data/descriptions';
import { saveResult } from '../lib/firebase';

export default function Result() {
    const [result, setResult] = useState(null);
    const navigate = useNavigate();
    const hasSaved = React.useRef(false);

    useEffect(() => {
        const answersStr = localStorage.getItem('dope_answers');
        if (!answersStr) {
            navigate('/');
            return;
        }

        // Prevent double saving in Strict Mode
        if (hasSaved.current) return;
        hasSaved.current = true;

        const answers = JSON.parse(answersStr);
        const scores = calculateDOPE(answers);
        const { primary, secondary } = getDominantType(scores);

        setResult({ scores, primary, secondary });

        saveResult({
            name: localStorage.getItem('dope_username') || "Anonymous",
            scores,
            primary,
            secondary,
            answers
        }).then(id => {
            if (!id) {
                alert("Failed to save result! Please check if your Firestore Database is created and Rules allow public access.");
            }
        });
    }, [navigate]);

    if (!result) return null;

    const { scores, primary } = result;
    const description = descriptions[primary];

    const data = [
        { subject: 'Dove', A: scores.Dove, fullMark: 20 },
        { subject: 'Owl', A: scores.Owl, fullMark: 20 },
        { subject: 'Peacock', A: scores.Peacock, fullMark: 20 },
        { subject: 'Eagle', A: scores.Eagle, fullMark: 20 },
    ];

    return (
        <div className="max-w-5xl w-full space-y-12 py-6">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center space-y-6"
            >
                <h2 className="text-2xl text-slate-400 font-medium">You are a</h2>

                <div className="relative w-56 h-56 mx-auto group">
                    <div className="absolute inset-0 bg-gradient-to-r from-electric to-acid rounded-full blur-3xl opacity-40 animate-pulse group-hover:opacity-60 transition-opacity" />
                    <img
                        src={description.image}
                        alt={description.title}
                        className="relative w-full h-full object-cover rounded-full border-4 border-white/10 shadow-2xl group-hover:scale-105 transition-transform duration-500"
                    />
                </div>

                <h1 className="text-6xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-electric via-white to-acid drop-shadow-lg">
                    {description.title}
                </h1>
                <p className="text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed font-medium">
                    {description.traits}
                </p>
            </motion.div>

            <div className="grid lg:grid-cols-2 gap-8 items-start">
                {/* Chart */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="h-[400px] w-full card-glass p-6"
                >
                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
                            <PolarGrid stroke="rgba(255,255,255,0.1)" />
                            <PolarAngleAxis dataKey="subject" tick={{ fill: '#fff', fontSize: 14, fontWeight: 'bold' }} />
                            <PolarRadiusAxis angle={30} domain={[0, 20]} tick={false} axisLine={false} />
                            <Radar
                                name="Personality"
                                dataKey="A"
                                stroke="#ccff00"
                                strokeWidth={4}
                                fill="#ccff00"
                                fillOpacity={0.2}
                            />
                        </RadarChart>
                    </ResponsiveContainer>
                </motion.div>

                {/* Details */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    className="space-y-6"
                >
                    <div className="card-glass p-8 hover:border-acid/30 transition-colors">
                        <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                            <span className="text-acid text-3xl">✨</span> {description.strengthsTitle}
                        </h3>
                        <div className="flex flex-wrap gap-3">
                            {description.strengths.map(s => (
                                <span key={s} className="px-4 py-2 bg-acid/10 text-acid rounded-xl text-sm font-bold border border-acid/20">
                                    {s}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="card-glass p-8 hover:border-hot-pink/30 transition-colors">
                        <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                            <span className="text-hot-pink text-3xl">⚡</span> {description.weaknessesTitle}
                        </h3>
                        <div className="flex flex-wrap gap-3">
                            {description.weaknesses.map(w => (
                                <span key={w} className="px-4 py-2 bg-hot-pink/10 text-hot-pink rounded-xl text-sm font-bold border border-hot-pink/20">
                                    {w}
                                </span>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-4 pt-8">
                <button
                    onClick={() => navigate('/')}
                    className="px-8 py-4 bg-white/5 hover:bg-white/10 text-white font-bold rounded-full border border-white/10 transition-all hover:scale-105"
                >
                    RETAKE TEST
                </button>
                <button
                    onClick={() => navigate('/dashboard')}
                    className="btn-primary"
                >
                    VIEW DASHBOARD
                </button>
            </div>
        </div>
    );
}
