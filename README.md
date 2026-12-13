# MatchFit

MatchFit is a personal wardrobe and styling app built around a simple idea: getting dressed should feel more considered, but it should not require a complicated system.

The app lets you keep track of the clothes you already own, explore outfit combinations, and think about colour harmony alongside the occasion. It also supports flexible clothing details—such as garment type, material, pattern, and optional style context—so the wardrobe does not have to fit a rigid list of categories.

## Current status

MatchFit is an active work in progress. The current local implementation is version 1.0.18 and includes wardrobe management, JSON backups, inline garment illustrations, a colour-harmony score, optional Firebase sync, and an evolving style-pack concept.

Style packs are deliberately treated as suggestions rather than definitive descriptions of any country or community. They are optional, incomplete, and intended to improve through feedback. MatchFit does not infer a person’s ethnicity, culture, skin colour, hairstyle, physique, or identity.

## What is here

- Add, edit, remove, search, and filter wardrobe pieces
- Flexible clothing metadata for type, material, pattern, style context, and region tags
- Optional style packs for broader cultural and contemporary contexts
- Outfit recommendations based on occasion and colour relationships
- Inline SVG garment illustrations, including Western and Indian silhouettes
- Local-first persistence with JSON export and import
- Optional Firebase email/password authentication and Firestore synchronisation
- Lightweight TypeScript tests and a Vite production build

## Running the project

```cmd
npm.cmd install
npm.cmd run check
npm.cmd test
npm.cmd run build
npm.cmd run dev
```

The app is then available at `http://localhost:5173/`.

Firebase is optional for local development. A local wardrobe can be used without signing in. If cloud sync is enabled, use your own Firebase project configuration and security rules rather than copying credentials from another environment.

## A note on the project

This is a personal project being developed carefully and incrementally. The aim is not to tell people what they should wear. It is to help them notice what they already have, try combinations, and make the process of getting dressed a little easier.

Suggestions, corrections, and thoughtful feedback are welcome—especially where clothing, cultural context, or terminology has been represented too narrowly.
