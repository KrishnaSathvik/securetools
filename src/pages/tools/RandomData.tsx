import { useCallback, useEffect, useState } from 'react';
import { CopyButton, DownloadButton, GenerateButton } from '@/components/tool/actions';
import { ToolPage } from '@/components/tool/ToolPage';
import { Check, Choice, Field, Options, Problem, TextPane, Workspace } from '@/components/tool/Workspace';
import { getTool } from '@/config/tools';
import { toolHead } from '@/lib/head';
import { generateData, type ByteFormat, type DataKind } from '@/lib/security/randomData';

const tool = getTool('random-data-generator');
const head = toolHead(tool);

/** An empty box is not zero. */
const toNumber = (text: string) => (text.trim() === '' ? NaN : Number(text));

export default function RandomDataPage() {
  const [kind, setKind] = useState<DataKind>('string');
  const [count, setCount] = useState('5');
  const [length, setLength] = useState('32');
  const [sets, setSets] = useState({ uppercase: true, lowercase: true, numbers: true, symbols: false, excludeSimilar: false });
  const [custom, setCustom] = useState('');
  const [bytes, setBytes] = useState('32');
  const [format, setFormat] = useState<ByteFormat>('hex');
  const [min, setMin] = useState('1');
  const [max, setMax] = useState('100');
  const [decimals, setDecimals] = useState('2');
  /** Empty in the built HTML. Filled as soon as the page runs in a browser. */
  const [result, setResult] = useState({ text: '', error: '' });

  const generate = useCallback(() => {
    try {
      const text = generateData({
        kind,
        count: toNumber(count),
        length: toNumber(length),
        ...sets,
        custom,
        bytes: toNumber(bytes),
        format,
        min: toNumber(min),
        max: toNumber(max),
        decimals: toNumber(decimals),
      });
      setResult({ text, error: '' });
    } catch (error) {
      setResult({ text: '', error: (error as Error).message });
    }
  }, [kind, count, length, sets, custom, bytes, format, min, max, decimals]);

  // New values on the first visit and whenever an option changes.
  useEffect(generate, [generate]);

  const toggle = (key: keyof typeof sets) => (checked: boolean) => setSets({ ...sets, [key]: checked });
  const number = { inputMode: 'numeric' as const, className: 'w-24' };

  return (
    <ToolPage tool={tool} head={head}>
      <Workspace>
        <Options>
          <Choice<DataKind>
            legend="Type"
            value={kind}
            options={[
              { value: 'string', label: 'String' },
              { value: 'uuid', label: 'UUID' },
              { value: 'bytes', label: 'Bytes' },
              { value: 'integer', label: 'Whole number' },
              { value: 'decimal', label: 'Decimal' },
            ]}
            onChange={setKind}
          />
          <Field label="How many" value={count} onChange={setCount} {...number} />
          {kind === 'string' && <Field label="Length" value={length} onChange={setLength} {...number} />}
          {kind === 'bytes' && (
            <>
              <Field label="Bytes" value={bytes} onChange={setBytes} {...number} />
              <Choice<ByteFormat>
                legend="Format"
                value={format}
                options={[
                  { value: 'hex', label: 'Hex' },
                  { value: 'base64', label: 'Base64' },
                  { value: 'base64url', label: 'URL-safe Base64' },
                ]}
                onChange={setFormat}
              />
            </>
          )}
          {(kind === 'integer' || kind === 'decimal') && (
            <>
              <Field label="From" value={min} onChange={setMin} {...number} inputMode="text" />
              <Field label="To" value={max} onChange={setMax} {...number} inputMode="text" />
            </>
          )}
          {kind === 'decimal' && <Field label="Decimal places" value={decimals} onChange={setDecimals} {...number} />}
          <GenerateButton onClick={generate}>Generate</GenerateButton>
        </Options>
        {kind === 'string' && (
          <div className="grid gap-x-8 gap-y-3 bg-raised p-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <fieldset disabled={!!custom} className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              <legend className="sr-only">Characters</legend>
              <Check label="Capitals, A to Z" checked={sets.uppercase} onChange={toggle('uppercase')} />
              <Check label="Lower case, a to z" checked={sets.lowercase} onChange={toggle('lowercase')} />
              <Check label="Digits, 0 to 9" checked={sets.numbers} onChange={toggle('numbers')} />
              <Check label="Symbols" checked={sets.symbols} onChange={toggle('symbols')} />
              <Check label="Skip look-alikes" checked={sets.excludeSimilar} onChange={toggle('excludeSimilar')} />
            </fieldset>
            <Field label="Or only these characters" value={custom} onChange={setCustom} placeholder="ABCDEF0123456789" />
          </div>
        )}
        {result.error && <Problem>{result.error}</Problem>}
        <TextPane
          label="Result"
          value={result.text}
          className="break-all"
          actions={
            <>
              <CopyButton text={result.text} />
              <DownloadButton text={result.text} filename={`random-${kind}.txt`} />
            </>
          }
        />
      </Workspace>
    </ToolPage>
  );
}
