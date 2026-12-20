// Vercel turns every file in api/ into a function. vercel.json sends all /api requests here,
// and the backend, bundled during the build, answers them. See docs/deploy.md.
export { default } from '../backend/dist/vercel.mjs';
