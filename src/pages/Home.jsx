import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function Home() {
    const [name, setName] = useState('');
    const navigate = useNavigate();

    const handleStart = (e) => {
        e.preventDefault();
        if (name.trim()) {
            localStorage.setItem('dope_username', name);
            navigate('/assessment');
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md w-full text-center space-y-8"
        >
            <div className="space-y-2">
                <h1 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-acid to-electric drop-shadow-[0_0_15px_#ccff0080]">
                    DOPE
                </h1>
                <p className="text-slate-300 text-xl font-medium tracking-wide">
                    Discover your inner bird type.
                </p>
            </div>

            <form onSubmit={handleStart} className="space-y-8 card-glass p-10 shadow-2xl">
                <div className="space-y-3 text-left">
                    <label htmlFor="name" className="text-sm font-bold text-acid ml-1 uppercase tracking-widest">
                        Enter your name
                    </label>
                    <input
                        type="text"
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="YOUR NAME"
                        className="w-full px-6 py-4 bg-black/40 border-2 border-white/10 rounded-2xl focus:border-acid focus:shadow-[0_0_15px_#ccff004d] outline-none transition-all text-white text-lg font-bold placeholder-white/20"
                        required
                    />
                </div>

                <button
                    type="submit"
                    disabled={!name.trim()}
                    className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                >
                    START TEST
                </button>
            </form>
        </motion.div>
    );
}
