import { TOKENS } from '../packages/tokens/src/tokens';

function hexToRgb(hex: string): [number, number, number] {
  const cleanHex = hex.replace('#', '').trim();
  if (cleanHex.length === 3) {
    const r = cleanHex.charAt(0);
    const g = cleanHex.charAt(1);
    const b = cleanHex.charAt(2);
    return [
      parseInt(r + r, 16),
      parseInt(g + g, 16),
      parseInt(b + b, 16),
    ];
  }
  if (cleanHex.length === 6) {
    return [
      parseInt(cleanHex.slice(0, 2), 16),
      parseInt(cleanHex.slice(2, 4), 16),
      parseInt(cleanHex.slice(4, 6), 16),
    ];
  }
  throw new Error(`Unsupported hex format: ${hex}`);
}

function channelLuminance(channel: number): number {
  const v = channel / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function luminance(r: number, g: number, b: number): number {
  const rs = channelLuminance(r);
  const gs = channelLuminance(g);
  const bs = channelLuminance(b);
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function getContrastRatio(hex1: string, hex2: string): number {
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);
  const l1 = luminance(...rgb1);
  const l2 = luminance(...rgb2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

interface ContrastPair {
  name: string;
  fgToken: string;
  bgToken: string;
  minRatio: number; // 4.5 for text, 3.0 for UI components / large text
}

const pairsToCheck: ContrastPair[] = [
  {
    name: 'Primary Text on Primary Surface',
    fgToken: TOKENS['color.text.primary'],
    bgToken: TOKENS['color.surface.primary'],
    minRatio: 4.5,
  },
  {
    name: 'Secondary Text on Primary Surface',
    fgToken: TOKENS['color.text.secondary'],
    bgToken: TOKENS['color.surface.primary'],
    minRatio: 4.5,
  },
  {
    name: 'Inverse Text on Inverse Surface',
    fgToken: TOKENS['color.text.inverse'],
    bgToken: TOKENS['color.surface.inverse'],
    minRatio: 4.5,
  },
  {
    name: 'Primary Action Text on Primary Action',
    fgToken: TOKENS['color.text.onPrimary'],
    bgToken: TOKENS['color.action.primary'],
    minRatio: 4.5,
  },
  {
    name: 'Focus Ring against Primary Surface',
    fgToken: TOKENS['focus.ring.color'],
    bgToken: TOKENS['color.surface.primary'],
    minRatio: 3.0,
  },
  {
    name: 'Strong Border on Primary Surface (Inputs)',
    fgToken: TOKENS['color.border.strong'],
    bgToken: TOKENS['color.surface.primary'],
    minRatio: 3.0,
  },
  {
    name: 'Success Text on Success Subtle Surface',
    fgToken: TOKENS['color.status.success'],
    bgToken: TOKENS['color.status.successBg'],
    minRatio: 4.5,
  },
  {
    name: 'Error Text on Error Subtle Surface',
    fgToken: TOKENS['color.status.error'],
    bgToken: TOKENS['color.status.errorBg'],
    minRatio: 4.5,
  },
  {
    name: 'Warning Text on Warning Subtle Surface',
    fgToken: TOKENS['color.status.warning'],
    bgToken: TOKENS['color.status.warningBg'],
    minRatio: 4.5,
  },
  {
    name: 'Info Text on Info Subtle Surface',
    fgToken: TOKENS['color.status.info'],
    bgToken: TOKENS['color.status.infoBg'],
    minRatio: 4.5,
  },
];

console.log('🎨 Running WCAG Contrast Checks on Design Tokens...\n');

let failed = 0;

for (const pair of pairsToCheck) {
  try {
    const ratio = getContrastRatio(pair.fgToken, pair.bgToken);
    const passed = ratio >= pair.minRatio;
    const symbol = passed ? '✅' : '❌';
    console.log(
      `${symbol} ${pair.name}: ${ratio.toFixed(2)}:1 (Required: ${pair.minRatio}:1) [${pair.fgToken} / ${pair.bgToken}]`
    );
    if (!passed) {
      failed++;
    }
  } catch (err) {
    console.error(`❌ ${pair.name}: Failed to evaluate - ${err}`);
    failed++;
  }
}

console.log(`\nResults: ${pairsToCheck.length - failed}/${pairsToCheck.length} passed.`);

if (failed > 0) {
  console.error(`🚨 ${failed} contrast check(s) failed WCAG AA requirements!`);
  process.exit(1);
} else {
  console.log('🎉 All token contrast checks passed WCAG AA!\n');
}
