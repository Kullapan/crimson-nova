import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { getTeamStats, getAllResults, clearAllResults } from '../lib/firebase';
import { Trash2, X, AlertTriangle, BarChart2 } from 'lucide-react';

export default function Dashboard() {
    const navigate = useNavigate();
    const [data, setData] = useState([]);
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showClearModal, setShowClearModal] = useState(false);
    const [selectedResult, setSelectedResult] = useState(null);
    const [password, setPassword] = useState('');
    const [clearError, setClearError] = useState('');

    const fetchData = async () => {
        setLoading(true);
        try {
            const stats = await getTeamStats();
            setData(stats);
            const allResults = await getAllResults();
            setResults(allResults);
        } catch (e) {
            console.error("Dashboard error:", e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleClearData = async () => {
        if (password === 'Clear@ll') {
            const success = await clearAllResults();
            if (success) {
                setShowClearModal(false);
                setPassword('');
                fetchData(); // Refresh data
            } else {
                setClearError('Failed to clear data from Firebase.');
            }
        } else {
            setClearError('Incorrect password.');
        }
    };

    const getGraphData = (scores) => [
        { subject: 'Dove', A: scores?.Dove || 0, fullMark: 20 },
        { subject: 'Owl', A: scores?.Owl || 0, fullMark: 20 },
        { subject: 'Peacock', A: scores?.Peacock || 0, fullMark: 20 },
        { subject: 'Eagle', A: scores?.Eagle || 0, fullMark: 20 },
    ];

    if (loading) {
        return <div className="text-white">Loading...</div>;
    }

    return (
        <div className="max-w-6xl w-full space-y-8 py-6 px-4 md:px-6">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center space-y-4"
            >
                <h1 className="text-3xl md:text-5xl font-black text-white">Team Dashboard</h1>
                <p className="text-slate-400 text-base md:text-lg">Overview of personality types in your organization</p>
            </motion.div>

            <div className="grid lg:grid-cols-2 gap-6 md:gap-8">
                {/* Chart */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="card-glass p-6 md:p-8 h-[350px] md:h-[400px]"
                >
                    <h3 className="text-xl md:text-2xl font-bold text-white mb-4 md:mb-6">Distribution</h3>
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={100}
                                paddingAngle={5}
                                dataKey="value"
                                stroke="none"
                            >
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{ backgroundColor: '#000', borderColor: '#333', color: '#fff', borderRadius: '12px' }}
                                itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                            />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </motion.div>

                {/* Stats */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    className="space-y-6"
                >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {data.map((item) => (
                            <div key={item.name} className="card-glass p-6 flex flex-col justify-between hover:bg-white/5 transition-colors">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="w-4 h-4 rounded-full shadow-[0_0_10px_currentColor]" style={{ backgroundColor: item.color, color: item.color }} />
                                    <span className="text-slate-300 font-bold">{item.name}</span>
                                </div>
                                <div className="text-4xl font-black text-white">{item.value}</div>
                                <div className="text-sm text-slate-500 font-medium">Members</div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Individual List */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="card-glass overflow-hidden"
            >
                <div className="p-4 md:p-6 border-b border-white/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/5">
                    <h3 className="text-lg md:text-xl font-bold text-white">Individual Reports</h3>
                    <button
                        onClick={() => setShowClearModal(true)}
                        className="w-full sm:w-auto px-4 py-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-xl text-sm font-bold transition-colors flex items-center justify-center gap-2 border border-red-500/20"
                    >
                        <Trash2 className="w-4 h-4" />
                        Clear All Data
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[800px]">
                        <thead className="bg-black/20 text-slate-400 uppercase text-xs font-bold tracking-wider">
                            <tr>
                                <th className="px-6 py-4">Name</th>
                                <th className="px-6 py-4">Type</th>
                                <th className="px-6 py-4 text-center text-red-400">Eagle</th>
                                <th className="px-6 py-4 text-center text-yellow-400">Peacock</th>
                                <th className="px-6 py-4 text-center text-green-400">Dove</th>
                                <th className="px-6 py-4 text-center text-blue-400">Owl</th>
                                <th className="px-6 py-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {results.map((result) => (
                                <tr key={result.id} className="hover:bg-white/5 transition-colors">
                                    <td className="px-6 py-4 text-white font-bold">{result.name}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide border whitespace-nowrap
                                            ${result.primary === 'Eagle' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                                                result.primary === 'Peacock' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                                                    result.primary === 'Dove' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                                                        'bg-blue-500/10 text-blue-400 border-blue-500/20'}`}>
                                            {result.primary}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-center font-mono text-slate-300">{result.scores?.Eagle || 0}</td>
                                    <td className="px-6 py-4 text-center font-mono text-slate-300">{result.scores?.Peacock || 0}</td>
                                    <td className="px-6 py-4 text-center font-mono text-slate-300">{result.scores?.Dove || 0}</td>
                                    <td className="px-6 py-4 text-center font-mono text-slate-300">{result.scores?.Owl || 0}</td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={() => setSelectedResult(result)}
                                            className="p-2 bg-acid/10 text-acid hover:bg-acid/20 rounded-lg transition-colors"
                                            title="View Graph"
                                        >
                                            <BarChart2 className="w-5 h-5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {results.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="px-6 py-12 text-center text-slate-500 font-medium">
                                        No assessments completed yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </motion.div>

            <div className="text-center pb-8">
                <button
                    onClick={() => navigate('/')}
                    className="px-8 py-4 bg-white/5 hover:bg-white/10 text-white font-bold rounded-full border border-white/10 transition-all hover:scale-105"
                >
                    BACK TO HOME
                </button>
            </div>

            {/* Clear Data Modal */}
            <AnimatePresence>
                {showClearModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="bg-[#121212] border border-white/10 rounded-3xl p-6 md:p-8 w-full max-w-md shadow-2xl space-y-6 mx-4"
                        >
                            <div className="flex justify-between items-start">
                                <div className="flex items-center gap-3 text-red-500">
                                    <div className="p-3 bg-red-500/10 rounded-2xl">
                                        <AlertTriangle className="w-6 h-6 md:w-8 md:h-8" />
                                    </div>
                                    <h3 className="text-xl md:text-2xl font-black text-white">Clear All Data?</h3>
                                </div>
                                <button
                                    onClick={() => setShowClearModal(false)}
                                    className="text-slate-500 hover:text-white transition-colors"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="space-y-4">
                                <p className="text-slate-300 text-base md:text-lg">
                                    This action cannot be undone. Please enter the administrator password to confirm.
                                </p>
                                <div className="space-y-2">
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => {
                                            setPassword(e.target.value);
                                            setClearError('');
                                        }}
                                        placeholder="Enter password"
                                        className="w-full px-6 py-4 bg-black/50 border border-white/10 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:border-red-500 transition-colors text-lg"
                                    />
                                    {clearError && (
                                        <p className="text-red-400 text-sm flex items-center gap-2 font-bold">
                                            <AlertTriangle className="w-4 h-4" />
                                            {clearError}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button
                                    onClick={() => setShowClearModal(false)}
                                    className="flex-1 px-6 py-4 bg-white/5 hover:bg-white/10 text-white font-bold rounded-2xl transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleClearData}
                                    className="flex-1 px-6 py-4 bg-red-600 hover:bg-red-500 text-white font-bold rounded-2xl transition-colors shadow-[0_0_20px_#dc262666]"
                                >
                                    Confirm Clear
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Graph Modal */}
            <AnimatePresence>
                {selectedResult && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="bg-[#121212] border border-white/10 rounded-3xl p-6 md:p-8 w-full max-w-lg shadow-2xl space-y-6 mx-4"
                        >
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="text-2xl md:text-3xl font-black text-white">{selectedResult.name}</h3>
                                    <p className="text-acid font-bold uppercase tracking-wider text-sm md:text-base">{selectedResult.primary} Personality</p>
                                </div>
                                <button
                                    onClick={() => setSelectedResult(null)}
                                    className="text-slate-500 hover:text-white transition-colors"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="h-[250px] md:h-[300px] w-full bg-white/5 rounded-2xl p-4">
                                <ResponsiveContainer width="100%" height="100%">
                                    <RadarChart cx="50%" cy="50%" outerRadius="70%" data={getGraphData(selectedResult.scores)}>
                                        <PolarGrid stroke="rgba(255,255,255,0.1)" />
                                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#fff', fontSize: 12, fontWeight: 'bold' }} />
                                        <PolarRadiusAxis angle={30} domain={[0, 20]} tick={false} axisLine={false} />
                                        <Radar
                                            name="Personality"
                                            dataKey="A"
                                            stroke="#ccff00"
                                            strokeWidth={3}
                                            fill="#ccff00"
                                            fillOpacity={0.3}
                                        />
                                    </RadarChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                                <div className="p-3 bg-red-500/10 rounded-xl border border-red-500/20">
                                    <div className="text-xs text-red-400 font-bold uppercase">Eagle</div>
                                    <div className="text-xl font-black text-white">{selectedResult.scores?.Eagle || 0}</div>
                                </div>
                                <div className="p-3 bg-yellow-500/10 rounded-xl border border-yellow-500/20">
                                    <div className="text-xs text-yellow-400 font-bold uppercase">Peacock</div>
                                    <div className="text-xl font-black text-white">{selectedResult.scores?.Peacock || 0}</div>
                                </div>
                                <div className="p-3 bg-green-500/10 rounded-xl border border-green-500/20">
                                    <div className="text-xs text-green-400 font-bold uppercase">Dove</div>
                                    <div className="text-xl font-black text-white">{selectedResult.scores?.Dove || 0}</div>
                                </div>
                                <div className="p-3 bg-blue-500/10 rounded-xl border border-blue-500/20">
                                    <div className="text-xs text-blue-400 font-bold uppercase">Owl</div>
                                    <div className="text-xl font-black text-white">{selectedResult.scores?.Owl || 0}</div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
