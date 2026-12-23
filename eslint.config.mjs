import nextVitals from 'eslint-config-next/core-web-vitals';

const eslintConfig = [
  ...nextVitals,
  // Existing mount-flag effects trip this new React 19 rule; keep it visible, not blocking.
  { rules: { 'react-hooks/set-state-in-effect': 'warn' } },
  { ignores: ['.next/**', 'out/**', 'build/**', 'next-env.d.ts'] },
];

export default eslintConfig;
