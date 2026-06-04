import { Page } from '@playwright/test';

/**
 * Base page object that injects necessary web globals and provides
 * common navigation helpers for the React Native Web Pokedex app.
 */
export class AppPage {
  constructor(protected page: Page) {}

  /**
   * Injects __DEV__ and other globals required for the RN web app to boot
   * without errors. Must be called via addInitScript before goto().
   */
  async setupGlobals() {
    await this.page.addInitScript(() => {
      (window as any).__DEV__ = false;
      (window as any).process = { env: { NODE_ENV: 'development' } };
    });
  }

  async goto() {
    await this.page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
    // Wait for React to hydrate and featured Pokemon to appear
    await this.page.waitForTimeout(3000);
  }

  async clickTabHome() {
    await this.page.getByRole('button', { name: 'בית' }).click();
    await this.page.waitForTimeout(500);
  }

  async clickTabScan() {
    await this.page.getByRole('button', { name: 'סרוק' }).click();
    await this.page.waitForTimeout(500);
  }

  async clickTabCollection() {
    await this.page.getByRole('button', { name: 'האוסף שלי' }).click();
    await this.page.waitForTimeout(500);
  }

  async getVisibleText(): Promise<string[]> {
    return this.page.evaluate(() => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const texts: string[] = [];
      let node;
      while ((node = walker.nextNode())) {
        const text = node.textContent?.trim();
        if (text) texts.push(text);
      }
      return texts;
    });
  }

  async takeScreenshot(name: string) {
    const screenshot = await this.page.screenshot({ fullPage: true });
    const fs = await import('fs');
    fs.writeFileSync(
      `/Users/gal.orr/personal/pokemon-data-app/e2e/screenshots/${name}.png`,
      screenshot
    );
    return screenshot;
  }
}
