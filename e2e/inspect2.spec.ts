import { test, expect } from '@playwright/test';
import * as fs from 'fs';

test('deep inspect with longer wait', async ({ page }) => {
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

  // Inject __DEV__ before loading
  await page.addInitScript(() => {
    (window as any).__DEV__ = false;
    (window as any).process = { env: { NODE_ENV: 'development' } };
  });

  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(5000);

  const screenshot = await page.screenshot({ fullPage: true });
  fs.writeFileSync('/Users/gal.orr/personal/pokemon-data-app/e2e/screenshots/02-home-with-devfix.png', screenshot);

  const bodyHtml = await page.evaluate(() => document.body.innerHTML.substring(0, 8000));
  console.log('BODY HTML:', bodyHtml);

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
  console.log('ALL TEXT:', JSON.stringify(allText));

  console.log('CONSOLE ERRORS:', consoleErrors);
  console.log('CONSOLE MESSAGES:', consoleMessages.slice(0, 30));

  expect(true).toBe(true);
});
