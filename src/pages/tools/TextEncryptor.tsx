import { useMemo, useRef, useState } from 'react';
import { CopyButton, DownloadButton, InputActions, RevealButton } from '@/components/tool/actions';
import { ToolPage } from '@/components/tool/ToolPage';
import { Choice, Field, Options, Panes, Problem, TextPane, Workspace } from '@/components/tool/Workspace';
import { getTool } from '@/config/tools';
import { toolHead } from '@/lib/head';
import { decodeBase64, decodeUrl, decryptText, encodeBase64, encodeUrl, encryptText, rot13 } from '@/lib/security/encryption';

const tool = getTool('text-encryptor');
const head = toolHead(tool);

type Method = 'aes' | 'base64' | 'url' | 'rot13';
type Direction = 'forward' | 'back';

const EXAMPLES: Record<Method, string> = {
  aes: 'The spare key is under the blue pot.',
  base64: 'user:s3cret',
  url: 'name=Zoë & Sam',
  rot13: 'The butler did it.',
};

const NOTES: Record<Method, string> = {
  aes: 'Only someone with the passphrase can read the result. If it is lost, the text can’t be recovered.',
  base64: 'Base64 is not encryption. Anyone can turn it back without a key.',
  url: 'URL encoding is not encryption. It makes text safe to put in an address.',
  rot13: 'ROT13 is not encryption. It only hides text from a quick glance, such as a spoiler.',
};

const ENCODERS: Record<Exclude<Method, 'aes'>, Record<Direction, (text: string) => string>> = {
  base64: { forward: encodeBase64, back: decodeBase64 },
  url: { forward: encodeUrl, back: decodeUrl },
  rot13: { forward: rot13, back: rot13 },
};

interface Result {
  text: string;
  error: string;
}
const EMPTY: Result = { text: '', error: '' };
const messageOf = (error: unknown) => (error instanceof Error ? error.message : 'That didn’t work.');

export default function TextEncryptorPage() {
  const [method, setMethod] = useState<Method>('aes');
  const [direction, setDirection] = useState<Direction>('forward');
  const [text, setText] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [shown, setShown] = useState(false);
  const [sealed, setSealed] = useState<Result>(EMPTY);
  const [busy, setBusy] = useState(false);
  /** Goes up on every change, so a slow result for old input is dropped. */
  const run = useRef(0);

  // Encodings follow the text as you type. AES waits for its button.
  const encoded = useMemo<Result>(() => {
    if (method === 'aes' || !text) return EMPTY;
    try {
      return { text: ENCODERS[method][direction](text), error: '' };
    } catch (error) {
      return { text: '', error: messageOf(error) };
    }
  }, [method, direction, text]);
  const result = method === 'aes' ? sealed : encoded;

  const reset = () => {
    run.current++;
    setSealed(EMPTY);
    setBusy(false);
  };

  const start = async () => {
    const id = ++run.current;
    if (!text) return setSealed({ text: '', error: direction === 'forward' ? 'Type or paste the text to encrypt.' : 'Paste the encrypted text.' });
    if (!passphrase) return setSealed({ text: '', error: 'Enter a passphrase.' });
    setBusy(true);
    let next: Result;
    try {
      next = { text: await (direction === 'forward' ? encryptText : decryptText)(text, passphrase), error: '' };
    } catch (error) {
      next = { text: '', error: messageOf(error) };
    }
    if (run.current !== id) return;
    setSealed(next);
    setBusy(false);
  };

  // Turning around takes the result along, so a round trip is two clicks.
  const turn = (next: Direction) => {
    if (result.text) setText(result.text);
    setDirection(next);
    reset();
  };

  const forwardName = method === 'aes' ? 'Encrypt' : 'Encode';
  const backName = method === 'aes' ? 'Decrypt' : 'Decode';

  return (
    <ToolPage tool={tool} head={head}>
      <Workspace>
        <Options>
          <Choice<Method>
            legend="Method"
            value={method}
            options={[
              { value: 'aes', label: 'AES-256-GCM' },
              { value: 'base64', label: 'Base64' },
              { value: 'url', label: 'URL encoding' },
              { value: 'rot13', label: 'ROT13' },
            ]}
            onChange={(next) => {
              setMethod(next);
              reset();
            }}
          />
          {method !== 'rot13' && (
            <Choice<Direction>
              legend="Direction"
              value={direction}
              options={[
                { value: 'forward', label: forwardName },
                { value: 'back', label: backName },
              ]}
              onChange={turn}
            />
          )}
        </Options>
        {method === 'aes' && (
          <form
            className="flex flex-wrap items-end gap-2 bg-raised p-4"
            onSubmit={(event) => {
              event.preventDefault();
              void start();
            }}
          >
            <Field
              label="Passphrase"
              type={shown ? 'text' : 'password'}
              value={passphrase}
              onChange={(value) => {
                setPassphrase(value);
                reset();
              }}
              autoComplete="new-password"
              className="w-full sm:w-auto sm:flex-1 lg:max-w-md"
              actions={<RevealButton shown={shown} what="passphrase" onToggle={() => setShown(!shown)} />}
            />
            <button type="submit" className="btn btn-primary min-w-28" disabled={busy}>
              {busy ? 'Working…' : direction === 'forward' ? 'Encrypt' : 'Decrypt'}
            </button>
          </form>
        )}
        {result.error && <Problem>{result.error}</Problem>}
        <Panes>
          <TextPane
            label={direction === 'forward' || method === 'rot13' ? 'Your text' : method === 'aes' ? 'Encrypted text' : 'Encoded text'}
            value={text}
            onChange={(value) => {
              setText(value);
              reset();
            }}
            placeholder={direction === 'back' && method === 'aes' ? 'ST2.…' : 'Type or paste text'}
            actions={
              <InputActions
                hasText={!!text}
                onExample={() => {
                  setDirection('forward');
                  setText(EXAMPLES[method]);
                  if (method === 'aes' && !passphrase) {
                    setPassphrase('ounce ferret tidal mossy canon uplift');
                    setShown(true);
                  }
                  reset();
                }}
                onClear={() => {
                  setText('');
                  reset();
                }}
              />
            }
          />
          <TextPane
            label="Result"
            value={result.text}
            className="break-all"
            actions={
              <>
                <CopyButton text={result.text} />
                <DownloadButton text={result.text} filename={method === 'aes' && direction === 'forward' ? 'encrypted.txt' : 'result.txt'} />
              </>
            }
          />
        </Panes>
        <p className="bg-raised px-4 py-3 text-sm text-muted">{NOTES[method]}</p>
      </Workspace>
    </ToolPage>
  );
}
