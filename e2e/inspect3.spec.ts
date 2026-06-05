import { test, expect } from '@playwright/test';
import * as fs from 'fs';

test('inspect navigation tabs and scan screen', async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).__DEV__ = false;
    (window as any).process = { env: { NODE_ENV: 'development' } };
  });

  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);

  // Find all tab-bar buttons
  const tabs = await page.evaluate(() => {
    const allDivs = document.querySelectorAll('[accessibilityrole="button"], [role="button"]');
    return Array.from(allDivs).map(el => ({
      text: el.textContent?.trim().substring(0, 50),
      ariaLabel: el.getAttribute('aria-label'),
      role: el.getAttribute('role'),
      accessRole: el.getAttribute('accessibilityrole'),
    }));
  });
  console.log('TAB BUTTONS:', JSON.stringify(tabs, null, 2));

  // Find all input elements
  const inputs = await page.evaluate(() => {
    const allInputs = document.querySelectorAll('input');
    return Array.from(allInputs).map(el => ({
      type: el.type,
      placeholder: el.placeholder,
      name: el.name,
      id: el.id,
      accept: el.accept,
    }));
  });
  console.log('INPUTS:', JSON.stringify(inputs, null, 2));

  // Click on Scan tab - look for text "סרוק" in tab bar
  const allClickable = await page.evaluate(() => {
    const items = document.querySelectorAll('[tabindex="0"]');
    return Array.from(items).map(el => ({
      text: el.textContent?.trim().substring(0, 80),
      tabIndex: el.getAttribute('tabindex'),
    }));
  });
  console.log('CLICKABLE (tabindex=0):', JSON.stringify(allClickable, null, 2));

  expect(true).toBe(true);
});
