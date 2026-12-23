import { CheckCircle2, XCircle, RotateCcw, Award } from 'lucide-react';
import { QuizQuestion } from '@/types/learning';
import { useProgress } from '@/hooks/useProgress';

interface QuizCardProps {
  topicId: string;
  questions: QuizQuestion[];
}

export function QuizCard({ topicId, questions }: QuizCardProps) {
  const { quizAttempts, recordQuizAnswer, resetQuiz } = useProgress();
  const attempt = quizAttempts[topicId];
  const answers = attempt?.answers ?? {};
  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.filter((q) => answers[q.id] === q.correctIndex).length;

  if (questions.length === 0) return null;

  return (
    <section
      id="knowledge-check"
      className="rounded-2xl border border-white/[0.08] bg-[#181A23] p-5 md:p-6"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#86EFAC]">
            <Award className="h-3.5 w-3.5" />
            Quick Knowledge Check
          </div>
          <h2 className="text-lg font-semibold text-[#F4F4F5]">Test Your Understanding</h2>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="rounded-full border border-white/[0.1] bg-[#101116] px-3 py-1 font-mono text-xs text-[#F4F4F5]">
            {correctCount}/{questions.length} correct
          </span>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => resetQuiz(topicId)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-xs text-[#A1A1AA] transition hover:bg-white/[0.08] hover:text-[#F4F4F5]"
            >
              <RotateCcw className="h-3 w-3" />
              Retry
            </button>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {questions.map((q, qIdx) => {
          const selected = answers[q.id];
          const isAnswered = selected !== undefined;
          const isCorrect = selected === q.correctIndex;

          return (
            <div key={q.id} className="space-y-3">
              <p className="text-sm font-medium leading-relaxed text-[#F4F4F5]">
                <span className="mr-2 font-mono text-xs text-[#A78BFA]">Q{qIdx + 1}.</span>
                {q.question}
              </p>

              <div className="grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const chosen = selected === optIdx;
                  const rightOption = optIdx === q.correctIndex;

                  let style =
                    'border-white/[0.08] bg-[#202330] text-[#D4D4D8] hover:border-white/[0.18] hover:bg-[#272B3A]';
                  if (isAnswered) {
                    if (rightOption) {
                      style = 'border-[#86EFAC]/50 bg-[#86EFAC]/12 text-[#86EFAC]';
                    } else if (chosen && !rightOption) {
                      style = 'border-[#F9A8D4]/50 bg-[#F9A8D4]/12 text-[#F9A8D4]';
                    } else {
                      style = 'border-white/[0.05] bg-[#14161E] text-[#71717A]';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() =>
                        recordQuizAnswer(
                          topicId,
                          q.id,
                          optIdx,
                          optIdx === q.correctIndex,
                          questions.length,
                        )
                      }
                      className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs leading-relaxed transition ${style} ${
                        isAnswered ? 'cursor-default' : 'cursor-pointer'
                      }`}
                    >
                      <span className="mt-0.5 shrink-0 font-mono text-[10px] opacity-75">
                        {String.fromCharCode(65 + optIdx)}.
                      </span>
                      <span className="flex-1">{opt}</span>
                      {isAnswered && rightOption && (
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#86EFAC]" />
                      )}
                      {isAnswered && chosen && !rightOption && (
                        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F9A8D4]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={`rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed ${
                    isCorrect
                      ? 'border-[#86EFAC]/25 bg-[#86EFAC]/[0.06] text-[#D4D4D8]'
                      : 'border-[#F9A8D4]/25 bg-[#F9A8D4]/[0.06] text-[#D4D4D8]'
                  }`}
                >
                  <strong className={isCorrect ? 'text-[#86EFAC]' : 'text-[#F9A8D4]'}>
                    {isCorrect ? 'Correct! ' : 'Not quite. '}
                  </strong>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
