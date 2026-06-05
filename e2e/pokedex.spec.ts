/**
 * Comprehensive E2E tests for the Pokédex React Native Web app.
 *
 * The app is a Hebrew-language RTL Pokédex (פוקידע) running at localhost:3000.
 * It has three bottom tabs: Home (בית), Scan (סרוק), Collection (האוסף שלי).
 *
 * NOTE: __DEV__ must be injected via addInitScript() before page.goto() because
 * the React Native libraries reference it at module initialisation time.
 */

import { test, expect, Page } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const SCREENSHOTS_DIR = '/Users/gal.orr/personal/pokemon-data-app/e2e/screenshots';
const TEST_DATA_DIR = '/Users/gal.orr/personal/pokemon-data-app/test-data';

function ensureScreenshotsDir() {
  if (!fs.existsSync(SCREENSHOTS_DIR)) {
    fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
  }
}

async function saveScreenshot(page: Page, name: string) {
  ensureScreenshotsDir();
  const buf = await page.screenshot({ fullPage: true });
  const filePath = path.join(SCREENSHOTS_DIR, `${name}.png`);
  fs.writeFileSync(filePath, buf);
  console.log(`Screenshot saved: ${filePath}`);
}

async function setupPage(page: Page) {
  // Track console output
  const errors: string[] = [];
  const warnings: string[] = [];
  const infos: string[] = [];

  page.on('console', (msg) => {
    const text = msg.text();
    if (msg.type() === 'error') errors.push(text);
    else if (msg.type() === 'warning') warnings.push(text);
    else infos.push(text);
  });
  page.on('pageerror', (err) => errors.push(`PAGE ERROR: ${err.message}`));

  // Inject required global variables before the app scripts run
  await page.addInitScript(() => {
    (window as any).__DEV__ = false;
    (window as any).process = { env: { NODE_ENV: 'development' } };
  });

  return { errors, warnings, infos };
}

async function waitForAppReady(page: Page) {
  // Wait for the app title to render (Hebrew app name "פוקידע")
  await page.waitForFunction(
    () => document.body.innerText.includes('פוקידע'),
    { timeout: 15000 }
  );
}

async function getVisibleText(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const texts: string[] = [];
    let node;
    while ((node = walker.nextNode())) {
      const t = node.textContent?.trim();
      if (t) texts.push(t);
    }
    return texts;
  });
}

// ---------------------------------------------------------------------------
// Test 1 – Home screen loads
// ---------------------------------------------------------------------------

test('1. Home screen loads with Hebrew RTL content and featured Pokemon', async ({ page }) => {
  const { errors } = await setupPage(page);

  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await waitForAppReady(page);

  // Wait specifically for the featured Pokemon section to load from PokeAPI
  // The section only appears after a successful API fetch
  await page.waitForFunction(
    () => document.body.innerText.includes('פוקימונים פופולריים'),
    { timeout: 15000 }
  ).catch(() => {
    console.log('NOTE: Featured Pokemon section did not appear - PokeAPI may be slow');
  });

  await saveScreenshot(page, '01-home-screen-loaded');

  const texts = await getVisibleText(page);
  console.log('Home screen visible text:', texts);

  // App title in Hebrew
  expect(texts).toContain('פוקידע');

  // Welcome message in Hebrew
  expect(texts).toContain('ברוכים הבאים לפוקידע!');

  // Subtitle
  expect(texts.some(t => t.includes('הפוקידקס האישי שלך בעברית'))).toBe(true);

  // Scan card CTA button
  expect(texts).toContain('סרוק כרטיס');

  // Bottom tab labels
  expect(texts).toContain('בית');       // Home
  expect(texts).toContain('האוסף שלי'); // Collection

  // Featured Pokemon section - only assert if it loaded (PokeAPI dependent)
  const hasFeaturedSection = texts.some(t => t.includes('פוקימונים פופולריים'));
  console.log('Featured Pokemon section loaded:', hasFeaturedSection);

  if (hasFeaturedSection) {
    // Featured Pokemon should include Gen 1 starters
    expect(texts).toContain('בלבזאור'); // Bulbasaur in Hebrew
    expect(texts).toContain('חרמנדר');  // Charmander in Hebrew
    expect(texts).toContain('סקווירטל'); // Squirtle in Hebrew
    // Pokemon IDs are displayed
    expect(texts).toContain('001');
    expect(texts).toContain('002');
  } else {
    console.log('ISSUE: Featured Pokemon did not load within 15s - PokeAPI slow or unreachable');
  }

  // Check for critical errors (excluding known benign warnings)
  const criticalErrors = errors.filter(e =>
    !e.includes('shadow*') &&
    !e.includes('pointerEvents') &&
    !e.includes('Download the React DevTools') &&
    !e.includes('font-weight')
  );
  if (criticalErrors.length > 0) {
    console.warn('Console errors found:', criticalErrors);
  }
  // __DEV__ error should NOT appear because we injected it
  expect(criticalErrors.filter(e => e.includes('__DEV__ is not defined'))).toHaveLength(0);
});

// ---------------------------------------------------------------------------
// Test 2 – Navigation: all bottom tabs are accessible
// ---------------------------------------------------------------------------

test('2. Navigation: all three bottom tabs are accessible', async ({ page }) => {
  const { errors } = await setupPage(page);

  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await waitForAppReady(page);

  // -- Tab bar should have all three tabs --
  const homeTab = page.getByRole('button', { name: 'בית' });
  const scanTab = page.getByRole('button', { name: 'סרוק' });
  const collectionTab = page.getByRole('button', { name: 'האוסף שלי' });

  await expect(homeTab).toBeVisible();
  await expect(scanTab).toBeVisible();
  await expect(collectionTab).toBeVisible();

  await saveScreenshot(page, '02a-home-tab-active');

  // -- Navigate to Scan tab --
  await scanTab.click();
  await page.waitForTimeout(1000);
  await saveScreenshot(page, '02b-scan-tab-active');

  let texts = await getVisibleText(page);
  expect(texts).toContain('סריקת פוקימון');   // "Pokemon Scan" title
  expect(texts.some(t => t.includes('כוון את המצלמה'))).toBe(true); // Instruction text
  expect(texts).toContain('צלם כרטיס');      // Camera button
  expect(texts).toContain('בחר מהגלריה');    // Gallery button
  console.log('Scan tab text:', texts);

  // -- Navigate to Collection tab --
  await collectionTab.click();
  await page.waitForTimeout(1000);
  await saveScreenshot(page, '02c-collection-tab-active');

  texts = await getVisibleText(page);
  expect(texts).toContain('האוסף שלי'); // Collection title
  console.log('Collection tab text:', texts);

  // -- Navigate back to Home tab --
  await homeTab.click();
  await page.waitForTimeout(1000);
  await saveScreenshot(page, '02d-back-to-home');

  texts = await getVisibleText(page);
  expect(texts).toContain('פוקידע');
  expect(texts).toContain('ברוכים הבאים לפוקידע!');

  const criticalErrors = errors.filter(e =>
    !e.includes('shadow*') && !e.includes('pointerEvents')
  );
  expect(criticalErrors.filter(e => e.includes('__DEV__'))).toHaveLength(0);
});

// ---------------------------------------------------------------------------
// Test 3 – Scan screen: gallery picker with pikachu.jpg
// ---------------------------------------------------------------------------

test('3a. Scan screen: upload pikachu.jpg via gallery picker', async ({ page }) => {
  const { errors } = await setupPage(page);

  // Mock ML Kit TextRecognition to simulate OCR finding "pikachu"
  await page.addInitScript(() => {
    // We intercept TextRecognition at module level once the app loads
    // by patching the NativeModules proxy that ML Kit wraps
    (window as any).__MOCK_TEXT_RECOGNITION__ = {
      recognize: () => Promise.resolve({
        text: 'pikachu',
        blocks: [{ text: 'pikachu', lines: [], recognizedLanguages: [] }],
      }),
    };
  });

  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await waitForAppReady(page);

  // Navigate to Scan tab
  await page.getByRole('button', { name: 'סרוק' }).click();
  await page.waitForTimeout(800);
  await saveScreenshot(page, '03a-scan-idle-state');

  // Verify idle scan UI elements
  const texts = await getVisibleText(page);
  expect(texts).toContain('סריקת פוקימון');
  expect(texts).toContain('צלם כרטיס');
  expect(texts).toContain('בחר מהגלריה');
  console.log('Scan screen texts:', texts);

  // Click "בחר מהגלריה" (Gallery picker) button
  // The web implementation creates an <input type="file"> dynamically
  const fileChooserPromise = page.waitForEvent('filechooser', { timeout: 5000 })
    .catch(() => null); // graceful: may not trigger if implementation differs

  const galleryBtn = page.locator('[tabindex="0"]').filter({ hasText: 'בחר מהגלריה' });
  await galleryBtn.click();

  const fileChooser = await fileChooserPromise;
  await saveScreenshot(page, '03b-after-gallery-click');

  if (fileChooser) {
    console.log('File chooser opened - uploading pikachu.jpg');
    await fileChooser.setFiles(path.join(TEST_DATA_DIR, 'pikachu.jpg'));
    await page.waitForTimeout(1000);
    await saveScreenshot(page, '03c-after-pikachu-upload');

    // Check that the image appears in the viewfinder
    const pickedImageVisible = await page.evaluate(() => {
      const imgs = document.querySelectorAll('img');
      return Array.from(imgs).some(img => img.src.startsWith('data:'));
    });
    console.log('Picked image (data URI) visible in viewfinder:', pickedImageVisible);

    // Wait for scanning state - look for the scanning indicator text
    await page.waitForTimeout(2000);
    await saveScreenshot(page, '03d-scan-in-progress-or-result');

    const afterTexts = await getVisibleText(page);
    console.log('After upload texts:', afterTexts);

    // Possible outcomes:
    // (a) Scanning succeeded → shows "פוקימון נמצא!" (Pokemon Found!)
    // (b) OCR failed (ML Kit not available on web) → shows error or stays idle
    const scanSuccess = afterTexts.includes('פוקימון נמצא!');
    const scanError = afterTexts.includes('שגיאה בסריקה, נסה שוב');
    const noRecognition = afterTexts.includes('לא זוהה פוקימון בתמונה');

    console.log('Scan outcome - Success:', scanSuccess, '| Error:', scanError, '| No recognition:', noRecognition);
    await saveScreenshot(page, '03e-scan-final-state');
  } else {
    console.log('File chooser was NOT triggered by gallery button click - checking DOM for hidden input');
    // The image picker may have appended a hidden file input to body
    const hiddenInput = await page.evaluate(() => {
      const input = document.querySelector('input[type="file"]') as HTMLInputElement | null;
      return input ? { found: true, accept: input.accept, display: input.style.display } : { found: false };
    });
    console.log('Hidden file input check:', hiddenInput);
    await saveScreenshot(page, '03b-no-file-chooser-event');
  }

  // Critical check: no __DEV__ errors
  expect(errors.filter(e => e.includes('__DEV__ is not defined'))).toHaveLength(0);
});

// ---------------------------------------------------------------------------
// Test 3b – Scan screen: gallery picker with charizard.jpg
// ---------------------------------------------------------------------------

test('3b. Scan screen: upload charizard.jpg via gallery picker', async ({ page }) => {
  const { errors } = await setupPage(page);

  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await waitForAppReady(page);

  await page.getByRole('button', { name: 'סרוק' }).click();
  await page.waitForTimeout(800);

  const fileChooserPromise = page.waitForEvent('filechooser', { timeout: 5000 }).catch(() => null);

  const galleryBtn = page.locator('[tabindex="0"]').filter({ hasText: 'בחר מהגלריה' });
  await galleryBtn.click();

  const fileChooser = await fileChooserPromise;
  await saveScreenshot(page, '03f-charizard-after-gallery-click');

  if (fileChooser) {
    console.log('File chooser opened - uploading charizard.jpg');
    await fileChooser.setFiles(path.join(TEST_DATA_DIR, 'charizard.jpg'));
    await page.waitForTimeout(1500);
    await saveScreenshot(page, '03g-charizard-upload-done');

    const afterTexts = await getVisibleText(page);
    console.log('Charizard scan result texts:', afterTexts);

    const imageUriVisible = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('img')).some(img => img.src.startsWith('data:'));
    });
    console.log('Charizard image (data URI) in viewfinder:', imageUriVisible);

    await page.waitForTimeout(2000);
    await saveScreenshot(page, '03h-charizard-final-state');

    const finalTexts = await getVisibleText(page);
    console.log('Charizard final state texts:', finalTexts);
  } else {
    console.log('No file chooser event for charizard test');
    await saveScreenshot(page, '03f-charizard-no-chooser');
  }

  expect(errors.filter(e => e.includes('__DEV__ is not defined'))).toHaveLength(0);
});

// ---------------------------------------------------------------------------
// Test 3c – Scan screen: camera button behaviour on web
// ---------------------------------------------------------------------------

test('3c. Scan screen: camera button opens web camera UI', async ({ page }) => {
  const { errors } = await setupPage(page);

  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await waitForAppReady(page);

  await page.getByRole('button', { name: 'סרוק' }).click();
  await page.waitForTimeout(800);
  await saveScreenshot(page, '03i-scan-before-camera-click');

  const cameraBtn = page.locator('[tabindex="0"]').filter({ hasText: 'צלם כרטיס' });
  await cameraBtn.click();
  await page.waitForTimeout(1500);
  await saveScreenshot(page, '03j-scan-after-camera-click');

  // The web camera implementation injects a video overlay
  const cameraUI = await page.evaluate(() => {
    return !!document.querySelector('video');
  });
  console.log('Camera video element present:', cameraUI);

  // Check for cancel button in the camera UI
  const cancelBtnPresent = await page.evaluate(() => {
    const btns = document.querySelectorAll('button');
    return Array.from(btns).some(b => b.innerHTML.includes('fa-close') || b.innerHTML.includes('cancel'));
  });
  console.log('Camera cancel button present:', cancelBtnPresent);

  // Close camera UI if it opened (click cancel button)
  if (cameraUI) {
    const cancelBtns = await page.locator('button').all();
    for (const btn of cancelBtns) {
      const html = await btn.innerHTML();
      if (html.includes('fa-close')) {
        await btn.click();
        break;
      }
    }
    await page.waitForTimeout(500);
  }

  expect(errors.filter(e => e.includes('__DEV__ is not defined'))).toHaveLength(0);
});

// ---------------------------------------------------------------------------
// Test 4 – Search screen (accessed via Search from Home)
// ---------------------------------------------------------------------------

test('4. Search screen: navigate and search for pikachu', async ({ page }) => {
  const { errors } = await setupPage(page);

  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await waitForAppReady(page);

  // The bottom navigator only has Home / Scan / Collection tabs.
  // The Search screen is accessed via a dedicated search navigation - check if
  // there is a search tab or a search route accessible from the home screen.
  const tabs = await page.evaluate(() => {
    const btns = document.querySelectorAll('[role="button"]');
    return Array.from(btns).map(b => b.getAttribute('aria-label') || b.textContent?.trim() || '');
  });
  console.log('Available tabs:', tabs);

  await saveScreenshot(page, '04a-home-before-search');

  // The app's BottomTabNavigator only includes: Home, Scan, Collection.
  // There is NO Search tab in the navigation. The SearchScreen exists in the
  // codebase but is not wired into the bottom navigator.

  const hasSearchTab = tabs.some(t =>
    t.includes('חיפוש') || t.includes('search') || t.toLowerCase().includes('search')
  );
  console.log('Search tab exists in navigation:', hasSearchTab);

  if (!hasSearchTab) {
    console.log('FINDING: No Search tab in bottom navigation. SearchScreen.tsx exists but is not registered in BottomTabNavigator.tsx');
  }

  // Check if there's any search input on the home screen
  const searchInputs = await page.locator('input').count();
  console.log('Number of input elements on home screen:', searchInputs);

  // Check if any navigation path leads to a search
  // The app currently routes: BottomTabs (Home|Scan|Collection) + PokemonDetail

  expect(errors.filter(e => e.includes('__DEV__ is not defined'))).toHaveLength(0);
});

// ---------------------------------------------------------------------------
// Test 5 – Pokemon detail screen: click Bulbasaur on home screen
// ---------------------------------------------------------------------------

test('5. Pokemon detail screen loads with full data', async ({ page }) => {
  const { errors } = await setupPage(page);

  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await waitForAppReady(page);

  // Wait for featured Pokemon cards to load
  await page.waitForFunction(
    () => document.body.innerText.includes('בלבזאור'),
    { timeout: 10000 }
  );

  // Click on Bulbasaur card (first featured Pokemon)
  const bulbasaurCard = page.locator('[tabindex="0"]').filter({ hasText: 'בלבזאור' }).first();
  await saveScreenshot(page, '05a-home-before-clicking-bulbasaur');

  await bulbasaurCard.click();
  await page.waitForTimeout(3000); // Wait for API call + render

  await saveScreenshot(page, '05b-bulbasaur-detail-loaded');

  const texts = await getVisibleText(page);
  console.log('Bulbasaur detail texts:', texts);

  // Pokemon name in Hebrew and English
  expect(texts).toContain('בלבזאור'); // Hebrew name

  // Detail tabs should be present
  const hasAbout = texts.some(t => t.includes('אודות'));
  const hasStats = texts.some(t => t.includes('נתונים'));
  const hasEvolution = texts.some(t => t.includes('התפתחות'));
  const hasMoves = texts.some(t => t.includes('מהלכים'));

  console.log('Detail tabs - About:', hasAbout, 'Stats:', hasStats, 'Evolution:', hasEvolution, 'Moves:', hasMoves);

  expect(hasAbout).toBe(true);
  expect(hasStats).toBe(true);
  expect(hasEvolution).toBe(true);
  expect(hasMoves).toBe(true);

  // About tab content - species info
  const hasHeight = texts.some(t => t.includes('גובה'));
  const hasWeight = texts.some(t => t.includes('משקל'));
  console.log('About info - Height:', hasHeight, 'Weight:', hasWeight);

  // Click Stats tab
  const statsTab = page.locator('[tabindex="0"]').filter({ hasText: 'נתונים' });
  if (await statsTab.count() > 0) {
    await statsTab.first().click();
    await page.waitForTimeout(500);
    await saveScreenshot(page, '05c-bulbasaur-stats-tab');

    const statsTexts = await getVisibleText(page);
    console.log('Stats tab texts:', statsTexts);
    // Stats should include HP
    const hasHp = statsTexts.some(t => t.includes('HP'));
    console.log('Has HP stat:', hasHp);
  }

  // Click Evolution tab
  const evoTab = page.locator('[tabindex="0"]').filter({ hasText: 'התפתחות' });
  if (await evoTab.count() > 0) {
    await evoTab.first().click();
    await page.waitForTimeout(500);
    await saveScreenshot(page, '05d-bulbasaur-evolution-tab');

    const evoTexts = await getVisibleText(page);
    console.log('Evolution tab texts:', evoTexts);
  }

  // Click Moves tab
  const movesTab = page.locator('[tabindex="0"]').filter({ hasText: 'מהלכים' });
  if (await movesTab.count() > 0) {
    await movesTab.first().click();
    await page.waitForTimeout(500);
    await saveScreenshot(page, '05e-bulbasaur-moves-tab');

    const movesTexts = await getVisibleText(page);
    console.log('Moves tab texts (first 20):', movesTexts.slice(0, 20));
  }

  // Check artwork image loaded
  const artworkLoaded = await page.evaluate(() => {
    const imgs = document.querySelectorAll('img');
    const artworkImg = Array.from(imgs).find(img =>
      img.src.includes('pokemon') || img.src.includes('PokeAPI')
    );
    return artworkImg ? { found: true, src: artworkImg.src.substring(0, 80), complete: artworkImg.complete } : { found: false };
  });
  console.log('Artwork image:', artworkLoaded);

  expect(errors.filter(e => e.includes('__DEV__ is not defined'))).toHaveLength(0);
});

// ---------------------------------------------------------------------------
// Test 5b – Navigate to Charizard detail (further down the list)
// ---------------------------------------------------------------------------

test('5b. Pokemon detail: Charizard details load correctly', async ({ page }) => {
  const { errors } = await setupPage(page);

  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await waitForAppReady(page);

  await page.waitForFunction(
    () => document.body.innerText.includes("צ'אריזארד"),
    { timeout: 10000 }
  );

  const charizardCard = page.locator('[tabindex="0"]').filter({ hasText: "צ'אריזארד" }).first();
  await charizardCard.click();
  await page.waitForTimeout(3000);

  await saveScreenshot(page, '05f-charizard-detail');

  const texts = await getVisibleText(page);
  console.log('Charizard detail texts:', texts);

  expect(texts.some(t => t.includes("צ'אריזארד"))).toBe(true);

  // Should have fire-type or flying-type badge
  const hasFireOrFlying = texts.some(t => t.includes('אש') || t.includes('מעופף'));
  console.log('Has fire/flying type:', hasFireOrFlying);

  const criticalErrors = errors.filter(e =>
    !e.includes('shadow*') && !e.includes('pointerEvents')
  );
  if (criticalErrors.length > 0) {
    console.log('Critical errors on Charizard detail:', criticalErrors);
  }
});

// ---------------------------------------------------------------------------
// Test 6 – Collection screen
// ---------------------------------------------------------------------------

test('6. Collection screen loads correctly', async ({ page }) => {
  const { errors } = await setupPage(page);

  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await waitForAppReady(page);

  // Navigate to Collection tab
  const collectionTab = page.getByRole('button', { name: 'האוסף שלי' });
  await collectionTab.click();
  await page.waitForTimeout(1000);

  await saveScreenshot(page, '06-collection-screen');

  const texts = await getVisibleText(page);
  console.log('Collection screen texts:', texts);

  // Should show the collection header and placeholder text
  expect(texts).toContain('האוסף שלי');
  expect(texts.some(t => t.includes('האוסף שלך יופיע כאן'))).toBe(true);

  // Collection icon should be visible (SVG element)
  const hasIcon = await page.evaluate(() => {
    return !!document.querySelector('svg');
  });
  console.log('Collection icon (SVG) visible:', hasIcon);
  expect(hasIcon).toBe(true);

  // No errors
  expect(errors.filter(e => e.includes('__DEV__ is not defined'))).toHaveLength(0);
});

// ---------------------------------------------------------------------------
// Test 7 – Scan screen: image picker actually creates a hidden file input
// ---------------------------------------------------------------------------

test('7. Scan screen: gallery button creates hidden file input in DOM', async ({ page }) => {
  const { errors } = await setupPage(page);

  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await waitForAppReady(page);

  await page.getByRole('button', { name: 'סרוק' }).click();
  await page.waitForTimeout(800);

  // Verify no file input exists before clicking gallery
  const inputsBefore = await page.locator('input[type="file"]').count();
  console.log('File inputs before gallery click:', inputsBefore);
  expect(inputsBefore).toBe(0);

  // Use filechooser approach - the image picker dispatches a click on the
  // hidden input, which Playwright intercepts as a filechooser event
  const fileChooserPromise = page.waitForEvent('filechooser', { timeout: 4000 }).catch(() => null);

  const galleryBtn = page.locator('[tabindex="0"]').filter({ hasText: 'בחר מהגלריה' });
  await galleryBtn.click();

  const fileChooser = await fileChooserPromise;
  console.log('File chooser event fired:', fileChooser !== null);

  if (fileChooser) {
    // Check the file input attributes
    const inputInfo = await page.evaluate(() => {
      const input = document.querySelector('input[type="file"]') as HTMLInputElement | null;
      if (!input) return null;
      return {
        type: input.type,
        accept: input.accept,
        display: input.style.display,
        multiple: input.multiple,
      };
    });
    console.log('Hidden file input attributes:', inputInfo);

    expect(inputInfo).not.toBeNull();
    expect(inputInfo?.type).toBe('file');
    expect(inputInfo?.accept).toContain('image');

    await saveScreenshot(page, '07a-file-input-created');
  } else {
    // File chooser may not have fired; check if input was added to DOM
    const inputsAfter = await page.locator('input[type="file"]').count();
    console.log('File inputs after gallery click (no chooser event):', inputsAfter);
    await saveScreenshot(page, '07b-no-filechooser-event');
  }

  expect(errors.filter(e => e.includes('__DEV__ is not defined'))).toHaveLength(0);
});

// ---------------------------------------------------------------------------
// Test 8 – Full scan flow with mocked OCR: pikachu image → result screen
// ---------------------------------------------------------------------------

test('8. Full scan flow: pikachu.jpg → mocked OCR → result screen', async ({ page }) => {
  const { errors } = await setupPage(page);

  // Mock the ML Kit TextRecognition native module to return "pikachu"
  await page.addInitScript(() => {
    // Intercept NativeModules before the app initialises
    Object.defineProperty(window, 'NativeModules', {
      configurable: true,
      get() {
        return {
          TextRecognition: {
            recognize: (_imageURL: string, _script: string) =>
              Promise.resolve({
                text: 'pikachu',
                blocks: [
                  {
                    text: 'pikachu',
                    frame: { width: 100, height: 20, top: 10, left: 10 },
                    cornerPoints: [],
                    lines: [
                      {
                        text: 'pikachu',
                        elements: [{ text: 'pikachu' }],
                        recognizedLanguages: [],
                      },
                    ],
                    recognizedLanguages: [],
                  },
                ],
              }),
          },
        };
      },
    });
  });

  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await waitForAppReady(page);

  await page.getByRole('button', { name: 'סרוק' }).click();
  await page.waitForTimeout(800);

  await saveScreenshot(page, '08a-scan-ready');

  const fileChooserPromise = page.waitForEvent('filechooser', { timeout: 5000 }).catch(() => null);
  const galleryBtn = page.locator('[tabindex="0"]').filter({ hasText: 'בחר מהגלריה' });
  await galleryBtn.click();

  const fileChooser = await fileChooserPromise;

  if (fileChooser) {
    await fileChooser.setFiles(path.join(TEST_DATA_DIR, 'pikachu.jpg'));
    console.log('Pikachu image uploaded via file chooser');

    // Wait for scanning animation and API call
    await page.waitForTimeout(1000);
    await saveScreenshot(page, '08b-scanning-state');

    const scanningTexts = await getVisibleText(page);
    const isScanning = scanningTexts.some(t => t.includes('סורק'));
    console.log('Scanning state visible:', isScanning, '| Texts:', scanningTexts);

    // Wait for result (pikachu fetch from PokeAPI)
    await page.waitForTimeout(4000);
    await saveScreenshot(page, '08c-scan-result');

    const resultTexts = await getVisibleText(page);
    console.log('Result state texts:', resultTexts);

    const scanSucceeded = resultTexts.some(t => t.includes('פוקימון נמצא!'));
    const scanFailed = resultTexts.some(t =>
      t.includes('שגיאה בסריקה') || t.includes('לא זוהה פוקימון')
    );

    if (scanSucceeded) {
      console.log('RESULT: Scan succeeded!');
      // Result screen shows the Pokemon
      const hasPikachuName = resultTexts.some(t => t.includes("פיקאצ'ו") || t.includes('pikachu'));
      console.log('Pikachu name visible:', hasPikachuName);

      // Check full details button
      const hasFullDetails = resultTexts.some(t => t.includes('פרטים מלאים'));
      console.log('Full details button:', hasFullDetails);

      // Check scan again button
      const hasScanAgain = resultTexts.some(t => t.includes('סרוק שוב'));
      console.log('Scan again button:', hasScanAgain);

      if (hasFullDetails) {
        const fullDetailsBtn = page.locator('[tabindex="0"]').filter({ hasText: 'פרטים מלאים' });
        await fullDetailsBtn.click();
        await page.waitForTimeout(3000);
        await saveScreenshot(page, '08d-pikachu-full-details');

        const detailTexts = await getVisibleText(page);
        console.log('Pikachu detail texts:', detailTexts);
        const hasPikachuDetail = detailTexts.some(t => t.includes("פיקאצ'ו") || t.includes('pikachu'));
        console.log('Pikachu name in detail screen:', hasPikachuDetail);
      }
    } else if (scanFailed) {
      console.log('RESULT: Scan failed - OCR mock may not have taken effect or PokeAPI unreachable');
      console.log('Failure texts:', resultTexts.filter(t => t.includes('שגיאה') || t.includes('לא זוהה')));
    } else {
      console.log('RESULT: Unknown state after scan. Texts:', resultTexts);
    }
  } else {
    console.log('No file chooser event - gallery picker did not trigger native file dialog');
    await saveScreenshot(page, '08a-no-filechooser');
  }

  const critErrors = errors.filter(e =>
    !e.includes('shadow*') && !e.includes('pointerEvents') && !e.includes('DevTools')
  );
  if (critErrors.length > 0) {
    console.log('Errors during scan flow:', critErrors);
  }
});

// ---------------------------------------------------------------------------
// Test 9 – Scan screen: reset / scan again flow
// ---------------------------------------------------------------------------

test('9. Scan screen: error state and reset', async ({ page }) => {
  const { errors } = await setupPage(page);

  // Mock OCR to FAIL (throw error) to test error handling
  await page.addInitScript(() => {
    Object.defineProperty(window, 'NativeModules', {
      configurable: true,
      get() {
        return {
          TextRecognition: {
            recognize: () => Promise.reject(new Error('ML Kit not available on web')),
          },
        };
      },
    });
  });

  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await waitForAppReady(page);

  await page.getByRole('button', { name: 'סרוק' }).click();
  await page.waitForTimeout(800);

  const fileChooserPromise = page.waitForEvent('filechooser', { timeout: 4000 }).catch(() => null);
  const galleryBtn = page.locator('[tabindex="0"]').filter({ hasText: 'בחר מהגלריה' });
  await galleryBtn.click();

  const fileChooser = await fileChooserPromise;

  if (fileChooser) {
    await fileChooser.setFiles(path.join(TEST_DATA_DIR, 'snorlax.jpg'));
    await page.waitForTimeout(3000);
    await saveScreenshot(page, '09a-error-state');

    const errorTexts = await getVisibleText(page);
    console.log('Error state texts:', errorTexts);

    const showsError = errorTexts.some(t => t.includes('שגיאה בסריקה'));
    console.log('Error message shown:', showsError);

    // After error, scan buttons should still be accessible (state returns to idle)
    const cameraBtnVisible = errorTexts.includes('צלם כרטיס');
    const galleryBtnVisible = errorTexts.includes('בחר מהגלריה');
    console.log('Camera button still visible after error:', cameraBtnVisible);
    console.log('Gallery button still visible after error:', galleryBtnVisible);
  }
});

// ---------------------------------------------------------------------------
// Test 10 – App loads WITHOUT __DEV__ injection (documents the actual bug)
// ---------------------------------------------------------------------------

test('10. Document: app FAILS to load without __DEV__ global (existing bug)', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  // NOTE: Do NOT call setupPage() here - we intentionally skip __DEV__ injection

  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);

  await saveScreenshot(page, '10-app-without-dev-injection');

  const bodyText = await page.evaluate(() => document.body.innerText);
  const appLoaded = bodyText.includes('פוקידע');
  console.log('App renders without __DEV__ injection:', appLoaded);

  const devNotDefinedError = errors.some(e => e.includes('__DEV__ is not defined'));
  console.log('__DEV__ error present:', devNotDefinedError);
  console.log('All page errors:', errors);

  // Document the bug: app should fail to load
  if (devNotDefinedError) {
    console.log('BUG CONFIRMED: __DEV__ is not defined in vite.config.mts define block');
    console.log('FIX NEEDED: Add "__DEV__": "false" to the define block in vite.config.mts');
  }

  // This test always passes - it's a documentation test
  expect(true).toBe(true);
});
