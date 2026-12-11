# Licencia a pôvod zvukov — Hudba pre GrafArenu

## Pôvod skladieb a zvukov

Všetkých **13 inštrumentálnych skladieb** (39 súborov vo formátoch WAV, OGG a MP3) v priečinku `assets/hudba/` bolo vytvorených **100 % originálne** programovou syntézou a autorskou kompozíciou priamo pre vzdelávaciu webovú hru **GrafArena**.

- **Žiadne cudzie audio sample ani SoundFonty:** Všetky nástroje (elektrické piano, marimba, analógové plucky, poly-pady, sólové syntetizátory, basová linka, zvonkohra aj elektronické bicie) sú generované priamo matematickými rovnicami (aditívna a FM syntéza, obálky, filtrácia, konvolučný dozvuk) v zdrojovom kóde `src/hudba/`.
- **Žiadne licencované ani autorsky chránené melódie:** Všetky melódie, harmónie a rytmy sú originálne kompozície bez napodobňovania konkrétnych existujúcich skladieb.
- **Kódovanie formátov:** Súbory WAV sú zapísané štandardným modulom Python `wave` (16-bit PCM, 44,1 kHz, stereo, TPDF dither). Webové formáty OGG (Vorbis 192 kb/s) a MP3 (192 kb/s) boli zakódované lokálne z vlastných zdrojových WAV súborov pomocou otvorených kodekov (Blender `aud` / FFmpeg). Výstupné zvukové súbory neobsahujú žiadne obmedzenia tretích strán.

## Licenčné podmienky

### Zvukové súbory (`assets/hudba/*.wav`, `*.ogg`, `*.mp3`) a `manifest.json`
Uvoľnené pod licenciou **CC0 1.0 Universal (Public Domain Dedication)**:
- Môžete ich slobodne používať, kopírovať, upravovať, skracovať, publikovať na webe a šíriť v rámci hry **GrafArena** (školské, vzdelávacie aj komerčné nasadenie) bez poplatkov a bez povinnosti uvádzať autora.
- Plné znenie licencie: https://creativecommons.org/publicdomain/zero/1.0/

### Zdrojový kód syntetizátora, generátora a náhľadovej stránky (`src/hudba/`, `hudba-nahlad.html`, `render_hudba.ps1`)
Uvoľnené pod licenciou **MIT**:

```text
MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
