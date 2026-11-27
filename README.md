# Maison Sillage

A static botanical fragrance boutique built with plain HTML, CSS, and JavaScript. Designed for zero-build hosting on GitHub Pages under a project subpath such as `https://YOUR-USERNAME.github.io/maison-sillage/`.

## Project Structure

```text
.
├── index.html          # Homepage with featured collection & atelier story
├── shop.html           # All 12 perfumes with search, family filter, and price sort
├── product.html        # Product detail view with olfactory note pyramid
├── cart.html           # Shopping bag, quantity controls, and Demo Checkout
├── signin.html         # Public Demo account sign-in page
├── dashboard.html      # Demo collector profile, saved perfumes, and sample orders
├── .nojekyll           # Ensures GitHub Pages serves static files without Jekyll
├── css/
│   └── styles.css      # Responsive ivory, espresso, and muted bronze stylesheet
├── js/
│   ├── perfumes.js     # Single editable catalogue file (12 fictional perfumes)
│   ├── auth.js         # Isolated Demo account logic (no passwords stored in browser)
│   ├── store.js        # Local browser state (bag, saved perfumes, sample orders)
│   └── app.js          # Interactive page controllers
└── images/             # Local studio photographs (.jpg) & flacon artworks (.svg)
```

---

## 1. Open in VS Code and Preview Locally

No `npm install`, Node server, or build step is required.

1. Download or clone this repository and open the folder in **Visual Studio Code** (`File → Open Folder...`).
2. To preview locally with clean relative URLs:
   - **Option A (VS Code Live Server extension):** Install the *Live Server* extension (`ritwickdey.LiveServer`), right-click `index.html`, and select **Open with Live Server**.
   - **Option B (Built-in Python server):** Open the VS Code terminal and run:
     ```bash
     python3 -m http.server 8000
     ```
     Then visit `http://localhost:8000` in your browser.
   - **Option C (Test under `/maison-sillage/` subpath locally):** Create a temporary parent folder or serve from one directory above `maison-sillage/` and open `http://localhost:8000/maison-sillage/index.html`.

---

## 2. Demo Login Details & Customizing the Catalogue

### Demo Account Login Details
The **Demo account** credentials are displayed publicly on `signin.html` and defined in `js/auth.js`:

- **Username:** `claire.atelier`
- **Password:** `sillage-demo-2026`

> **Note:** `js/auth.js` is an isolated client-side demo file. It never stores passwords in `localStorage` and does not provide real security or private account protection—it only toggles a non-sensitive demo session flag alongside cart items, saved fragrances, and sample orders. You can replace `js/auth.js` with a real authentication provider later.

### Editing Perfume Names, Prices, Notes, and Images
Open `js/perfumes.js` and edit any entry in the `window.MAISON_SILLAGE_PERFUMES` array:

- **`name`**: Display title of the fragrance.
- **`price`**: Numeric price in euros (e.g., `165` renders as `€165`).
- **`size` / `family` / `concentration`**: Displayed in metadata and used by the `shop.html` family filter tabs (`Woody`, `Floral`, `Amber`, `Citrus`, `Aromatic`).
- **`description` / `topNotes` / `heartNotes` / `baseNotes`**: Shown on `product.html` and matched by the search bar.
- **`image`**: Relative path to a file inside `images/` (for example `"images/santal-cendre.jpg"`). Place any new image files in `images/` and keep the path relative without a leading `/`.

---

## 3. Push the Files to GitHub

1. Create a new empty repository on GitHub (for example, `maison-sillage`).
2. In your project folder terminal, run:
   ```bash
   git init
   git add .
   git commit -m "Initial Maison Sillage static boutique"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/maison-sillage.git
   git push -u origin main
   ```

---

## 4. Publish with GitHub Pages

1. Open your repository on GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select the **`main`** branch and **`/ (root)`** folder, then click **Save**.
5. Wait 1–2 minutes for GitHub Actions / Pages to finish publishing.

---

## 5. Open Your Public Site

Once published, GitHub Pages displays your live link at the top of **Settings → Pages**:

```text
https://YOUR-USERNAME.github.io/maison-sillage/
```

All stylesheets, scripts, local images, and page links use relative paths so the site resolves identically at both `/` and `/maison-sillage/`.
