import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { QuizDifficulty, QuizQuestion } from '../algorithms/simulationTypes';
import { useSimulator } from '../context/SimulatorContext';
import { QUIZ_QUESTIONS } from '../data/quizQuestions';

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const QuizPage: React.FC = () => {
  const { quizStats, updateQuizProgress } = useSimulator();
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | QuizDifficulty>('All');
  const [sessionQuestions, setSessionQuestions] = useState<QuizQuestion[]>(() =>
    shuffleArray(QUIZ_QUESTIONS)
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [answersRecord, setAnswersRecord] = useState<
    Record<string, { selected: string; isCorrect: boolean }>
  >({});
  const [finished, setFinished] = useState(false);

  const filteredQuestions = useMemo(() => {
    if (difficultyFilter === 'All') return sessionQuestions;
    return sessionQuestions.filter((q) => q.difficulty === difficultyFilter);
  }, [difficultyFilter, sessionQuestions]);

  const currentQuestion = filteredQuestions[currentIdx];

  const startSession = (questions: QuizQuestion[], nextDifficulty?: 'All' | QuizDifficulty) => {
    if (nextDifficulty !== undefined) {
      setDifficultyFilter(nextDifficulty);
    }
    setSessionQuestions(questions);
    setCurrentIdx(0);
    setUserAnswer('');
    setSubmitted(false);
    setAnswersRecord({});
    setFinished(false);
  };

  const checkIsCorrect = (q: QuizQuestion, answer: string): boolean => {
    const trimmed = answer.trim();
    if (q.format === 'numerical' && q.acceptableAnswers) {
      return q.acceptableAnswers.some((acc) => acc.toLowerCase() === trimmed.toLowerCase());
    }
    return trimmed === q.correctAnswer;
  };

  const handleSubmit = () => {
    if (!currentQuestion || !userAnswer.trim() || submitted) return;
    const isCorrect = checkIsCorrect(currentQuestion, userAnswer);
    setSubmitted(true);
    setAnswersRecord((prev) => ({
      ...prev,
      [currentQuestion.id]: { selected: userAnswer.trim(), isCorrect },
    }));
  };

  const handleNextOrFinish = () => {
    if (currentIdx < filteredQuestions.length - 1) {
      setCurrentIdx((i) => i + 1);
      setUserAnswer('');
      setSubmitted(false);
    } else {
      const correctIds = filteredQuestions
        .filter((q) => answersRecord[q.id]?.isCorrect)
        .map((q) => q.id);
      updateQuizProgress(correctIds.length, filteredQuestions.length, correctIds);
      setFinished(true);
    }
  };

  const incorrectQuestions = filteredQuestions.filter(
    (q) => answersRecord[q.id] && !answersRecord[q.id].isCorrect
  );
  const scoreCount = Object.values(answersRecord).filter((a) => a.isCorrect).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
            <Search className="h-3.5 w-3.5" />
            Practice &amp; Quiz · Deadlock Detective
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            Banker&apos;s Algorithm Practice Lab
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            24 verified questions covering Need calculations, Work comparisons, safe sequences, and
            resource request decisions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => startSession(shuffleArray(QUIZ_QUESTIONS), level)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold border transition-colors ${
                difficultyFilter === level
                  ? 'border-blue-500 bg-blue-600 text-white'
                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {level}
            </button>
          ))}
          <button
            type="button"
            onClick={() => startSession(shuffleArray(QUIZ_QUESTIONS))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Shuffle className="h-3.5 w-3.5 text-violet-500" />
            Shuffle Quiz
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-3.5">
          <div className="text-[11px] text-slate-500">Current Score</div>
          <div className="text-lg font-bold font-mono text-emerald-500">
            {scoreCount} / {filteredQuestions.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-3.5">
          <div className="text-[11px] text-slate-500">Best Recorded</div>
          <div className="text-lg font-bold font-mono text-blue-500">
            {quizStats.bestScorePct}%
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-3.5">
          <div className="text-[11px] text-slate-500">Mastered Bank</div>
          <div className="text-lg font-bold font-mono text-violet-500">
            {quizStats.masteredIds.length} / {QUIZ_QUESTIONS.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-3.5">
          <div className="text-[11px] text-slate-500">Completed Attempts</div>
          <div className="text-lg font-bold font-mono text-slate-900 dark:text-white">
            {quizStats.attempts}
          </div>
        </div>
      </div>

      {/* Final Score Screen */}
      {finished ? (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-8 text-center space-y-5 shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
            <Trophy className="h-8 w-8" />
          </div>
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Quiz Complete!
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              You answered{' '}
              <span className="font-bold text-emerald-500">
                {scoreCount} out of {filteredQuestions.length}
              </span>{' '}
              questions correctly (
              {filteredQuestions.length > 0
                ? Math.round((scoreCount / filteredQuestions.length) * 100)
                : 0}
              %).
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {incorrectQuestions.length > 0 && (
              <button
                type="button"
                onClick={() => startSession(incorrectQuestions)}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-500 transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
                Retry Incorrect ({incorrectQuestions.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => startSession(shuffleArray(QUIZ_QUESTIONS))}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 transition-colors"
            >
              <Sparkles className="h-4 w-4" />
              Start New Quiz
            </button>
          </div>
        </div>
      ) : currentQuestion ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 shadow-xs space-y-5">
          {/* Progress Header */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-500 dark:text-slate-400">
                Question {currentIdx + 1} of {filteredQuestions.length}
              </span>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 font-medium text-slate-600 dark:text-slate-300">
                  {currentQuestion.category}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-semibold ${
                    currentQuestion.difficulty === 'Beginner'
                      ? 'bg-emerald-500/15 text-emerald-500'
                      : currentQuestion.difficulty === 'Intermediate'
                        ? 'bg-blue-500/15 text-blue-500'
                        : 'bg-violet-500/15 text-violet-500'
                  }`}
                >
                  {currentQuestion.difficulty}
                </span>
              </div>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all duration-300"
                style={{
                  width: `${((currentIdx + 1) / filteredQuestions.length) * 100}%`,
                }}
              />
            </div>
          </div>

          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
            {currentQuestion.prompt}
          </h2>

          {/* Optional Matrix Data Box */}
          {currentQuestion.matrixData && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 space-y-3 overflow-x-auto">
              <div className="flex flex-wrap gap-3 text-xs font-mono">
                {currentQuestion.matrixData.work && (
                  <span className="rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 px-2.5 py-1 font-semibold">
                    Work = [{currentQuestion.matrixData.work.join(', ')}]
                  </span>
                )}
                {currentQuestion.matrixData.available && (
                  <span className="rounded-lg bg-blue-500/15 text-blue-600 dark:text-blue-300 px-2.5 py-1 font-semibold">
                    Available = [{currentQuestion.matrixData.available.join(', ')}]
                  </span>
                )}
                {currentQuestion.matrixData.request && (
                  <span className="rounded-lg bg-violet-500/15 text-violet-600 dark:text-violet-300 px-2.5 py-1 font-semibold">
                    Request({currentQuestion.matrixData.request.process}) = [
                    {currentQuestion.matrixData.request.vector.join(', ')}]
                  </span>
                )}
              </div>

              <table className="w-full text-xs font-mono border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-1.5 px-2 text-left">Process</th>
                    {currentQuestion.matrixData.allocation && (
                      <th className="py-1.5 px-2 text-left">Allocation</th>
                    )}
                    {currentQuestion.matrixData.max && (
                      <th className="py-1.5 px-2 text-left">Maximum</th>
                    )}
                    {currentQuestion.matrixData.need && (
                      <th className="py-1.5 px-2 text-left">Need</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                  {currentQuestion.matrixData.processNames.map((pName, i) => (
                    <tr key={`qm-${pName}-${i}`}>
                      <td className="py-1.5 px-2 font-bold">{pName}</td>
                      {currentQuestion.matrixData?.allocation && (
                        <td className="py-1.5 px-2">
                          [{currentQuestion.matrixData.allocation[i].join(', ')}]
                        </td>
                      )}
                      {currentQuestion.matrixData?.max && (
                        <td className="py-1.5 px-2">
                          [{currentQuestion.matrixData.max[i].join(', ')}]
                        </td>
                      )}
                      {currentQuestion.matrixData?.need && (
                        <td className="py-1.5 px-2 text-emerald-500 font-semibold">
                          [{currentQuestion.matrixData.need[i].join(', ')}]
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Answer Input Area */}
          {currentQuestion.format === 'numerical' ? (
            <div>
              <label
                htmlFor="numerical-answer"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Enter Numerical Answer:
              </label>
              <input
                id="numerical-answer"
                type="text"
                disabled={submitted}
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder="Type number..."
                className="w-full max-w-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 font-mono text-sm focus:border-blue-500 focus:outline-hidden disabled:opacity-70"
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5">
              {currentQuestion.options?.map((opt) => {
                const isSelected = userAnswer === opt;
                const isCorrectOption = submitted && opt === currentQuestion.correctAnswer;
                const isWrongSelected =
                  submitted && isSelected && opt !== currentQuestion.correctAnswer;

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={submitted}
                    onClick={() => setUserAnswer(opt)}
                    className={`w-full text-left rounded-xl border px-4 py-3 text-sm transition-all flex items-center justify-between gap-3 ${
                      isCorrectOption
                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold'
                        : isWrongSelected
                          ? 'border-red-500 bg-red-500/15 text-red-700 dark:text-red-300'
                          : isSelected
                            ? 'border-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-300 font-medium'
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <span>{opt}</span>
                    {isCorrectOption && <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />}
                    {isWrongSelected && <XCircle className="h-4 w-4 text-red-500 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}

          {/* Feedback After Submission (NEVER shown before submission) */}
          {submitted && (
            <div
              className={`rounded-xl border p-4 space-y-1.5 text-sm ${
                answersRecord[currentQuestion.id]?.isCorrect
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                  : 'border-red-500/40 bg-red-500/10 text-red-800 dark:text-red-200'
              }`}
            >
              <div className="font-bold flex items-center gap-2">
                {answersRecord[currentQuestion.id]?.isCorrect ? (
                  <>
                    <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" /> Correct!
                  </>
                ) : (
                  <>
                    <XCircle className="h-4.5 w-4.5 text-red-500" /> Incorrect — Correct Answer:{' '}
                    <span className="font-mono">{currentQuestion.correctAnswer}</span>
                  </>
                )}
              </div>
              <p className="text-xs leading-relaxed opacity-90">{currentQuestion.explanation}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            {!submitted ? (
              <button
                type="button"
                disabled={!userAnswer.trim()}
                onClick={handleSubmit}
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-40 transition-colors"
              >
                Submit Answer
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNextOrFinish}
                className="rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-blue-500 hover:to-violet-500 transition-all"
              >
                {currentIdx < filteredQuestions.length - 1 ? 'Next Question →' : 'Finish Quiz'}
              </button>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
};
