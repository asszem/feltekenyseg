# Wording update plan: “A partnerem féltékeny”

## Goal

Make the second main pathway describe the intended situation accurately: **the visitor's partner is experiencing jealousy, particularly in relation to the visitor's connections with other people**.

Use these two labels consistently across the website:

- **Én vagyok féltékeny**
- **A partnerem féltékeny**

The first-person label is concise enough for navigation and buttons. Use a fuller sentence in explanatory copy to clarify the context.

## Editorial rules

1. Use **„A partnerem féltékeny”** for short navigation labels, homepage buttons and compact card titles.
2. Use **„Amikor a partnerem féltékeny”** for section headings and exercise titles.
3. In explanatory copy, prefer **„amikor a partnered féltékenységet él át a másokkal való kapcsolataid vagy kapcsolódásaid miatt”** or a natural variation of it.
4. Address the visitor directly and consistently in the second-person singular in the guide (for example: „meghallgathatod”, „megkérdezheted”, „vállalhatsz”).
5. Keep the tone compassionate and non-judgmental. Acknowledge the partner's feelings while making the visitor's autonomy and boundaries explicit.
6. Do not imply that the visitor is responsible for eliminating the partner's jealousy or must agree to every request.
7. Keep technical anchors and element IDs unchanged. Visible wording can change without changing URL fragments.

---

## 1. Main navigation

**File:** `index.html`

Update both desktop and mobile navigation labels.

| Current text | Replace with |
|---|---|
| `Ha rám féltékenyek` | `A partnerem féltékeny` |

Apply the replacement to:

- `.desktop-nav a[href="#when-partner-is-jealous"]`
- `.mobile-nav a[href="#when-partner-is-jealous"]`

**Keep the link target unchanged:** `#when-partner-is-jealous`.

---

## 2. Homepage

**File:** `content/home/page.json`

### 2.1. Main pathway button

Replace:

```html
<a href="#when-partner-is-jealous">Rám féltékenyek</a>
```

With:

```html
<a href="#when-partner-is-jealous">A partnerem féltékeny</a>
```

Keep the `href` unchanged.

### 2.2. Related-content link

Replace the current short link text:

```html
<a href="#when-partner-is-jealous">Ha a partnered féltékeny…</a>
```

With:

```html
<a href="#when-partner-is-jealous">Ha a partnered féltékenységet él át…</a>
```

### 2.3. Optional clearer description for the related link

If the related-link list is being expanded from a short label into a descriptive link, use:

> Ha a partnered féltékenységet él át, és szeretnéd megérteni, hogyan tudod támogatni őt a saját határaid megtartása mellett…

The link should still point to `#when-partner-is-jealous`.

---

## 3. Partner guide: title and introduction

**File:** `content/partner-guide/page.json`

### 3.1. Section heading

Replace:

```html
<h2>Ha rám féltékenyek</h2>
```

With:

```html
<h2>Amikor a partnerem féltékeny</h2>
```

Keep the section ID unchanged:

```html
<section id="when-partner-is-jealous">
```

### 3.2. Replace the introductory paragraphs

Replace the existing introductory paragraphs with the following copy:

> Ez az útmutató ahhoz a helyzethez szól, amikor a partnered féltékenységet él át a másokkal való kapcsolataid vagy kapcsolódásaid miatt. Abban segít, hogyan tudod meghallgatni és támogatni őt úgy, hogy közben a saját igényeid és határaid is helyet kapjanak.
>
> Amikor a partnered féltékeny, könnyen érezheted úgy, hogy védekezned vagy magyarázkodnod kell. Közben az ő érzése is figyelmet érdemel. Megpróbálhatod megérteni, mi fáj neki, és közösen kereshettek olyan megoldást, amely mindkettőtök számára vállalható.
>
> Az, hogy komolyan veszed a partnered érzéseit, nem jelenti azt, hogy minden kérésére igent kell mondanod. Lehetsz figyelmes és támogató úgy is, hogy közben megtartod a saját szabadságodat és határaidat.

The wording should make the situation clear without suggesting that jealousy itself is blameworthy.

---

## 4. Partner guide: section headings and list labels

**File:** `content/partner-guide/page.json`

Apply these wording changes:

| Current heading or label | Replace with |
|---|---|
| `Hat lépés a kapcsolódáshoz` | `Hogyan reagálj, ha a partnered féltékeny?` |
| `3. Kérdezz rá a szükségletre` | `3. Kérdezd meg, mire lenne szüksége` |
| `6. Nézzetek rá később újra` | `6. Térjetek vissza rá később is` |
| `Amit vállalhatok – és amit nem` | `Miben tudod támogatni, és hol vannak a határaid?` |
| `Vállalhatom:` | `Amit vállalhatsz:` |
| `Nem kell automatikusan vállalnom:` | `Amit nem kell automatikusan vállalnod:` |
| `Lehetséges alternatíva` (communication table header) | `Egy lehetséges, együttérző válasz` |

Review the surrounding sentences after changing the headings so the whole section consistently addresses the visitor as „te”. Preserve the meaning and existing examples unless a grammatical adjustment is required.

---

## 5. Partner guide: exercise link

**File:** `content/partner-guide/page.json`

Find the related link currently pointing to `#partner-jealous`:

```html
<a href="#partner-jealous">Amikor a partnerem féltékeny</a>
```

Change only its visible label to:

```html
<a href="#partner-jealous">Gyakorlat: Felkészülés egy nehéz beszélgetésre</a>
```

Keep `href="#partner-jealous"` unchanged. The destination is the practical exercise; the new label makes that purpose clear.

---

## 6. Partner guide: controlling behaviour warning

**File:** `content/partner-guide/page.json`

### 6.1. Warning heading

Replace:

```html
<h3>Amikor a féltékenység kontrollá válik</h3>
```

With:

```html
<h3>Amikor a féltékenység kontrolláló viselkedéshez vezet</h3>
```

Keep the explanatory text and warning signs. The key distinction must remain clear: **feeling jealousy is not itself abuse; controlling or intimidating behaviour can threaten another person's freedom and safety.**

### 6.2. Contextual support link

Within this warning block, replace the generic link label:

```html
<a href="#support">További segítség</a>
```

With:

```html
<a href="#support">Segítségkérési lehetőségek</a>
```

Keep the destination unchanged.

---

## 7. Exercise data

**File:** `content/exercises/exercises.json`

The existing exercise record already uses the title:

```json
"title": "Amikor a partnerem féltékeny"
```

This wording is appropriate. **No title change is required.**

Check that its generated card and any related-link labels remain consistent with the new terminology. Keep the exercise ID `partner-jealous` unchanged.

---

## 8. Keep the documentation consistent

The repository's two Hungarian planning documents still contain the old pathway wording. Update them so future content edits do not reintroduce the misleading label.

### 8.1. Structural plan

**File:** `docs/specification/feltekenyseg-weboldal-strukturaterv.md`

Update the navigation tree, section title, descriptions and acceptance criteria wherever the old label appears.

Use:

- Short navigation/pathway label: **„A partnerem féltékeny”**
- Full section title: **„Amikor a partnerem féltékeny”**
- Explanatory description: **„amikor a partnerem féltékenységet él át a másokkal való kapcsolataim vagy kapcsolódásaim miatt”**

Also replace wording such as „amikor a partnerem féltékeny rám”, because it describes a different situation.

### 8.2. Content specification

**File:** `docs/specification/feltekenyseg-weboldal-tartalmi-specifikacio.md`

Update:

- The homepage route description currently labelled „Rám féltékenyek”.
- The heading of section 4.
- The related-section references in the exercise descriptions.
- The final content checklist and any other occurrences of the old wording.

Use the same short label, section title and explanatory phrasing listed above. Preserve the substantive content and exercise structure.

---

## 9. Repository-wide consistency check

Search the repository for the old and potentially ambiguous wording. Review each match in context; do not perform a blind global replacement because some sentences may need a grammatical rewrite.

Suggested search:

```bash
rg -n 'Rám féltékenyek|Ha rám féltékenyek|partnerem féltékeny rám' .
```

Expected result after the update:

- No visible navigation, button, heading or documentation label says „Rám féltékenyek” or „Ha rám féltékenyek”.
- No explanatory sentence accidentally describes the situation as the partner being jealous *of the visitor*.
- The intended situation is consistently described as the partner experiencing jealousy in relation to the visitor's connections with others.

---

## 10. Acceptance checklist

- [ ] Desktop navigation displays „A partnerem féltékeny”.
- [ ] Mobile navigation displays „A partnerem féltékeny”.
- [ ] The homepage's second primary pathway button displays „A partnerem féltékeny”.
- [ ] The homepage related link says „Ha a partnered féltékenységet él át…”.
- [ ] The partner guide heading is „Amikor a partnerem féltékeny”.
- [ ] The partner guide introduction clearly explains the situation and preserves the balance between empathy and personal boundaries.
- [ ] Partner-guide headings and list labels consistently address the visitor in the second person.
- [ ] The communication table header reads „Egy lehetséges, együttérző válasz”.
- [ ] The exercise link reads „Gyakorlat: Felkészülés egy nehéz beszélgetésre”.
- [ ] The warning heading reads „Amikor a féltékenység kontrolláló viselkedéshez vezet”.
- [ ] The contextual support link reads „Segítségkérési lehetőségek”.
- [ ] The exercise title „Amikor a partnerem féltékeny” remains unchanged.
- [ ] The anchors `#when-partner-is-jealous` and `#partner-jealous` remain unchanged and working.
- [ ] Both Hungarian specification documents use the updated terminology.
- [ ] A repository-wide search finds no remaining misleading visible labels or descriptions.
- [ ] The site builds successfully and all relevant links work on GitHub Pages.

## Out of scope

- Do not change the overall meaning or advice in the partner guide.
- Do not change the technical IDs, URL fragments or exercise IDs.
- Do not change the first pathway label „Én vagyok féltékeny”.
- Do not alter the safety guidance about controlling behaviour beyond the heading and link-label changes specified above.
- Do not commit or push changes as part of this wording task unless separately authorised.
