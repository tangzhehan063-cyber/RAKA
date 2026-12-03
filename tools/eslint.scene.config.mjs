// Konfigurasi ESLint khusus kode adegan (scenes/**/*.js). Dipakai tools/lint_scenes.sh. Menangkap bug yang tidak terlihat sampai render:
// variabel tak terdefinisi (mis. `frame`), deklarasi ganda, const ditimpa, impor tak terpakai, dan non-determinisme.
const browser = Object.fromEntries(['window', 'document', 'console', 'Image', 'OffscreenCanvas', 'requestAnimationFrame', 'navigator', 'performance', 'Path2D', 'Float32Array', 'Uint8Array'].map((k) => [k, 'readonly']));
export default [{
  files: ['**/*.js'],
  languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: browser },
  rules: {
    'no-undef': 'error', 'no-redeclare': 'error', 'no-dupe-keys': 'error', 'no-const-assign': 'error', 'no-dupe-args': 'error',
    'no-unused-vars': ['warn', { args: 'none', varsIgnorePattern: '^_' }], 'no-use-before-define': ['error', { functions: false, classes: false, variables: false }],
    'no-restricted-properties': ['error', { object: 'Math', property: 'random', message: 'Tidak deterministik: pakai rng(seed)' }, { object: 'Date', property: 'now', message: 'Tidak deterministik' }, { object: 'performance', property: 'now', message: 'Tidak deterministik' }],
    'no-self-assign': 'error', 'no-unreachable': 'error', 'no-empty': 'warn',
  },
}];
