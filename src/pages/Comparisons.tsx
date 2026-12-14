import { ToolLayout } from '@/components/layouts/ToolLayout';
import { CheckCircle, AlertTriangle, Zap, Shield, Users, Code2 } from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';

/**
 * Tool Comparisons page for SecureTools
 *
 * Compares SecureTools with well-known alternatives. Every statement here should
 * be a plain, checkable description of what a product does — no ratings, user
 * counts or blanket claims about other products.
 */

type ToolKey =
  | 'passwordGenerator'
  | 'textEncryptor'
  | 'securityHeadersChecker'
  | 'twoFactorAuth'
  | 'randomDataGenerator'
  | 'passwordStrengthAnalyzer';

const TOOL_LABELS: Record<ToolKey, string> = {
  passwordGenerator: 'Password generator',
  textEncryptor: 'Text encryption',
  securityHeadersChecker: 'Security headers',
  twoFactorAuth: '2FA codes',
  randomDataGenerator: 'Random data',
  passwordStrengthAnalyzer: 'Password checks',
};

interface Alternative {
  name: string;
  url: string;
  what: string;
  /** SecureTools tools this product overlaps with. */
  overlaps: ToolKey[];
  useItWhen: string[];
  useSecureToolsWhen: string[];
}

const ALTERNATIVES: Alternative[] = [
  {
    name: 'LastPass',
    url: 'https://www.lastpass.com',
    what: 'Password manager: stores your passwords in a synced vault and autofills them. Includes a password generator.',
    overlaps: ['passwordGenerator'],
    useItWhen: ['You need to store, sync and autofill passwords across devices'],
    useSecureToolsWhen: ['You only need a one-off password or passphrase without installing anything or signing in'],
  },
  {
    name: '1Password',
    url: 'https://1password.com',
    what: 'Paid password manager with a generator, weak/reused password alerts, and the ability to store 2FA codes for logins.',
    overlaps: ['passwordGenerator', 'passwordStrengthAnalyzer', 'twoFactorAuth'],
    useItWhen: ['You want a full password manager for yourself or a team'],
    useSecureToolsWhen: ['You want a quick generator or strength check with no account or subscription'],
  },
  {
    name: 'Authy',
    url: 'https://authy.com',
    what: 'Authenticator app for phones that stores your 2FA accounts and shows time-based (TOTP) codes.',
    overlaps: ['twoFactorAuth'],
    useItWhen: ['You need to keep and use 2FA codes for your real accounts day to day'],
    useSecureToolsWhen: ['You are a developer testing TOTP setup, QR codes or backup codes and want a throwaway secret'],
  },
  {
    name: 'SecurityHeaders.com',
    url: 'https://securityheaders.com',
    what: "Live scanner: fetches a real site's HTTP response headers and grades them.",
    overlaps: ['securityHeadersChecker'],
    useItWhen: ["You want to audit a real website's headers — SecureTools' headers page is only an educational demo"],
    useSecureToolsWhen: ['You want to learn what each header does and what good and bad values look like'],
  },
  {
    name: 'RandomKeygen',
    url: 'https://randomkeygen.com',
    what: 'Single page of randomly generated passwords and keys in several fixed formats.',
    overlaps: ['passwordGenerator', 'randomDataGenerator'],
    useItWhen: ['You want a list of ready-made keys at a glance'],
    useSecureToolsWhen: ['You want to choose the length, character set, count or format (UUIDs, hex bytes, numbers)'],
  },
];

const FACTS = [
  {
    name: 'Where tool input is processed',
    securetools: 'In your browser; what you type into a tool is never uploaded',
    limitation: 'The site itself uses Google Analytics and may show Google AdSense ads (see the Privacy Policy)',
  },
  {
    name: 'Tools',
    securetools: 'Six utilities in one place: passwords and passphrases, text encryption, 2FA codes, random data, password strength, security headers',
    limitation: 'The security headers checker is a demo with a fixed sample response — it does not scan live sites',
  },
  {
    name: 'Account',
    securetools: 'None needed',
    limitation: 'Nothing is stored or synced for you — SecureTools is not a password manager',
  },
  {
    name: 'Encryption',
    securetools: 'AES-256-GCM via the browser Web Crypto API, key derived from your passphrase with PBKDF2 (100,000 iterations)',
    limitation: 'If you lose the passphrase, the text cannot be recovered',
  },
  {
    name: 'Offline use',
    securetools: 'Pages you have already opened keep working without a connection',
    limitation: 'The first visit to each page needs a connection',
  },
  {
    name: 'Cost',
    securetools: 'Free',
    limitation: 'Supported by ads',
  },
];

export const Comparisons = () => {
  useSEO({
    title: 'SecureTools vs Other Security Tools | Honest Comparison',
    description:
      'How SecureTools compares with password managers, authenticator apps, live header scanners and key generators — what each is for and when to use which.',
    keywords:
      'security tools comparison, password generator comparison, password manager vs generator, 2FA generator comparison, security headers checker comparison',
    canonical: 'https://www.securetools.dev/comparisons',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'SecureTools vs Other Security Tools',
      description: 'What SecureTools does, what it does not, and when a dedicated product is the better choice.',
      url: 'https://www.securetools.dev/comparisons',
      isPartOf: {
        '@type': 'WebSite',
        name: 'SecureTools',
        url: 'https://www.securetools.dev',
      },
      datePublished: '2025-01-04',
      dateModified: '2026-12-14',
    },
  });

  return (
    <ToolLayout
      title="SecureTools vs Other Tools"
      description="What SecureTools is good for, what it is not, and when a dedicated product is the better choice."
    >
      <div className="p-6 max-w-6xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">How SecureTools Compares</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            SecureTools is a set of small, free browser utilities. It is not a password manager or a live
            security scanner — here is when to use it and when something else is the better fit.
          </p>
        </div>

        {/* Key points */}
        <section className="mb-16">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-card border border-border rounded-lg p-6 text-center">
              <Shield className="w-12 h-12 text-success mx-auto mb-4" />
              <h2 className="text-lg font-bold text-foreground mb-2">Local processing</h2>
              <p className="text-sm text-muted-foreground">
                What you type into a tool is processed in your browser and never uploaded.
              </p>
            </div>
            <div className="bg-card border border-border rounded-lg p-6 text-center">
              <Code2 className="w-12 h-12 text-primary mx-auto mb-4" />
              <h2 className="text-lg font-bold text-foreground mb-2">Six tools, one place</h2>
              <p className="text-sm text-muted-foreground">
                Passwords, passphrases, encryption, 2FA codes, random data and strength checks.
              </p>
            </div>
            <div className="bg-card border border-border rounded-lg p-6 text-center">
              <Zap className="w-12 h-12 text-warning mx-auto mb-4" />
              <h2 className="text-lg font-bold text-foreground mb-2">No round-trips</h2>
              <p className="text-sm text-muted-foreground">
                Results are computed on your device, so there is no server request to wait for.
              </p>
            </div>
            <div className="bg-card border border-border rounded-lg p-6 text-center">
              <Users className="w-12 h-12 text-info mx-auto mb-4" />
              <h2 className="text-lg font-bold text-foreground mb-2">No account</h2>
              <p className="text-sm text-muted-foreground">
                Open a tool and use it — no sign-up and no personal details.
              </p>
            </div>
          </div>
        </section>

        {/* What SecureTools does and doesn't do */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-foreground mb-8 text-center">What You Get — and the Limits</h2>
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-secondary">
                  <tr>
                    <th className="text-left p-4 font-semibold text-foreground">Topic</th>
                    <th className="text-left p-4 font-semibold text-foreground">SecureTools</th>
                    <th className="text-left p-4 font-semibold text-foreground">Limitation</th>
                  </tr>
                </thead>
                <tbody>
                  {FACTS.map((fact, index) => (
                    <tr key={fact.name} className={index % 2 === 0 ? 'bg-card' : 'bg-secondary/50'}>
                      <td className="p-4 font-semibold text-foreground align-top">{fact.name}</td>
                      <td className="p-4 align-top">
                        <div className="flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 text-success mt-1 shrink-0" aria-hidden />
                          <span className="text-foreground">{fact.securetools}</span>
                        </div>
                      </td>
                      <td className="p-4 align-top">
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 text-warning mt-1 shrink-0" aria-hidden />
                          <span className="text-muted-foreground">{fact.limitation}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Alternatives */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-foreground mb-3 text-center">Alternatives and When to Use Them</h2>
          <p className="text-center text-muted-foreground mb-8 max-w-3xl mx-auto">
            These products do more than SecureTools in their own area. Descriptions are summaries of what each
            product is for — check their sites for current features and pricing.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ALTERNATIVES.map((alt) => (
              <div key={alt.name} className="bg-card border border-border rounded-lg p-6 flex flex-col">
                <h3 className="text-lg font-bold text-foreground mb-2">{alt.name}</h3>
                <p className="text-sm text-muted-foreground mb-4">{alt.what}</p>

                <div className="mb-4">
                  <h4 className="font-semibold text-foreground mb-2 text-sm">Overlaps with SecureTools</h4>
                  <div className="flex flex-wrap gap-2">
                    {alt.overlaps.map((tool) => (
                      <span
                        key={tool}
                        className="px-2 py-1 rounded text-xs bg-success/10 text-success border border-success/20"
                      >
                        {TOOL_LABELS[tool]}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mb-3">
                  <h4 className="font-semibold text-foreground mb-1 text-sm">Use {alt.name} when</h4>
                  <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                    {alt.useItWhen.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="mb-4">
                  <h4 className="font-semibold text-foreground mb-1 text-sm">Use SecureTools when</h4>
                  <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                    {alt.useSecureToolsWhen.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <a
                  href={alt.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto text-primary hover:text-primary/80 text-sm font-medium"
                >
                  Visit {alt.name} →
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* Call to Action */}
        <section className="text-center">
          <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg p-8">
            <h2 className="text-2xl font-bold text-foreground mb-4">Try the Tools</h2>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Free, no account, and each tool page explains exactly what it does and what it can&apos;t do.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-lg hover:bg-primary/90 transition-colors"
              >
                <Code2 className="w-4 h-4" />
                Browse the tools
              </a>
              <a
                href="/about"
                className="inline-flex items-center gap-2 border border-border text-foreground px-6 py-3 rounded-lg hover:bg-secondary transition-colors"
              >
                <Users className="w-4 h-4" />
                About SecureTools
              </a>
            </div>
            <p className="text-sm text-muted-foreground mt-6">
              Questions? Contact us at{' '}
              <a href="mailto:securetoolsdev@gmail.com" className="text-primary hover:underline">
                securetoolsdev@gmail.com
              </a>
            </p>
          </div>
        </section>
      </div>
    </ToolLayout>
  );
};

export default Comparisons;
