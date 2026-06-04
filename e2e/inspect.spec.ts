import { test, expect } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';

test('inspect DOM structure', async ({ page }) => {
  const consoleMessages: string[] = [];
  const consoleErrors: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    } else {
      consoleMessages.push(`[${msg.type()}] ${msg.text()}`);
    }
  });

  page.on('pageerror', (err) => {
    consoleErrors.push(`PAGE ERROR: ${err.message}`);
  });

  await page.goto('/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);

  const screenshot = await page.screenshot({ fullPage: true });
  fs.writeFileSync('/Users/gal.orr/personal/pokemon-data-app/e2e/screenshots/01-home-initial.png', screenshot);

  // Dump inner HTML of body for inspection
  const bodyHtml = await page.evaluate(() => document.body.innerHTML.substring(0, 5000));
  console.log('BODY HTML (first 5000 chars):', bodyHtml);

  // Find all accessible text
  const allText = await page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const texts: string[] = [];
    let node;
    while ((node = walker.nextNode())) {
      const text = node.textContent?.trim();
      if (text) texts.push(text);
    }
    return texts;
  });
  console.log('ALL TEXT NODES:', JSON.stringify(allText, null, 2));

  // Find all role=button elements
  const buttons = await page.evaluate(() => {
    const btns = document.querySelectorAll('[role="button"], button, [accessibilityrole="button"]');
    return Array.from(btns).map(b => ({
      tag: b.tagName,
      text: b.textContent?.trim().substring(0, 50),
      role: b.getAttribute('role'),
      ariaLabel: b.getAttribute('aria-label'),
      testId: b.getAttribute('data-testid'),
    }));
  });
  console.log('BUTTONS:', JSON.stringify(buttons, null, 2));

  console.log('\n=== CONSOLE ERRORS ===');
  consoleErrors.forEach(e => console.log('ERROR:', e));
  console.log('\n=== CONSOLE MESSAGES ===');
  consoleMessages.slice(0, 20).forEach(m => console.log(m));

  // Just pass - this is an inspection test
  expect(true).toBe(true);
});
