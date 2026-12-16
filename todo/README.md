# Ugentlige opgaver (todo)

Delt to-do-liste for to personer. Siden ligger i `todo/index.html` og gemmer i filen `opgaver.md` i repoet `flaskepost55/HSSG4-data`.

## Format for opgaver.md

```
# Vores ugentlige opgaver

## 2026-W51
- [ ] Gør rent i køkkenet
- [x] Købe ind
```

- Første linje `# …` er titlen på siden.
- Hver uge starter med `## ÅÅÅÅ-Wuu`.
- Opgaver er `- [ ]` (ikke udført) eller `- [x]` (udført) under en uge.
- Linjer, der ikke passer til formatet, bliver ignoreret.

## Ændringer i formatet

Læse- og skrivekoden ligger i `format.js`. Den må kun ændres, hvis `test-format.mjs` stadig består. Kør testen med:

```bash
node todo/test-format.mjs
```

## Redigering

- **Redigér** i øverste højre hjørne slår redigeringstilstanden til og fra.
- I redigeringstilstand kan du klikke på titlen eller en opgave og rette teksten. Enter gemmer, Esc annullerer.
- Afkrydsning og sletning virker altid.
- Siden henter nye ændringer hvert 10. sekund, når fanen er åben.
