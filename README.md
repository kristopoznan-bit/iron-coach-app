# IRON COACH — Animowany Trener Siłowy

Aplikacja webowa do treningu siłowego z hantlami i na maszynach, z animacjami 60 FPS oraz personalizowanym wizerunkiem trenera.

## Funkcje
- **Animacje 60 FPS (HTML5 Canvas)** dla 12 ćwiczeń na 6 partii mięśniowych (Klatka piersiowa, Plecy, Barki, Ramiona, Nogi, Brzuch)
- **Interaktywna mapa mięśni SVG** oraz filtrowanie sprzętu (Hantle / Maszyny)
- **Kontrola animacji**: pauza, zmiana tempa (`0.5×`, `1×`, `1.5×`), suwak fazy ruchu, licznik powtórzeń oraz wskaźnik napięcia mięśni
- **Podgląd AI w siłowni** dla wybranych partii
- **Planer treningowy ("Mój trening")** z zapisem w `localStorage`, gotowymi planami (`Full Body`, `Push`, `Pull & Nogi`) oraz automatycznym **stoperem odpoczynku**

## Uruchomienie lokalne
```bash
python -m http.server 8765
```
Następnie otwórz `http://localhost:8765` w przeglądarce.
