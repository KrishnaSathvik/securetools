import { useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';

/** The bordered box a tool lives in: options on top, text panes below. */
export const Workspace = ({ children }: { children: ReactNode }) => (
  <div className="divide-y overflow-hidden rounded-md border border-control">{children}</div>
);

/** Two panes side by side, stacked on small screens. */
export const Panes = ({ children }: { children: ReactNode }) => (
  <div className="grid divide-y lg:grid-cols-2 lg:divide-x lg:divide-y-0">{children}</div>
);

interface TextPaneProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange'> {
  label: string;
  value: string;
  /** Leave out for a result that can't be edited. */
  onChange?: (value: string) => void;
  actions?: ReactNode;
}

export const TextPane = ({ label, value, onChange, actions, className = '', ...rest }: TextPaneProps) => {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col">
      <div className="flex min-h-12 items-center justify-between gap-2 border-b py-1 pl-4 pr-1.5">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        <div className="flex items-center">{actions}</div>
      </div>
      <textarea
        id={id}
        value={value}
        readOnly={!onChange}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        spellCheck={false}
        className={`block min-h-44 w-full flex-1 resize-y p-4 font-mono text-base leading-relaxed placeholder:text-muted focus-visible:outline-offset-[-2px] sm:min-h-80 sm:text-sm ${
          onChange ? 'bg-background' : 'bg-raised'
        } ${className}`}
        {...rest}
      />
    </div>
  );
};

/** Row of options above the panes. */
export const Options = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-wrap items-end gap-x-8 gap-y-4 bg-raised p-4">{children}</div>
);

interface ChoiceProps<T extends string> {
  legend: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  mono?: boolean;
}

/** Pick one of a few options. All of them stay visible. */
export const Choice = <T extends string>({ legend, value, options, onChange, mono }: ChoiceProps<T>) => {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm text-muted">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={`btn cursor-pointer border border-control bg-background hover:bg-selected has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-primary-foreground has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary ${
              mono ? 'font-mono' : ''
            }`}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
};

interface CheckProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export const Check = ({ label, checked, onChange, disabled }: CheckProps) => (
  <label className="flex min-h-9 cursor-pointer items-center gap-2.5 text-sm has-[:disabled]:cursor-default has-[:disabled]:text-muted">
    <input
      type="checkbox"
      checked={checked}
      disabled={disabled}
      onChange={(e) => onChange(e.target.checked)}
      className="h-4 w-4 shrink-0"
    />
    {label}
  </label>
);

/** Counts under or over a tool. */
export const Stats = ({ items }: { items: { label: string; value: string | number }[] }) => (
  <dl className="flex flex-wrap gap-x-6 gap-y-1 bg-raised px-4 py-3 text-sm">
    {items.map((item) => (
      <div key={item.label} className="flex gap-2">
        <dt className="text-muted">{item.label}</dt>
        <dd className="font-mono font-medium tabular-nums">{item.value}</dd>
      </div>
    ))}
  </dl>
);

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Buttons at the end of the box. */
  actions?: ReactNode;
  /** Shown under the box in red, and read out with it. */
  error?: string | null;
}

/** One-line input with its label above it. */
export const Field = ({ label, value, onChange, actions, error, className = '', ...rest }: FieldProps) => {
  const id = useId();
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="mb-2 block text-sm text-muted">
        {label}
      </label>
      <div className="flex rounded-md border border-control bg-background focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary">
        <input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="h-9 w-full min-w-0 flex-1 rounded-md bg-transparent px-3 font-mono text-base outline-none placeholder:text-muted sm:text-sm"
          {...rest}
        />
        {actions}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
};

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

export const Slider = ({ label, value, min, max, onChange }: SliderProps) => {
  const id = useId();
  return (
    <div className="w-full sm:w-72">
      <label htmlFor={id} className="mb-2 flex justify-between text-sm text-muted">
        {label}
        <output htmlFor={id} className="font-mono font-medium text-foreground">
          {value}
        </output>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-9 w-full cursor-pointer"
      />
    </div>
  );
};

/** Message in place of a result when something needs fixing. */
export const Problem = ({ children }: { children: ReactNode }) => (
  <p role="alert" className="bg-removed px-4 py-3 text-sm text-removed-foreground">
    {children}
  </p>
);
