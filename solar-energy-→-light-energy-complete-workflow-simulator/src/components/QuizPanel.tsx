import { useState } from "react";
import { 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  ArrowRight, 
  RotateCcw, 
  Trophy,
  Award,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { QUIZ_QUESTIONS } from "../data";

interface QuizPanelProps {
  onScoreChange: (score: number) => void;
}

export default function QuizPanel({ onScoreChange }: QuizPanelProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const currentQuestion = QUIZ_QUESTIONS[currentIdx];

  const handleOptionClick = (index: number) => {
    if (isSubmitted) return;
    setSelectedOpt(index);
  };

  const handleAnswerSubmit = () => {
    if (selectedOpt === null || isSubmitted) return;
    
    setIsSubmitted(true);
    const isCorrect = selectedOpt === currentQuestion.correctIndex;
    
    if (isCorrect) {
      const newScore = score + 20;
      setScore(newScore);
      onScoreChange(newScore);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < QUIZ_QUESTIONS.length) {
      setCurrentIdx(currentIdx + 1);
      setSelectedOpt(null);
      setIsSubmitted(false);
    } else {
      setQuizFinished(true);
    }
  };

  const handleResetQuiz = () => {
    setCurrentIdx(0);
    setSelectedOpt(null);
    setIsSubmitted(false);
    setScore(0);
    onScoreChange(0);
    setQuizFinished(false);
  };

  return (
    <div 
      id="quiz-component-card"
      className="rounded-2xl bg-white/20 dark:bg-white/5 border border-zinc-200/50 dark:border-white/10 backdrop-blur-xl p-5 sm:p-6 shadow-md transition-all duration-300"
    >
      <AnimatePresence mode="wait">
        {quizFinished ? (
          // Quiz results summary screen
          <motion.div
            key="finished-view"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="text-center py-6 flex flex-col items-center justify-center space-y-4"
          >
            <div className="w-16 h-16 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center border border-amber-500/20 shadow-inner animate-bounce">
              <Trophy className="w-8 h-8" />
            </div>
            
            <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">
              Thermodynamics Quiz Completed!
            </h3>
            
            <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm leading-relaxed">
              Congratulations! You finished the training. You earned a cumulative certificate of basic mechanical electricity yield.
            </p>

            <div className="bg-zinc-500/5 dark:bg-zinc-950/20 px-6 py-4 rounded-xl border border-zinc-200/30 dark:border-zinc-800/30 flex items-center space-x-4">
              <div className="text-left">
                <span className="text-[10px] font-mono text-zinc-400 block uppercase tracking-wider">Final Achievement</span>
                <span className="text-2xl font-black font-mono text-indigo-500 dark:text-indigo-400">{score} / 100 points</span>
              </div>
              <div className="h-10 w-[1px] bg-zinc-200 dark:bg-zinc-800" />
              <div className="text-left">
                <span className="text-[10px] font-mono text-zinc-400 block uppercase tracking-wider">Rank Level</span>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 border border-emerald-500/20 flex items-center mt-0.5">
                  <Award className="w-3 h-3 mr-1" />
                  {score >= 80 ? "Conversion Sage" : score >= 60 ? "Energy Engineer" : "Novice Dynamo"}
                </span>
              </div>
            </div>

            <button
              id="quiz-restart-btn"
              onClick={handleResetQuiz}
              className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white font-semibold text-sm transition-all duration-200 cursor-pointer shadow-md shadow-indigo-500/20"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retry Training</span>
            </button>
          </motion.div>
        ) : (
          // Active question screen
          <motion.div
            key="question-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col space-y-4"
          >
            {/* Question Card Header */}
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200/50 dark:border-zinc-800/50">
              <span className="text-xs font-mono font-bold text-indigo-500 dark:text-indigo-400 flex items-center space-x-1">
                <HelpCircle className="w-4 h-4" />
                <span>QUICK TRIVIA GAME</span>
              </span>
              <span className="text-xs font-mono text-zinc-500">
                Question {currentIdx + 1} of {QUIZ_QUESTIONS.length}
              </span>
            </div>

            {/* Progress Micro-bar */}
            <div className="w-full bg-zinc-200 dark:bg-zinc-800/60 h-1.5 rounded-full overflow-hidden">
              <div 
                className="h-full bg-indigo-500 transition-all duration-300"
                style={{ width: `${((currentIdx + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
              />
            </div>

            {/* Question Text */}
            <h4 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-start gap-1">
              <span>{currentQuestion.question}</span>
            </h4>

            {/* Answer Options list */}
            <div className="space-y-2 mt-4">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedOpt === idx;
                const isCorrectOpt = idx === currentQuestion.correctIndex;
                
                let optionStyle = "bg-white/40 dark:bg-zinc-900/30 border-zinc-200/50 dark:border-zinc-800/50 hover:bg-white/70 dark:hover:bg-zinc-900/50";
                
                if (isSubmitted) {
                  if (isCorrectOpt) {
                    optionStyle = "bg-emerald-500/10 border-emerald-500/50 text-emerald-700 dark:text-emerald-400";
                  } else if (isSelected) {
                    optionStyle = "bg-rose-500/10 border-rose-500/50 text-rose-700 dark:text-rose-400";
                  } else {
                    optionStyle = "bg-transparent border-zinc-200/30 dark:border-zinc-800/30 opacity-50";
                  }
                } else if (isSelected) {
                  optionStyle = "bg-indigo-500/15 border-indigo-500 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400";
                }

                return (
                  <button
                    key={idx}
                    id={`quiz-option-${idx}`}
                    onClick={() => handleOptionClick(idx)}
                    disabled={isSubmitted}
                    className={`
                      w-full p-3.5 rounded-xl border text-left text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer flex items-center justify-between
                      ${optionStyle}
                    `}
                  >
                    <span>{opt}</span>
                    {isSubmitted && isCorrectOpt && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 ml-2" />
                    )}
                    {isSubmitted && isSelected && !isCorrectOpt && (
                      <XCircle className="w-4 h-4 text-rose-500 shrink-0 ml-2" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Action buttons footer */}
            <div className="flex items-center justify-end space-x-3 pt-3">
              {!isSubmitted ? (
                <button
                  id="quiz-submit-btn"
                  onClick={handleAnswerSubmit}
                  disabled={selectedOpt === null}
                  className={`
                    flex items-center space-x-1.5 px-4.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer shadow-sm
                    ${selectedOpt !== null 
                      ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-500/25" 
                      : "bg-zinc-100 dark:bg-zinc-900 text-zinc-400 cursor-not-allowed border border-zinc-200/50 dark:border-zinc-800/50"
                    }
                  `}
                >
                  <span>Submit Answer</span>
                </button>
              ) : (
                <button
                  id="quiz-next-btn"
                  onClick={handleNext}
                  className="flex items-center space-x-1.5 px-4.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm transition-all duration-200 cursor-pointer shadow shadow-indigo-500/25"
                >
                  <span>
                    {currentIdx + 1 === QUIZ_QUESTIONS.length ? "Finish Quiz" : "Next Question"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Explanation box on submit */}
            <AnimatePresence>
              {isSubmitted && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-3 p-3.5 rounded-xl bg-slate-500/5 dark:bg-zinc-950/25 border border-zinc-200/30 dark:border-zinc-800/40 text-xs text-zinc-600 dark:text-zinc-300 space-y-1"
                >
                  <p className="font-bold flex items-center space-x-1">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Scientific Fact Explanation:</span>
                  </p>
                  <p className="leading-relaxed leading-normal">{currentQuestion.explanation}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
