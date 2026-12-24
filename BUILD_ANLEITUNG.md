# Build-Anleitung — GartenPilot iOS

```bash
npm ci && npm test && npm run build
npx cap copy ios
open ios/App/App.xcodeproj
```

Hinweis: Für den iOS-Simulator- oder App-Store-Build ist macOS mit Xcode 16+ erforderlich (auf der Linux-Box nicht verfügbar). Fertige GitHub-Actions-Vorlage: `ci/ios-build.yml`.
