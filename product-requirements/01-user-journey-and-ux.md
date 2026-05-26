# פוקידע (Pokédex) - User Journey & UX Specification

## 1. Product Vision

**פוקידע** (Poké-Dex in Hebrew) is a mobile app for Android and iOS that turns your phone into a real Pokédex. Point your camera at any Pokémon card, and instantly get the full details on that Pokémon — in Hebrew, both as text and read aloud by voice.

### Core Value Proposition
- Scan a physical Pokémon card with your phone camera
- Get instant Pokémon details in Hebrew (name, power, abilities, evolutions, etc.)
- Hear the information read aloud in Hebrew via text-to-speech
- Fun, delightful experience inspired by the anime Pokédex device

---

## 2. Target Audience

| Segment | Description |
|---------|------------|
| **Primary** | Hebrew-speaking kids (ages 6-14) who collect Pokémon cards |
| **Secondary** | Parents helping kids learn about Pokémon |
| **Tertiary** | Hebrew-speaking Pokémon fans and collectors of all ages |

### Key User Characteristics
- Native Hebrew speakers (RTL interface is mandatory, not optional)
- May have limited English reading ability (kids)
- Want quick, fun interactions — not long setup flows
- Familiar with the Pokédex concept from anime/games

---

## 3. User Journeys

### Journey 1: First Launch & Onboarding

```
App Launch
  → Splash Screen (Pokédex animation, Pokéball opening)
  → Welcome Screen (Hebrew RTL layout)
     "!ברוכים הבאים לפוקידע"
     "הפוקידקס האישי שלך בעברית"
  → Feature Highlights (3 swipeable cards, right-to-left):
     Card 1: "סרוק כרטיס פוקימון" (Scan a Pokémon card) — camera icon
     Card 2: "גלה מידע בעברית" (Discover info in Hebrew) — text icon
     Card 3: "שמע בקול רם" (Hear it out loud) — speaker icon
  → Camera Permission Request
     "פוקידע צריך גישה למצלמה כדי לסרוק כרטיסי פוקימון"
     (Pokédex needs camera access to scan Pokémon cards)
  → Main Screen (ready to scan)
```

**Design Notes:**
- Onboarding is skippable after first time
- Total onboarding: under 30 seconds
- No account/registration required to use the app

---

### Journey 2: Core Scanning Flow (Primary Journey)

```
Main Screen
  → Tap "סרוק כרטיס" (Scan Card) — large, centered button
  → Camera Viewfinder Opens:
     - Full-screen camera feed
     - Card-shaped frame overlay (guides placement)
     - Instruction text: "כוון את המצלמה אל הכרטיס" (Point camera at the card)
     - Flashlight toggle (bottom-left)
  → Card Detected:
     - Frame overlay turns green
     - Haptic vibration (short buzz)
     - Pokéball animation on screen
  → Processing (<2 seconds):
     - Pokéball spin animation
     - "...מזהה פוקימון" (Identifying Pokémon...)
  → Result Screen:
     ┌──────────────────────────────────┐
     │         [Pokemon Artwork]         │
     │                                   │
     │    🔊  צ'אריזארד  #006           │
     │         Charizard                 │
     │                                   │
     │    [אש 🔥]  [מעופף 🦅]           │
     │                                   │
     │  "פוקימון להבה. הזנב הלוהט שלו   │
     │   מעיד על מצב הרוח והבריאות שלו" │
     │                                   │
     │  ───────────────────────────────  │
     │  כוח: ⬛⬛⬛⬛⬛⬛⬛⬛⬜⬜ 84       │
     │  הגנה: ⬛⬛⬛⬛⬛⬛⬛⬜⬜⬜ 78      │
     │  מהירות: ⬛⬛⬛⬛⬛⬛⬛⬛⬛⬜ 100   │
     │                                   │
     │  [📖 פרטים מלאים]  [📷 סרוק שוב] │
     └──────────────────────────────────┘
  → Auto-TTS reads the Pokémon name and description aloud in Hebrew
  → User can tap 🔊 to replay voice at any time
```

**Key UX Decisions:**
- Auto-read on scan result (can be toggled off in settings)
- Show Hebrew name prominently, English name as subtitle
- Type badges with colors and Hebrew labels
- Quick stats preview with full details one tap away
- "Scan Another" always visible for fast repeat scanning

---

### Journey 3: Full Pokémon Details

```
Result Screen → Tap "פרטים מלאים" (Full Details)
  → Detail Screen (tabbed layout, RTL):

  ┌──────────────────────────────────┐
  │  ← צ'אריזארד #006          🔊   │
  │  [Pokemon Hero Image]            │
  │  [אש 🔥] [מעופף 🦅]             │
  │                                   │
  │  [אודות] [נתונים] [התפתחות] [מהלכים] [מחיר] │
  │  ─────────────────────────────── │
  │                                   │
  │  TAB: אודות (About)              │
  │  גובה: 1.7 מ'                    │
  │  משקל: 90.5 ק"ג                  │
  │  סוג: פוקימון להבה               │
  │  יכולות: להבה / כוח שמש          │
  │                                   │
  │  תיאור:                          │
  │  "צ'אריזארד מעופף בשמיים ומחפש   │
  │   יריבים חזקים. הלהבות שלו יכולות│
  │   להמיס כמעט כל דבר"             │
  │                                   │
  │  TAB: נתונים (Stats)             │
  │  HP:        ████████░░  78        │
  │  התקפה:     ████████░░  84        │
  │  הגנה:      ███████░░░  78        │
  │  התקפה מ':  █████████░  109       │
  │  הגנה מ':   ████████░░  85        │
  │  מהירות:    ██████████  100       │
  │  סה"כ:                  534       │
  │                                   │
  │  TAB: התפתחות (Evolution)         │
  │  [חרמנדר] →Lv.16→ [צ'רמליון]     │
  │            →Lv.36→ [צ'אריזארד]   │
  │                                   │
  │  TAB: מהלכים (Moves)              │
  │  שריטה    | נורמלי | כוח 40      │
  │  שלהבת    | אש     | כוח 60      │
  │  להבות    | אש     | כוח 90      │
  │                                   │
  │  TAB: מחיר (Price)               │
  │  💰 מחיר הכרטיס (אם זמין):       │
  │  TCGPlayer:  $45.00              │
  │  CardMarket: €38.50              │
  │  מגמה: 📈 +12% (30 יום אחרונים)  │
  │                                   │
  │  ⚠️ המחירים מתעדכנים אוטומטית    │
  │  עדכון אחרון: 15.03.2026         │
  └──────────────────────────────────┘
```

**Tab Details:**

| Tab | Hebrew | Content |
|-----|--------|---------|
| About | אודות | Height, weight, species, abilities, Pokédex description |
| Stats | נתונים | HP, Attack, Defense, Sp.Atk, Sp.Def, Speed — bar charts |
| Evolution | התפתחות | Visual chain with sprites, levels/conditions |
| Moves | מהלכים | Key moves table: name, type, power |
| Price | מחיר | Card market price from TCGPlayer/CardMarket (shown only if available) |

**TTS on Detail Screen:**
- Speaker icon (🔊) in header reads the current tab content aloud
- Tap any text section to hear just that section
- Reading follows Hebrew right-to-left flow

---

### Journey 4: Browse & Search (Non-Scan Path)

```
Bottom Navigation → Tab "חיפוש" (Search)
  → Search Screen:
     ┌──────────────────────────────────┐
     │  🔍 חפש פוקימון...              │
     │                                   │
     │  סינון לפי סוג:                  │
     │  [אש🔥] [מים💧] [דשא🌿] [חשמל⚡] │
     │  [נורמלי] [קרח❄️] [דרקון🐉] ... │
     │                                   │
     │  ┌─────┐ ┌─────┐ ┌─────┐        │
     │  │#001 │ │#004 │ │#007 │        │
     │  │בלבזאור│ │חרמנדר│ │סקווירטל│   │
     │  │ 🌿  │ │ 🔥  │ │ 💧  │        │
     │  └─────┘ └─────┘ └─────┘        │
     │  ┌─────┐ ┌─────┐ ┌─────┐        │
     │  │#025 │ │#039 │ │#143 │        │
     │  │פיקאצ'ו│ │פאפי │ │סנורלקס│    │
     │  │ ⚡  │ │ 🧚  │ │ ⬜  │        │
     │  └─────┘ └─────┘ └─────┘        │
     └──────────────────────────────────┘
  → Tap any card → Detail Screen (same as Journey 3)
```

**Search Features:**
- Search by Hebrew name or English name
- Filter by type (colored chips, scrollable)
- Filter by generation (דור 1, דור 2, etc.)
- Grid layout of Pokémon cards, 3 per row
- Type-colored background per card
- Infinite scroll with lazy loading

---

### Journey 5: Collection / Scanned History

```
Bottom Navigation → Tab "האוסף שלי" (My Collection)
  → Collection Screen:
     ┌──────────────────────────────────┐
     │  האוסף שלי                       │
     │  נסרקו: 47 / 890 פוקימונים      │
     │  ████░░░░░░░░░░░░░░░░  5.3%     │
     │                                   │
     │  [הכל] [אש🔥] [מים💧] [דשא🌿]   │
     │                                   │
     │  ┌────────────────────────┐      │
     │  │ צ'אריזארד  #006  🔥   │      │
     │  │ נסרק: 15.03.2026      │      │
     │  └────────────────────────┘      │
     │  ┌────────────────────────┐      │
     │  │ פיקאצ'ו    #025  ⚡   │      │
     │  │ נסרק: 14.03.2026      │      │
     │  └────────────────────────┘      │
     └──────────────────────────────────┘
```

**Collection Features:**
- Shows all previously scanned Pokémon
- Progress bar (X out of total discovered)
- Filter by type
- Scan date on each entry
- Tap to view full details

---

## 4. Navigation Architecture

### Bottom Navigation Bar (RTL order, right-to-left)

```
┌──────────────────────────────────────────┐
│  [האוסף שלי]  [חיפוש]  [📷 סרוק]  [בית] │
│   Collection    Search    Scan     Home   │
└──────────────────────────────────────────┘
```

| Position (RTL) | Hebrew | English | Icon |
|----------------|--------|---------|------|
| Far right | בית | Home | 🏠 |
| Center-right | סרוק | Scan | 📷 (prominent, elevated) |
| Center-left | חיפוש | Search | 🔍 |
| Far left | האוסף שלי | My Collection | 📋 |

**The Scan button is elevated/larger** — it's the primary action and should be visually prominent (similar to a FAB - Floating Action Button).

---

## 5. RTL & Hebrew Design System

### Layout Rules
- **All layouts are RTL by default** — content flows right-to-left
- Use `start/end` semantics, never `left/right`
- Back navigation arrow points **right** (→)
- Forward/next arrow points **left** (←)
- Swipe **right** to go back, swipe **left** to advance
- Navigation drawer opens from the **right**

### Typography
- **Primary font**: System Hebrew font (SF Hebrew on iOS, Noto Sans Hebrew on Android)
- **No bold/italic for emphasis** — use font size increase (10%) or overline
- Plan for 20-30% text expansion compared to English
- Numbers remain left-to-right within RTL context
- Pokémon names: Hebrew transliteration primary, English subtitle

### Mixed Content Handling
- Pokémon names in Hebrew: צ'אריזארד (Charizard)
- English name shown as smaller subtitle for reference
- Numbers (stats, Pokédex #) rendered left-to-right
- Type names in Hebrew with colored badges

### Color System (Pokémon Type Colors)

| Type | Hebrew | Color |
|------|--------|-------|
| Normal | נורמלי | `#AAB09F` |
| Fire | אש | `#EA7A3C` |
| Water | מים | `#539AE2` |
| Grass | דשא | `#71C558` |
| Electric | חשמל | `#E5C531` |
| Ice | קרח | `#70CBD4` |
| Fighting | קרב | `#CB5F48` |
| Poison | רעל | `#B468B7` |
| Ground | קרקע | `#CC9F4F` |
| Flying | מעופף | `#7DA6DE` |
| Psychic | פסיכי | `#E5709B` |
| Bug | חרק | `#94BC4A` |
| Rock | סלע | `#B2A061` |
| Ghost | רוח | `#846AB6` |
| Dragon | דרקון | `#6A7BAF` |
| Dark | חושך | `#736C75` |
| Steel | פלדה | `#89A1B0` |
| Fairy | פיה | `#E397D1` |

### App Theme
- **Primary color**: Red `#DC0A2D` (classic Pokédex red)
- **Secondary color**: Dark red `#A00020`
- **Background**: White `#FFFFFF`
- **Surface**: Light gray `#F5F5F5`
- **Text primary**: Dark `#212121`
- **Text secondary**: Gray `#757575`

---

## 6. Scanning UX Specifications

### Camera Viewfinder
- Full-screen camera preview
- Semi-transparent dark overlay with card-shaped cutout in center
- Cutout matches standard Pokémon card aspect ratio (6.3 × 8.8 cm ≈ 2.5:3.5)
- Corner markers on the cutout (rounded corners, white/green)
- Instruction text above cutout: "כוון את הכרטיס למסגרת" (Align card to frame)

### Recognition States
| State | Visual | Haptic | Audio |
|-------|--------|--------|-------|
| Searching | White corner markers, pulsing | None | None |
| Card detected | Green corner markers | Short vibration | Subtle chime |
| Processing | Pokéball spin animation | None | None |
| Success | Full result screen | Success vibration | Pokédex beep |
| Failed | Red corners, error message | Error vibration | None |

### Fallback on Failed Scan
```
Scan Failed
  → "לא הצלחנו לזהות את הכרטיס" (We couldn't identify the card)
  → "נסה שוב" (Try again) button
  → "חפש ידנית" (Search manually) button → opens search screen
  → Tips: "נסה לוודא תאורה טובה ושהכרטיס בפוקוס"
           (Try to ensure good lighting and the card is in focus)
```

### Scanning Constraints
- Must work through card sleeves/protectors
- Must work in varied lighting conditions
- Should work for all Pokémon TCG card sets
- Target recognition time: <2 seconds
- Target accuracy: >90%

---

## 7. Text-to-Speech (TTS) Specifications

### Voice Behavior
- **Language**: Hebrew (he-IL)
- **Voice**: Natural, warm voice (not robotic)
- **Auto-read**: On scan result, automatically reads Pokémon name + description
- **Manual trigger**: Tap 🔊 icon on any screen to read content

### What Gets Read Aloud
| Screen | Auto-read | Content Read |
|--------|-----------|-------------|
| Scan Result | Yes (default on) | Name + short description |
| Detail - About | No (tap to trigger) | Full about section |
| Detail - Stats | No (tap to trigger) | "HP: 78, התקפה: 84, הגנה: 78..." |
| Detail - Evolution | No (tap to trigger) | "חרמנדר מתפתח לצ'רמליון ברמה 16, ואז לצ'אריזארד ברמה 36" |
| Detail - Moves | No (tap to trigger) | Move names and types |

### TTS Controls
- Play/Pause toggle
- Speed adjustment: 0.75x, 1x (default), 1.25x, 1.5x
- Stop button
- Visual text highlighting synchronized with speech (word-level)

### TTS Settings (in app settings)
- Auto-read on scan: On/Off (default: On)
- Voice speed: slider
- Voice selection (if multiple Hebrew voices available)

---

## 8. Screen Inventory

| # | Screen | Purpose |
|---|--------|---------|
| 1 | Splash | App launch animation |
| 2 | Onboarding (×3) | Feature introduction slides |
| 3 | Home | Main screen with scan button |
| 4 | Camera/Scanner | Card scanning viewfinder |
| 5 | Scan Result | Quick Pokémon summary after scan |
| 6 | Pokémon Detail | Full tabbed detail view (4 tabs) |
| 7 | Search/Browse | Search and filter Pokémon list |
| 8 | My Collection | Scanned Pokémon history |
| 9 | Settings | TTS config, language, about |

---

## 9. Accessibility

- **TTS built-in** — core feature, not an afterthought
- **Large touch targets** — minimum 48×48dp
- **High contrast** — all text meets WCAG AA contrast ratios
- **Screen reader support** — full VoiceOver (iOS) and TalkBack (Android) compatibility
- **No reliance on color alone** — type badges have text labels alongside colors
- **Font scaling** — supports system font size preferences

---

## 10. Key UX Principles

1. **Speed first** — Scan results in <2 seconds. Every interaction feels instant.
2. **Hebrew native** — RTL from day one, not an afterthought. Hebrew is the primary language.
3. **Delight** — Pokéball animations, type colors, sound effects make it fun.
4. **Voice-first for kids** — Kids who can't read well can hear everything.
5. **No barriers** — No account required. No paywall on scanning. Camera permission is the only ask.
6. **Forgiveness** — Failed scan? Offer manual search immediately. Never a dead end.
7. **Progressive disclosure** — Show key info first, details on demand via tabs.
