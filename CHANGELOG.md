# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### 2026-12-25
- Every page is written as finished HTML at build time. Unknown addresses return a real 404.
- New design in black, white and blue, in dark and light. All six tools are on the home page.
- Removed About, Privacy, Terms, FAQ and Compare, with redirects.
- 18 guides became 9 fuller ones, with redirects from the merged ones.
- Links to a section of a page open at that section.
- Three new guides: TOTP QR codes, Content-Security-Policy examples and Diceware passphrases.
- 2FA Generator: accepts 16-character secrets, spaces, lower case and whole otpauth addresses. Digits, period and hash can be changed.
- Security Headers Checker: grades headers you paste. The made-up sample results are gone.
- Password Generator: no longer saves passwords in the browser, and removes the ones saved before.
- Password Strength Checker: recognizes words that are run together, and rates on the same scale as the generator.
- Text Encryptor: separate random salt and 600,000 PBKDF2 rounds. Text encrypted before still opens. Long texts no longer fail.
- Removed Google Analytics. Password length and strength are no longer sent anywhere.
- Added a Content-Security-Policy and other security headers.

### Added
- Comprehensive GitHub README with badges and documentation
- MIT License file
- Code of Conduct
- Contributing guidelines
- Changelog tracking
- SEO optimization with meta tags and structured data
- Breadcrumb navigation for better UX
- Contact page with GitHub integration
- Cookie policy page
- Sitemap and robots.txt for search engines
- Google Analytics 4 integration
- Environment setup documentation

### Changed
- Enhanced tool descriptions with SEO-friendly keywords
- Improved homepage layout and content
- Updated footer with additional page links
- Enhanced meta tags for better search visibility

### Fixed
- Removed fake statistics that could mislead users
- Improved contact page to use actual functional links
- Cleaned up duplicate FAQ content

## [0.1.0] - 2024-01-15

### Added
- Initial release of SecureTools
- Word Counter tool with real-time analysis
- Case Converter tool with multiple case types
- Line Breaks Remover tool for text cleanup
- Text Diff Checker for comparing texts
- Lorem Ipsum Generator for placeholder text
- Responsive design for mobile and desktop
- Dark/light theme support
- Progressive Web App (PWA) features
- TypeScript support throughout
- Comprehensive test suite
- Documentation generation with TypeDoc
- ESLint and Prettier configuration
- Vite build system for fast development

### Features
- **Word Counter**: Count words, characters, sentences, paragraphs with reading time estimates
- **Case Converter**: Transform text between UPPERCASE, lowercase, Title Case, camelCase, kebab-case, snake_case
- **Line Breaks Remover**: Clean up whitespace and normalize text formatting
- **Text Diff Checker**: Compare two texts with side-by-side highlighting
- **Lorem Ipsum Generator**: Generate placeholder text of various types and lengths

### Technical
- Built with React 18 and TypeScript
- Styled with Tailwind CSS
- UI components from Radix UI
- Icons from Lucide React
- Testing with Vitest and Testing Library
- Documentation with TypeDoc
- Build system with Vite
- PWA support with service worker

## [0.0.1] - 2024-01-01

### Added
- Project initialization
- Basic project structure
- Development environment setup
- Initial tool implementations
- Basic styling and layout

---

## Legend

- **Added** for new features
- **Changed** for changes in existing functionality
- **Deprecated** for soon-to-be removed features
- **Removed** for now removed features
- **Fixed** for any bug fixes
- **Security** for vulnerability fixes
