import { beforeEach, describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { act, fireEvent, render, screen, waitFor } from '../../../test/utils';
import PasswordGeneratorPage from '../PasswordGenerator';
import PasswordStrengthPage from '../PasswordStrength';
import RandomDataPage from '../RandomData';
import SecurityHeadersPage from '../SecurityHeaders';
import TextEncryptorPage from '../TextEncryptor';
import TwoFactorAuthPage from '../TwoFactorAuth';

const fill = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const box = (label: string) => screen.getByLabelText(label) as HTMLTextAreaElement;

describe('2FA Generator', () => {
  beforeEach(() => void vi.useFakeTimers({ now: 1111111109_000 }));

  it('starts with a new secret, a code and a QR code', () => {
    const { container, unmount } = render(<TwoFactorAuthPage />);
    expect(box('Secret key, or an otpauth:// address').value).toMatch(/^[A-Z2-7]{32}$/);
    expect(container.textContent).toMatch(/\d{3} \d{3}/);
    expect(container.querySelector('svg title')?.textContent).toContain('QR code');
    unmount();
    vi.useRealTimers();
  });

  it('shows the right code for a pasted secret, and the next one when time is up', () => {
    const { container, unmount } = render(<TwoFactorAuthPage />);
    fill('Secret key, or an otpauth:// address', 'gezd gnbv gy3t qojq gezd gnbv gy3t qojq');
    // RFC 6238 gives 07081804 for this second, and six digits are its last six.
    expect(container.textContent).toContain('081 804');
    expect(container.textContent).toContain('New code in 1 s');
    act(() => void vi.advanceTimersByTime(1000));
    expect(container.textContent).not.toContain('081 804');
    unmount();
    vi.useRealTimers();
  });

  it('fills in everything from an otpauth address and explains a bad secret', () => {
    const { unmount } = render(<TwoFactorAuthPage />);
    fill('Secret key, or an otpauth:// address', 'otpauth://totp/Shop:me@x.com?secret=JBSWY3DPEHPK3PXP&issuer=Shop&digits=8');
    expect(box('Service name').value).toBe('Shop');
    expect(box('Account').value).toBe('me@x.com');
    expect(screen.getByLabelText('8')).toBeChecked();
    fill('Secret key, or an otpauth:// address', 'JBSWY3DPEHPK3PX1');
    expect(screen.getByRole('alert')).toHaveTextContent('“1” can’t be in a Base32 secret');
    unmount();
    vi.useRealTimers();
  });
});

describe('Password Generator', () => {
  it('makes a password at once, follows the options and never stores it', async () => {
    const user = userEvent.setup();
    const { container } = render(<PasswordGeneratorPage />);
    const shown = () => [...container.querySelectorAll('[aria-live="polite"] > p')].map((p) => p.textContent!);
    expect(shown()).toHaveLength(1);
    expect(shown()[0]).toHaveLength(20);
    const before = shown()[0];
    await user.click(screen.getByRole('button', { name: 'Generate' }));
    expect(shown()[0]).not.toBe(before);

    fireEvent.change(screen.getByRole('slider', { name: /Length/ }), { target: { value: '32' } });
    await user.click(screen.getByLabelText('5'));
    expect(shown()).toHaveLength(5);
    for (const password of shown()) expect(password).toHaveLength(32);

    await user.click(screen.getByLabelText('Passphrase'));
    await user.click(screen.getByLabelText('Space'));
    expect(shown()[0].split(' ')).toHaveLength(6);
    await user.click(screen.getByLabelText('Words, digits and symbol'));
    expect(shown()[0]).toMatch(/^[a-z]+[A-Z][a-z]+[A-Z][a-z]+\d\d[!@#$%^&*]$/);
    expect(localStorage.setItem).not.toHaveBeenCalled();
  });

  it('asks for characters when every set is off', async () => {
    const user = userEvent.setup();
    render(<PasswordGeneratorPage />);
    for (const name of [/Capitals/, /Lower case/, /Digits/, /Symbols/]) await user.click(screen.getByRole('checkbox', { name }));
    expect(screen.getByRole('alert')).toHaveTextContent('Tick at least one');
  });
});

describe('Password Strength Checker', () => {
  it('explains a weak password and hides what is typed', async () => {
    const user = userEvent.setup();
    render(<PasswordStrengthPage />);
    expect(box('Password to check').type).toBe('password');
    await user.click(screen.getByRole('button', { name: 'Example' }));
    expect(screen.getByText('Very weak')).toBeInTheDocument();
    expect(screen.getByText(/contains a year/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(box('Password to check').type).toBe('password');
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getByText('Type a password')).toBeInTheDocument();
  });
});

describe('Text Encryptor', () => {
  it('encrypts, turns around and decrypts', async () => {
    const user = userEvent.setup();
    render(<TextEncryptorPage />);
    fill('Your text', 'secret note');
    await user.click(screen.getByRole('button', { name: 'Encrypt' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a passphrase');
    fill('Passphrase', 'pass');
    await user.click(screen.getByRole('button', { name: 'Encrypt' }));
    await waitFor(() => expect(box('Result').value).toMatch(/^ST2\./), { timeout: 5000 });
    await user.click(screen.getByLabelText('Decrypt'));
    expect(box('Encrypted text').value).toMatch(/^ST2\./);
    await user.click(screen.getByRole('button', { name: 'Decrypt' }));
    await waitFor(() => expect(box('Result').value).toBe('secret note'), { timeout: 5000 });
    fill('Passphrase', 'wrong');
    expect(box('Result').value).toBe('');
    await user.click(screen.getByRole('button', { name: 'Decrypt' }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Wrong passphrase'), { timeout: 5000 });
  });

  it('encodes while typing and never calls it encryption', async () => {
    const user = userEvent.setup();
    render(<TextEncryptorPage />);
    await user.click(screen.getByLabelText('Base64'));
    fill('Your text', 'user:s3cret');
    expect(box('Result').value).toBe('dXNlcjpzM2NyZXQ=');
    expect(screen.queryByRole('button', { name: 'Encrypt' })).toBeNull();
    expect(screen.getByText(/Base64 is not encryption/)).toBeInTheDocument();
    await user.click(screen.getByLabelText('Decode'));
    expect(box('Result').value).toBe('user:s3cret');
  });
});

describe('Security Headers Checker', () => {
  it('builds a command that is safe to paste', () => {
    const { container } = render(<SecurityHeadersPage />);
    const command = () => container.querySelector('code')!.textContent;
    expect(command()).toBe("curl -sIL 'https://example.com/'");
    fill('1. Your site', 'my.site/a?b=c');
    expect(command()).toBe("curl -sIL 'https://my.site/a?b=c'");
    fill('1. Your site', "x.com/'; rm -rf ~ #");
    expect(command()!.match(/'/g)).toHaveLength(2);
  });

  it('grades pasted headers and offers better lines', async () => {
    const user = userEvent.setup();
    const { container } = render(<SecurityHeadersPage />);
    await user.click(screen.getByRole('button', { name: 'Example' }));
    expect(screen.getByRole('heading', { name: 'Referrer-Policy' })).toBeInTheDocument();
    expect(container.querySelector('pre')).toHaveTextContent('X-Frame-Options: DENY');
    expect(container.querySelector('ul')).not.toHaveTextContent('8f14e45f');
    fill('3. Paste the headers here', 'just some words');
    expect(screen.getByText(/No headers found/)).toBeInTheDocument();
  });
});

describe('Random Data Generator', () => {
  it('makes values at once and for every type', async () => {
    const user = userEvent.setup();
    render(<RandomDataPage />);
    const lines = () => box('Result').value.split('\n');
    expect(lines()).toHaveLength(5);
    await user.click(screen.getByLabelText('UUID'));
    expect(lines()[0]).toMatch(/^[0-9a-f-]{36}$/);
    await user.click(screen.getByLabelText('Whole number'));
    fill('From', '7');
    fill('To', '7');
    expect(lines()).toEqual(['7', '7', '7', '7', '7']);
    fill('How many', '');
    expect(screen.getByRole('alert')).toHaveTextContent('How many must be');
    expect(box('Result').value).toBe('');
  });
});

describe('Copy and download', () => {
  it('copies the result', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<TextEncryptorPage />);
    await user.click(screen.getByLabelText('ROT13'));
    fill('Your text', 'abc');
    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(writeText).toHaveBeenCalledWith('nop');
    expect(await screen.findByText('Copied')).toBeInTheDocument();
  });
});
