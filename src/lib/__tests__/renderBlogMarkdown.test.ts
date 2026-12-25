import { describe, expect, it } from 'vitest';
import { renderBlogMarkdown } from '@/lib/renderBlogMarkdown';

describe('renderBlogMarkdown', () => {
  it('renders markdown tables as HTML tables', () => {
    const input = `Intro line.

| Post type | Typical word count | Why |
|-----------|--------------------|-----|
| News update | 400–800 | Readers want the point fast |
| How-to tutorial | 1,200–2,000 | Room for steps and examples |

After table.`;

    const html = renderBlogMarkdown(input);

    expect(html).toContain('<table>');
    expect(html).toContain('<th scope="col">Post type</th>');
    expect(html).toContain('<td>News update</td>');
    expect(html).not.toContain('| Post type |');
    expect(html).not.toContain('whitespace-pre-wrap');
  });

  it('renders reading time table with inline formatting', () => {
    const input = `| Words | Reading time | Speaking time |
|-------|----------------|----------------|
| 500 | ~2 min | ~4 min |`;

    const html = renderBlogMarkdown(input);
    expect(html).toContain('<td>~2 min</td>');
    expect(html).toContain('<thead>');
  });

  it('escapes HTML inside code and keeps line breaks', () => {
    const html = renderBlogMarkdown('```html\n<p>One</p>\n\n<p>Two</p>\n```');
    expect(html).toContain('<code>&lt;p&gt;One&lt;/p&gt;\n\n&lt;p&gt;Two&lt;/p&gt;</code>');
  });

  it('renders inline code, links, bold and headings', () => {
    const html = renderBlogMarkdown('## Use `a|b`\n\nSee [the tool](/word-counter) and **`<b>`**.');
    expect(html).toContain('<h2 id="use-a-b">Use <code>a|b</code></h2>');
    expect(html).toContain('<a href="/word-counter">the tool</a>');
    expect(html).toContain('<code>&lt;b&gt;</code>');
  });

  it('keeps bullet and numbered lists apart', () => {
    const html = renderBlogMarkdown('- one\n- two\n\n1. first\n2. second');
    expect(html).toBe('<ul><li>one</li><li>two</li></ul>\n<ol><li>first</li><li>second</li></ol>');
  });

  it('keeps pipes inside inline code within one table cell', () => {
    const html = renderBlogMarkdown('| A | B |\n|---|---|\n| `x|y` | z |');
    expect(html).toContain('<td><code>x|y</code></td><td>z</td>');
  });
});
