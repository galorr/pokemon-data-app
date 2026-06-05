import { test, expect } from '@playwright/test';
import * as fs from 'fs';

test('inspect scan screen DOM', async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).__DEV__ = false;
    (window as any).process = { env: { NODE_ENV: 'development' } };
  });

  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);

  // Click scan tab
  await page.getByRole('button', { name: 'סרוק' }).click();
  await page.waitForTimeout(2000);

  const screenshot = await page.screenshot({ fullPage: true });
  fs.writeFileSync('/Users/gal.orr/personal/pokemon-data-app/e2e/screenshots/03-scan-screen.png', screenshot);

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
  console.log('SCAN SCREEN TEXT:', JSON.stringify(allText));

  const inputs = await page.evaluate(() => {
    const allInputs = document.querySelectorAll('input');
    return Array.from(allInputs).map(el => ({
      type: el.type,
      placeholder: el.placeholder,
      accept: el.accept,
      id: el.id,
    }));
  });
  console.log('SCAN SCREEN INPUTS:', JSON.stringify(inputs));

  const buttons = await page.evaluate(() => {
    const btns = document.querySelectorAll('[role="button"], [tabindex="0"]');
    return Array.from(btns).map(el => ({
      text: el.textContent?.trim().substring(0, 60),
      ariaLabel: el.getAttribute('aria-label'),
    }));
  });
  console.log('SCAN SCREEN BUTTONS:', JSON.stringify(buttons, null, 2));

  expect(true).toBe(true);
});

test('inspect search screen DOM', async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).__DEV__ = false;
    (window as any).process = { env: { NODE_ENV: 'development' } };
  });

  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);

  // No "Search" tab visible in tabs - let me check if it exists differently
  // The navigator only has Home, Scan, Collection based on BottomTabNavigator
  // But the prompt mentions Search tab - let's check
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
  console.log('HOME TEXT FOR SEARCH TAB CHECK:', JSON.stringify(allText));

  const screenshot = await page.screenshot({ fullPage: true });
  fs.writeFileSync('/Users/gal.orr/personal/pokemon-data-app/e2e/screenshots/04-home-tabs.png', screenshot);

  expect(true).toBe(true);
});
