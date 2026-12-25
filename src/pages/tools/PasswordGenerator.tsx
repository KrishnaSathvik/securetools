import { useCallback, useEffect, useState } from 'react';
import { CopyButton, DownloadButton, GenerateButton } from '@/components/tool/actions';
import { ToolPage } from '@/components/tool/ToolPage';
import { Check, Choice, Options, Problem, Slider, Stats, Workspace } from '@/components/tool/Workspace';
import { getTool } from '@/config/tools';
import { EFF_LARGE_WORDLIST } from '@/data/effLargeWordlist';
import { toolHead } from '@/lib/head';
import { crackTime, FAST_GUESSES, SLOW_GUESSES, strengthFor } from '@/lib/security/passwordRating';
import { buildPasswordCharset, generatePassword, randomIndex, randomWords } from '@/lib/security/secureRandom';

const tool = getTool('password-generator');
const head = toolHead(tool);

type Kind = 'random' | 'passphrase' | 'memorable';
type Separator = '-' | ' ' | '.';

const WORD_BITS = Math.log2(EFF_LARGE_WORDLIST.length);
const MEMORABLE_WORDS = 3;
const MEMORABLE_SYMBOLS = '!@#$%^&*';
const MEMORABLE_BITS = MEMORABLE_WORDS * WORD_BITS + Math.log2(100) + Math.log2(MEMORABLE_SYMBOLS.length);
const HOW_MANY = ['1', '5', '10'] as const;

const memorable = () => {
  const words = randomWords(MEMORABLE_WORDS, EFF_LARGE_WORDLIST)
    // A few words on the list have a hyphen.
    .map((word) => word.replace(/-/g, ''))
    .map((word, i) => (i === 0 ? word : word[0].toUpperCase() + word.slice(1)));
  return `${words.join('')}${String(randomIndex(100)).padStart(2, '0')}${MEMORABLE_SYMBOLS[randomIndex(MEMORABLE_SYMBOLS.length)]}`;
};

export default function PasswordGeneratorPage() {
  const [kind, setKind] = useState<Kind>('random');
  const [length, setLength] = useState(20);
  const [sets, setSets] = useState({
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
    excludeSimilar: false,
    excludeAmbiguous: false,
  });
  const [wordCount, setWordCount] = useState(6);
  const [separator, setSeparator] = useState<Separator>('-');
  const [howMany, setHowMany] = useState<(typeof HOW_MANY)[number]>('1');
  /** Empty in the built HTML. Filled as soon as the page runs in a browser. */
  const [results, setResults] = useState<string[]>([]);

  const alphabet = buildPasswordCharset(sets);
  const blocked = kind === 'random' && !alphabet;

  const generate = useCallback(() => {
    if (blocked) return setResults([]);
    const makeOne = {
      random: () => generatePassword(length, sets),
      passphrase: () => randomWords(wordCount, EFF_LARGE_WORDLIST).join(separator),
      memorable,
    }[kind];
    setResults(Array.from({ length: Number(howMany) }, makeOne));
  }, [blocked, kind, length, sets, wordCount, separator, howMany]);

  // New result on the first visit and whenever an option changes.
  useEffect(generate, [generate]);

  const bits = { random: alphabet ? length * Math.log2(alphabet.length) : 0, passphrase: wordCount * WORD_BITS, memorable: MEMORABLE_BITS }[kind];
  const toggle = (key: keyof typeof sets) => (checked: boolean) => setSets({ ...sets, [key]: checked });

  return (
    <ToolPage tool={tool} head={head}>
      <Workspace>
        <div className="p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-medium tracking-normal">{results.length > 1 ? 'Your passwords' : 'Your password'}</h2>
            <div className="-mr-1.5 flex items-center">
              <CopyButton text={results.join('\n')} />
              <DownloadButton text={results.join('\n')} filename="passwords.txt" />
            </div>
          </div>
          <div aria-live="polite" className={`mt-2 min-h-[2.75rem] font-mono ${results.length > 1 ? 'space-y-2 text-base' : 'text-xl sm:text-2xl'}`}>
            {results.map((result, i) => (
              <p key={i} className="break-all leading-snug">
                {result}
              </p>
            ))}
          </div>
          <div className="mt-4">
            <GenerateButton onClick={generate}>Generate</GenerateButton>
          </div>
        </div>

        {blocked ? (
          <Problem>Tick at least one set of characters.</Problem>
        ) : (
          <Stats
            items={[
              { label: 'Strength', value: strengthFor(bits) },
              { label: 'Entropy', value: `${bits.toFixed(0)} bits` },
              { label: 'Time to crack, fast hash', value: crackTime(bits, FAST_GUESSES) },
              { label: 'Slow hash', value: crackTime(bits, SLOW_GUESSES) },
            ]}
          />
        )}

        <Options>
          <Choice<Kind>
            legend="Type"
            value={kind}
            options={[
              { value: 'random', label: 'Random characters' },
              { value: 'passphrase', label: 'Passphrase' },
              { value: 'memorable', label: 'Words, digits and symbol' },
            ]}
            onChange={setKind}
          />
          {kind === 'random' && <Slider label="Length" value={length} min={4} max={128} onChange={setLength} />}
          {kind === 'passphrase' && (
            <>
              <Slider label="Words" value={wordCount} min={3} max={12} onChange={setWordCount} />
              <Choice<Separator>
                legend="Between words"
                value={separator}
                options={[
                  { value: '-', label: 'Hyphen' },
                  { value: ' ', label: 'Space' },
                  { value: '.', label: 'Dot' },
                ]}
                onChange={setSeparator}
              />
            </>
          )}
          <Choice<(typeof HOW_MANY)[number]>
            legend="How many"
            value={howMany}
            options={HOW_MANY.map((value) => ({ value, label: value }))}
            onChange={setHowMany}
          />
        </Options>
        {kind === 'random' && (
          <fieldset className="grid gap-x-8 bg-raised p-4 sm:grid-cols-2 lg:grid-cols-3">
            <legend className="sr-only">Characters</legend>
            <Check label="Capitals, A to Z" checked={sets.uppercase} onChange={toggle('uppercase')} />
            <Check label="Lower case, a to z" checked={sets.lowercase} onChange={toggle('lowercase')} />
            <Check label="Digits, 0 to 9" checked={sets.numbers} onChange={toggle('numbers')} />
            <Check label="Symbols, such as !@#$%" checked={sets.symbols} onChange={toggle('symbols')} />
            <Check label="Skip look-alikes: i I l 1 L o 0 O" checked={sets.excludeSimilar} onChange={toggle('excludeSimilar')} />
            <Check label="Skip brackets, quotes and slashes" checked={sets.excludeAmbiguous} onChange={toggle('excludeAmbiguous')} />
          </fieldset>
        )}
      </Workspace>
    </ToolPage>
  );
}
