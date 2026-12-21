import type { Word } from "@/lib/types";

function wordSize(word: string) {
  if (word.length <= 4) return "text-5xl sm:text-7xl";
  if (word.length <= 7) return "text-4xl sm:text-5xl";
  return "text-2xl sm:text-4xl";
}

/** Numbered senses are written as "① …/② …" in the word data. */
function splitMeanings(meaning: string) {
  return meaning.split(/\s*\/\s*(?=[①-⑳])/);
}

export function WordCard({
  word,
  showDetails,
}: {
  word: Word;
  showDetails: boolean;
}) {
  return (
    <article
      aria-live="polite"
      className="word-card flex min-h-88 sm:min-h-104 w-full flex-col items-center justify-center px-5 py-12 text-center sm:px-10"
    >
      <h2 lang="ja" className={`font-semibold ${wordSize(word.word)}`}>
        {word.word}
      </h2>
      {showDetails && (
        <>
          {word.pron && (
            <p lang="ja" className="mt-4 text-xl font-semibold text-ai sm:text-2xl">
              {word.pron}
            </p>
          )}
          <div className="mt-4 space-y-1 text-lg font-medium sm:text-xl">
            {splitMeanings(word.meaning).map((meaning) => (
              <p key={meaning}>{meaning}</p>
            ))}
          </div>
          {word.example && (
            <div className="mt-8 w-full border-t border-line pt-6">
              <p lang="ja" className="text-lg font-semibold sm:text-xl">
                {word.example.ex_sentence}
              </p>
              <p lang="ja" className="mt-1 text-muted">
                {word.example.ex_pron}
              </p>
              <p className="mt-2">{word.example.ex_meaning}</p>
            </div>
          )}
        </>
      )}
    </article>
  );
}
