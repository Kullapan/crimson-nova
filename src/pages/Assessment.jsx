import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { questions } from '../data/questions';
import { ChevronRight } from 'lucide-react';

export default function Assessment() {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState({});
    const navigate = useNavigate();

    const shuffledQuestions = useMemo(() => {
        return [...questions].sort(() => Math.random() - 0.5);
    }, []);

    const currentQuestion = shuffledQuestions[currentQuestionIndex];
    const totalQuestions = questions.length;
    const progress = ((currentQuestionIndex + 1) / totalQuestions) * 100;

    const shuffledChoices = useMemo(() => {
        return [...currentQuestion.choices].sort(() => Math.random() - 0.5);
    }, [currentQuestion]);

    const handleAnswer = (type) => {
        const newAnswers = { ...answers, [currentQuestion.id]: type };
        setAnswers(newAnswers);

        // Auto-advance after a short delay for visual feedback
        setTimeout(() => {
            if (currentQuestionIndex < totalQuestions - 1) {
                setCurrentQuestionIndex(prev => prev + 1);
            } else {
                localStorage.setItem('dope_answers', JSON.stringify(newAnswers));
                navigate('/result');
            }
        }, 400);
    };

    const handleNext = () => {
        if (currentQuestionIndex < totalQuestions - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
        } else {
            localStorage.setItem('dope_answers', JSON.stringify(answers));
            navigate('/result');
        }
    };

    const handleBack = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(prev => prev - 1);
        }
    };

    const currentAnswer = answers[currentQuestion.id];

    return (
        <div className="max-w-2xl w-full space-y-8">
            {/* Progress Bar */}
            <div className="w-full bg-white/5 rounded-full h-3 mb-8 overflow-hidden border border-white/10">
                <motion.div
                    className="bg-acid h-full rounded-full shadow-[0_0_10px_#ccff0080]"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5 }}
                />
            </div>

            <AnimatePresence mode='wait'>
                <motion.div
                    key={currentQuestion.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-8"
                >
                    <div className="space-y-4">
                        <span className="text-electric font-bold tracking-widest text-sm uppercase">
                            Question {currentQuestionIndex + 1} / {totalQuestions}
                        </span>
                        <h2 className="text-3xl md:text-4xl font-black text-white leading-tight">
                            {currentQuestion.text}
                        </h2>
                    </div>

                    <div className="grid gap-4">
                        {shuffledChoices.map((choice, index) => {
                            const isSelected = currentAnswer === choice.type;
                            return (
                                <button
                                    key={index}
                                    onClick={() => handleAnswer(choice.type)}
                                    className={`group relative p-6 text-left border-2 rounded-2xl transition-all active:scale-[0.99]
                                        ${isSelected
                                            ? 'bg-acid/10 border-acid shadow-[0_0_20px_#ccff0033]'
                                            : 'bg-surface/40 border-white/5 hover:border-acid hover:bg-surface/80 hover:shadow-[0_0_20px_#ccff001a]'
                                        }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <span className={`text-lg font-medium transition-colors ${isSelected ? 'text-white' : 'text-slate-200 group-hover:text-white'}`}>
                                            {choice.label}
                                        </span>
                                        {isSelected && (
                                            <motion.div
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1 }}
                                                className="w-6 h-6 bg-acid rounded-full flex items-center justify-center"
                                            >
                                                <ChevronRight className="w-4 h-4 text-black" />
                                            </motion.div>
                                        )}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </motion.div>
            </AnimatePresence>

            {/* Navigation Buttons */}
            <div className="flex justify-between gap-4 pt-4">
                <button
                    onClick={handleBack}
                    disabled={currentQuestionIndex === 0}
                    className={`px-6 py-3 rounded-xl font-bold border-2 border-white/10 transition-all
                        ${currentQuestionIndex === 0
                            ? 'opacity-0 pointer-events-none'
                            : 'text-slate-300 hover:text-white hover:border-white/30 hover:bg-white/5'
                        }`}
                >
                    Back
                </button>
                <button
                    onClick={handleNext}
                    disabled={!currentAnswer}
                    className={`px-8 py-3 rounded-xl font-bold text-black transition-all shadow-[0_0_20px_#ccff004d]
                        ${!currentAnswer
                            ? 'bg-slate-700 text-slate-400 cursor-not-allowed shadow-none'
                            : 'bg-acid hover:bg-white hover:scale-105 active:scale-95'
                        }`}
                >
                    {currentQuestionIndex === totalQuestions - 1 ? 'Finish' : 'Next'}
                </button>
            </div>
        </div>
    );
}
