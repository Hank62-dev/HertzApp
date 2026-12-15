import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

// Feature-Sliced Design: a layer may import only from the layers after it, and only through a slice's index.ts.
const LAYERS = ['app', 'pages', 'widgets', 'features', 'entities', 'shared']
const SLICED = ['pages', 'widgets', 'features', 'entities']

const boundaries = LAYERS.map((layer, i) => ({
  files: [`src/${layer}/**/*.{ts,tsx}`],
  rules: {
    'no-restricted-imports': ['error', {
      patterns: [
        ...LAYERS.slice(0, SLICED.includes(layer) ? i + 1 : i).map((upper) => ({ regex: `^@/${upper}/(?![^/]+/@x/)`, message: `"${layer}" must not import from "${upper}".` })),
        { regex: `^@/(${SLICED.join('|')})/[^/]+/(?!@x/${layer === 'entities' ? '' : '-'}).+`, message: 'Import a slice through its index.ts, or between entities through @x.' },
      ],
    }],
  },
}))

export default defineConfig([
  globalIgnores(['dist']),
  js.configs.recommended,
  tseslint.configs.recommended,
  reactHooks.configs.flat.recommended,
  ...boundaries,
])
