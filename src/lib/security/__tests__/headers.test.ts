import { describe, expect, it } from 'vitest';
import { checkHeaders, parseHeaders } from '../headers';

const find = (text: string, name: string) => checkHeaders(text).find((f) => f.name === name)!;

describe('parseHeaders', () => {
  it('uses the last response when curl followed a redirect', () => {
    const h = parseHeaders('HTTP/1.1 301 Moved\r\nx-frame-options: DENY\r\nlocation: https://x/\r\n\r\nHTTP/2 200\r\nserver: nginx\r\n\r\n');
    expect(h.has('x-frame-options')).toBe(false);
    expect(h.get('server')).toEqual(['nginx']);
  });
  it('reads dev tools rows with the value on the next line, and curl -v', () => {
    expect(parseHeaders('x-content-type-options:\nnosniff\nserver:\nVercel').get('x-content-type-options')).toEqual(['nosniff']);
    expect(parseHeaders('< HTTP/2 200\n< x-frame-options: DENY').get('x-frame-options')).toEqual(['DENY']);
  });
  it('keeps repeated headers', () => {
    expect(parseHeaders('set-cookie: a=1\nSet-Cookie: b=2').get('set-cookie')).toHaveLength(2);
  });
  it('finds nothing in ordinary text', () => {
    expect(checkHeaders('hello world')).toEqual([]);
  });
});

describe('checkHeaders', () => {
  it('rates HSTS by its lifetime', () => {
    expect(find('strict-transport-security: max-age=31536000', 'Strict-Transport-Security').status).toBe('good');
    expect(find('strict-transport-security: max-age=86400', 'Strict-Transport-Security')).toMatchObject({ status: 'improve', text: expect.stringContaining('1 day') });
    expect(find('strict-transport-security: max-age=0', 'Strict-Transport-Security').status).toBe('bad');
    expect(find('server: x', 'Strict-Transport-Security').status).toBe('missing');
    expect(find('strict-transport-security: max-age=31536000; preload', 'Strict-Transport-Security').status).toBe('improve');
  });
  it('spots weak script rules, and accepts unsafe-inline next to a nonce', () => {
    const csp = (v: string) => find(`content-security-policy: ${v}`, 'Content-Security-Policy');
    expect(csp("default-src 'self'; script-src 'self' 'unsafe-inline'; base-uri 'self'").text).toContain('unsafe-inline');
    expect(csp("script-src 'nonce-abc' 'unsafe-inline'; object-src 'none'; base-uri 'none'").status).toBe('good');
    expect(csp("default-src 'self' https:; base-uri 'self'").status).toBe('improve');
    expect(csp("img-src 'self'").text).toContain('nothing about scripts');
    expect(find("content-security-policy-report-only: default-src 'self'", 'Content-Security-Policy').status).toBe('improve');
  });
  it('accepts frame-ancestors in place of X-Frame-Options', () => {
    expect(find("content-security-policy: frame-ancestors 'none'", 'X-Frame-Options').status).toBe('good');
    expect(find('content-security-policy: frame-ancestors *', 'X-Frame-Options').status).toBe('bad');
    expect(find('x-frame-options: ALLOW-FROM https://a.com', 'X-Frame-Options').status).toBe('bad');
  });
  it('hides cookie values and lists missing flags', () => {
    const cookie = find('set-cookie: session=secret123; Path=/; Secure', 'Set-Cookie');
    expect(cookie.text).toContain('HttpOnly, SameSite');
    expect(cookie.value).not.toContain('secret123');
  });
  it('uses the last referrer policy the browser knows', () => {
    expect(find('referrer-policy: no-referrer, strict-origin-when-cross-origin', 'Referrer-Policy').status).toBe('good');
    expect(find('referrer-policy: unsafe-url', 'Referrer-Policy').status).toBe('bad');
  });
  it('puts problems first', () => {
    const all = checkHeaders('x-content-type-options: nosniff\nreferrer-policy: unsafe-url');
    expect(all[0].name).toBe('Referrer-Policy');
    expect(all[all.length - 1].status).toBe('good');
  });
});
