# shruthikandra.github.io

My portfolio, built with Next.js, React and TypeScript. The zoom is drawn with WebGL, with no 3D library.

- `src/content.ts` has the words
- `src/zoom` draws the zoom: `zoom.js` moves the camera, `kit.js` is the small 3D kit, and each place has its own file
- `src/app` and `src/components` have the page

```
npm install
npm run dev
npm run build
```

`npm run build` writes plain files to `out/`, ready for GitHub Pages.
