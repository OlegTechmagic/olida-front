export interface PasswordRule {
  id: string;
  label: string;
  test: (value: string) => boolean;
}

// Mirror of olida-rm-api/src/auth/validators/password-policy.ts.
// Today: just one rule. Add more here AND on the API side when policy tightens.
export const passwordRules: PasswordRule[] = [
  { id: 'length', label: 'At least 8 characters', test: (v) => v.length >= 8 },
];
