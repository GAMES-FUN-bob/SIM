import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/educationData';
import { computeQuizSummary, gradeQuizAnswer } from '../utils/climateMath';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const InteractiveQuizModule: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [showSummary, setShowSummary] = useState(false);

  const total = QUIZ_QUESTIONS.length;
  const currentQuestion = QUIZ_QUESTIONS[currentIndex];
  const selectedOption = selectedAnswers[currentQuestion.id];
  const hasAnsweredCurrent = selectedOption !== undefined;
  const currentResult = hasAnsweredCurrent
    ? gradeQuizAnswer(currentQuestion.id, selectedOption)
    : null;

  const summary = computeQuizSummary(selectedAnswers);
  const isLastQuestion = currentIndex === total - 1;
  const allAnswered = summary.answeredCount === total;

  const handleSelectOption = (optionIdx: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIdx,
    }));
  };

  const handleNext = () => {
    if (isLastQuestion) {
      setShowSummary(true);
    } else {
      setCurrentIndex((prev) => Math.min(total - 1, prev + 1));
    }
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setCurrentIndex(0);
    setShowSummary(false);
  };

  if (showSummary) {
    return (
      <section
        aria-label="Quiz Summary Screen"
        className="space-y-5"
      >
        {/* Summary Hero Card */}
        <div className="rounded-xl border border-sky-400/30 bg-white dark:bg-[#0B172A] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-sky-600 dark:text-sky-400">
                <Award className="w-4 h-4" />
                <span>Assessment Complete</span>
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white">
                {summary.masteryLabel}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl">
                You answered {summary.correctCount} out of {summary.totalQuestions} Ice Age &amp; paleoclimate questions correctly ({summary.accuracyPct}% accuracy).
              </p>
            </div>

            <div className="flex items-center gap-5 shrink-0 rounded-xl border border-slate-200 dark:border-sky-400/20 bg-slate-50 dark:bg-slate-900/70 px-6 py-4">
              <div className="text-center">
                <div className="font-mono font-bold text-3xl sm:text-4xl text-sky-600 dark:text-sky-300">
                  {summary.accuracyPct}%
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Final Score ({summary.correctCount}/{summary.totalQuestions})
                </div>
              </div>
            </div>
          </div>

          {/* Accuracy Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
              <span>Overall Mastery</span>
              <span>
                {summary.correctCount} / {summary.totalQuestions} Correct
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-sky-500 transition-all duration-500"
                style={{ width: `${summary.accuracyPct}%` }}
              />
            </div>
          </div>

          {/* Topic Breakdown */}
          <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-white">
              Performance by Scientific Topic
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {summary.topicBreakdown.map((item) => {
                const pct = Math.round((item.correct / item.total) * 100);
                return (
                  <div
                    key={item.topic}
                    className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {item.topic}
                      </span>
                      <span className="font-mono text-sky-600 dark:text-sky-300">
                        {item.correct}/{item.total}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          pct === 100 ? 'bg-emerald-500' : pct > 0 ? 'bg-sky-500' : 'bg-rose-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleResetQuiz}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-sky-600 hover:bg-sky-500 text-white transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retake Quiz</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setCurrentIndex(0);
                setShowSummary(false);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <span>Review Questions Step-by-Step</span>
            </button>
          </div>
        </div>

        {/* Full Answer Breakdown */}
        <div className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-5 sm:p-6 space-y-4">
          <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-white">
            Question-by-Question Review
          </h3>
          <div className="space-y-3">
            {QUIZ_QUESTIONS.map((q, idx) => {
              const chosen = selectedAnswers[q.id];
              const isCorrect = chosen === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="text-xs font-mono text-sky-600 dark:text-sky-400">
                        Question {idx + 1} · {q.topic}
                      </div>
                      <div className="font-display font-semibold text-sm text-slate-900 dark:text-white">
                        {q.question}
                      </div>
                    </div>
                    {chosen === undefined ? (
                      <span className="font-mono text-xs text-slate-400 shrink-0">Unanswered</span>
                    ) : isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                        Correct
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400 shrink-0">
                        <XCircle className="w-4 h-4" />
                        Incorrect
                      </span>
                    )}
                  </div>

                  <div className="text-xs space-y-1 text-slate-600 dark:text-slate-300">
                    {chosen !== undefined && !isCorrect && (
                      <p className="text-rose-700 dark:text-rose-300">
                        <strong>Your Answer:</strong> {q.options[chosen]}
                      </p>
                    )}
                    <p className="text-emerald-700 dark:text-emerald-300">
                      <strong>Correct Answer:</strong> {q.options[q.correctIndex]}
                    </p>
                    <p className="text-slate-600 dark:text-slate-400 pt-0.5">{q.explanation}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Interactive Student Quiz" className="space-y-4">
      {/* Header & Progress Bar */}
      <div className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <GraduationCap className="w-5 h-5 text-sky-500" aria-hidden="true" />
            <div>
              <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                Ice Age Knowledge Check
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select an answer for instant feedback, then advance to complete your assessment.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-sm font-semibold text-sky-600 dark:text-sky-300">
              Score: {summary.correctCount} / {total}
            </span>
            {allAnswered && (
              <button
                type="button"
                onClick={() => setShowSummary(true)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
              >
                View Summary
              </button>
            )}
            {summary.answeredCount > 0 && (
              <button
                type="button"
                onClick={handleResetQuiz}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Question Navigator & Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
            <span>
              Question {currentIndex + 1} of {total}
            </span>
            <span>{summary.answeredCount} / {total} Answered</span>
          </div>
          <div className="grid grid-cols-8 gap-1.5">
            {QUIZ_QUESTIONS.map((q, idx) => {
              const ans = selectedAnswers[q.id];
              const isCurrent = idx === currentIndex;
              let pillClass =
                'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-transparent';
              if (ans !== undefined) {
                pillClass =
                  ans === q.correctIndex
                    ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/50'
                    : 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-500/50';
              }
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Go to question ${idx + 1}`}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`h-8 rounded-md border font-mono text-xs font-semibold transition-all ${pillClass} ${
                    isCurrent ? 'ring-2 ring-sky-500 ring-offset-1 dark:ring-offset-[#0B172A]' : ''
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active Question Card */}
      <div className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B172A] p-5 sm:p-6 space-y-5">
        <div className="space-y-1.5">
          <div className="text-xs font-mono text-sky-600 dark:text-sky-400">
            Question {currentIndex + 1} of {total} · {currentQuestion.topic}
          </div>
          <h3 className="font-display font-semibold text-lg sm:text-xl text-slate-900 dark:text-white">
            {currentQuestion.question}
          </h3>
        </div>

        <div className="space-y-2.5">
          {currentQuestion.options.map((opt, idx) => {
            const isChosen = selectedOption === idx;
            const isCorrectOption = idx === currentQuestion.correctIndex;
            let btnStyle =
              'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 hover:border-sky-400/60 text-slate-700 dark:text-slate-200';
            if (hasAnsweredCurrent) {
              if (isCorrectOption) {
                btnStyle =
                  'border-emerald-500/70 bg-emerald-500/15 text-emerald-900 dark:text-emerald-200';
              } else if (isChosen && !isCorrectOption) {
                btnStyle =
                  'border-rose-500/70 bg-rose-500/15 text-rose-900 dark:text-rose-200';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectOption(idx)}
                className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors flex items-start justify-between gap-3 ${btnStyle}`}
              >
                <div className="flex items-start gap-3">
                  <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0 mt-0.5">
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span>{opt}</span>
                </div>
                {hasAnsweredCurrent && isCorrectOption && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" aria-label="Correct answer" />
                )}
                {hasAnsweredCurrent && isChosen && !isCorrectOption && (
                  <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" aria-label="Incorrect selection" />
                )}
              </button>
            );
          })}
        </div>

        {currentResult && (
          <div
            role="status"
            className={`p-4 rounded-lg text-sm leading-relaxed border ${
              currentResult.correct
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200'
                : 'border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-200'
            }`}
          >
            <strong>{currentResult.correct ? 'Correct! ' : 'Not quite: '}</strong>
            {currentResult.explanation}
          </div>
        )}

        {/* Step Navigation Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={!hasAnsweredCurrent}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white disabled:opacity-45 disabled:pointer-events-none transition-colors"
          >
            <span>{isLastQuestion ? 'Finish & View Summary' : 'Next Question'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
