# Synergy Timer Tracker UI

Ein Tool zur einfachen Ermittlung von Arbeitstagen in einem Monat, 
unter Berücksichtigung von Feiertagen (Baden-Württemberg) und Urlaubstagen.  
Frontend für das [Exact-Synergy-Time-Tracker](https://github.com/TobseF/Exact-Synergy-Time-Tracker) Script.

![zeiterfassung.png](docs/zeiterfassung.png)


## Features

- **Automatische Feiertagsberechnung**: Berücksichtigt gesetzliche Feiertage für Baden-Württemberg (inkl. beweglicher Feiertage via Gauss-Osterformel).
- **Interaktiver Kalender**: Arbeitstage können durch Anklicken als Urlaubstage markiert werden.
- **Feiertagsverwaltung**: Einzelne Feiertage können deaktiviert oder umbenannt werden.
- **Export**: Liste der Arbeitstage als CSV-Download oder Kopieren in die Zwischenablage.
- **Modernes UI**: Gebaut mit React, Tailwind CSS und Lucide Icons.

## Tech Stack

- **Framework**: [React 19](https://react.dev/)
- **Build Tool**: [Vite](https://vite.dev/)
- **Sprache**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)

## Installation

1. Repository klonen
2. Abhängigkeiten installieren:
   ```bash
   npm install
   ```
3. Entwicklungsserver starten:
   ```bash
   npm run dev
   ```
4. Build für Produktion:
   ```bash
   npm run build
   ```

## Projektstruktur

- `src/App.tsx`: Hauptkomponente mit der gesamten Logik und UI.
- `src/index.css`: Tailwind CSS Imports.
- `vite.config.ts`: Konfiguration für Vite und Tailwind Plugin.
