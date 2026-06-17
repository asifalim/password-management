export const LOWERCASE_CHARS = 'abcdefghijklmnopqrstuvwxyz';
export const UPPERCASE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const NUMBER_CHARS = '0123456789';
export const SPECIAL_CHARS = '!@#$%^&*()_+-=[]{}|;:,.<>?';
export const AMBIGUOUS_CHARS = 'l1Io0O';
export const SIMILAR_CHARS = 'iIlL1oO0';

export interface CharacterSet {
  name: string;
  chars: string;
  enabled: boolean;
}

export function getDefaultCharacterSets(): CharacterSet[] {
  return [
    { name: 'lowercase', chars: LOWERCASE_CHARS, enabled: true },
    { name: 'uppercase', chars: UPPERCASE_CHARS, enabled: true },
    { name: 'numbers', chars: NUMBER_CHARS, enabled: true },
    { name: 'special', chars: SPECIAL_CHARS, enabled: false },
  ];
}

export function getEnabledCharacters(sets: CharacterSet[], excludeAmbiguous: boolean = true): string {
  let chars = sets.filter(s => s.enabled).map(s => s.chars).join('');

  if (excludeAmbiguous) {
    chars = chars.split('').filter(c => !AMBIGUOUS_CHARS.includes(c)).join('');
  }

  if (chars.length === 0) {
    chars = LOWERCASE_CHARS + UPPERCASE_CHARS + NUMBER_CHARS;
  }

  return chars;
}

export function getCharacterSetDescription(name: string): string {
  switch (name) {
    case 'lowercase': return 'Lowercase letters (a-z)';
    case 'uppercase': return 'Uppercase letters (A-Z)';
    case 'numbers': return 'Numbers (0-9)';
    case 'special': return 'Special characters (!@#$%^&*()_+-=[]{}|;:,.<>?)';
    default: return '';
  }
}

export function hasAtLeastOneOfEachType(sets: CharacterSet[]): string {
  const requiredTypes = [
    { name: 'lowercase', regex: /[a-z]/ },
    { name: 'uppercase', regex: /[A-Z]/ },
    { name: 'numbers', regex: /[0-9]/ },
    { name: 'special', regex: /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/ },
  ];

  return requiredTypes.filter(t => sets.some(s => s.name === t.name && s.enabled)).map(t => {
    const char = t.regex.source;
    return char;
  }).join('');
}

export function getAvailableCharCount(sets: CharacterSet[], excludeAmbiguous: boolean = true): number {
  return getEnabledCharacters(sets, excludeAmbiguous).length;
}

export function logCharacterSet(sets: CharacterSet[]): void {
  console.log('[Character Sets] Enabled:', sets.filter(s => s.enabled).map(s => s.name).join(', '));
}
