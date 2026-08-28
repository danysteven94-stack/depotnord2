# Dépôt Nord — Fèy Envantè

Aplikasyon pou ranplase fèy papye "PRODUIT / QUANTITÉ / AVARIÉ" a. Ou ka ajoute ak retire liy, gen plizyè fèy (pa dat), epi tout done yo sovgade otomatikman.

- **Aksè:** non itilizatè `admin`, modpass `2121` (chanje yo nan `app.js`, liy 2-3)
- **Sovgad:** Otomatik nan navigatè a. Pou pa pèdi done si w chanje aparèy, itilize **⭳ Ekspòte** pou fè yon backup (.json), epi **⭱ Enpòte** pou remete l.
- **Enprime:** Bouton 🖨 sou chak fèy pou fè yon PDF.

Se yon sit **estatik** (senp HTML/CSS/JS) — **pa gen okenn "build" pou fè**. Fichye `vercel.json` la deja konfigire pou di Vercel pa eseye bati anyen, jis sèvi fichye yo tankou yo ye.

---

## Metòd 1 — San tèminal (pi fasil, rekòmande)

### Etap 1 — Mete l sou GitHub
1. Ale sou [github.com](https://github.com) → konekte oswa kreye kont.
2. Klike **+** (anwo dwat) → **New repository**.
3. Bay li yon non, pa egzanp `depot-nord-inventaire` → kite l **Public** oswa **Private** → klike **Create repository**.
4. Sou paj depo a, klike **uploading an existing file** (oswa **Add file → Upload files**).
5. Trennen **tout 6 fichye** ki nan dosye sa a (`index.html`, `style.css`, `app.js`, `vercel.json`, `package.json`, `.gitignore`) — **pa telechaje dosye a antye, se fichye ki anndan l**.
6. Anba paj la, klike **Commit changes**.

### Etap 2 — Deplwaye sou Vercel
1. Ale sou [vercel.com](https://vercel.com) → konekte ak kont GitHub ou.
2. Klike **Add New → Project**.
3. Chwazi depo `depot-nord-inventaire` a → klike **Import**.
4. Nan seksyon **Framework Preset**, chwazi **Other** si Vercel pa fè l otomatikman.
5. **Pa touche anyen** nan "Build and Output Settings" — kite yo vid, `vercel.json` deja regle sa.
6. Klike **Deploy**.

Nan mwens pase yon minit, ou ap gen yon lyen tankou `depot-nord-inventaire.vercel.app`.

---

## Metòd 2 — Ak tèminal (pou moun ki alèz ak Git)

```bash
git init
git add .
git commit -m "Premye vèsyon aplikasyon Dépôt Nord"
git branch -M main
git remote add origin https://github.com/<non-itilizatè-ou>/depot-nord-inventaire.git
git push -u origin main
```
Apre sa, swiv Etap 2 pi wo a.

---

## Si deplwaman an echwe kanmenm

| Sa w wè | Poukisa | Solisyon |
|---|---|---|
| Vercel di "No Output Directory named 'public' found" | Li te detekte yon move Framework Preset | Sou Project Settings → General → Framework Preset, mete l **Other**, epi redeplwaye |
| Erè "Build failed" ki mansyone `npm run build` | Yon ansyen konfigirasyon Vercel te kenbe nan memwa | Efase pwojè a sou Vercel, refè Import an soti zewo, verifye `vercel.json` la byen prezan nan repo a |
| Paj la parèt blanch/vid | Youn nan 3 fichye yo (`style.css`/`app.js`) pa t telechaje | Retounen sou GitHub, verifye tou 3 fichye yo prezan nan rasin repo a (pa nan yon sou-dosye) |
| GitHub di "file already exists" | Ou ap eseye telechaje 2 fwa | Efase ansyen fichye a anvan, oswa itilize **Upload files** ankò pou ranplase l |

Si w toujou gen yon erè, kopye mesaj erè a jan li parèt la, epi voye l ban mwen — m ap ka di w egzakteman ki kòz li.

---

## Chanje non itilizatè oswa modpass la
Louvri `app.js`, chanje liy sa yo nan tèt fichye a:
```js
const APP_USERNAME = "admin";
const APP_PASSWORD = "2121";
```

## Enpòtan pou konnen
Modpass la se yon pwoteksyon senp (li nan kòd la), pa yon sistèm sekirite total. Si plizyè moun bezwen antre done anmenmtan sou plizyè aparèy ak yon senkwonizasyon reyèl an tan reyèl, sa ap mande yon vrè baz done (tankou Vercel Postgres oswa Supabase) — di m si w vle sa, m ka prepare l.
