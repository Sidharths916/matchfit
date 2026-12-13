import { describe, expect, it } from 'vitest';
import { verifyLauncher } from '../scripts/verify-launcher';

describe('MatchFit desktop launcher verification', () => {
  it('verifies the launcher starts only the local MatchFit workflow', () => {
    const result = verifyLauncher();
    expect(result.launcherValid).toBe(true);
    expect(result.launcherChecks.usesProjectRoot).toBe(true);
    expect(result.launcherChecks.startsVite).toBe(true);
    expect(result.launcherChecks.bindsLocalNetwork).toBe(true);
    expect(result.launcherChecks.opensLocalApp).toBe(true);
    expect(result.launcherChecks.waitsBeforeBrowser).toBe(true);
    expect(result.launcherChecks.doesNotStartOllama).toBe(true);
  });

  it('verifies the real Windows shortcut when it is available', () => {
    const result = verifyLauncher();
    if (!result.shortcutPresent) return;
    expect(result.shortcutValid).toBe(true);
    expect(result.shortcutTarget?.toLowerCase()).toMatch(/cmd\.exe$/);
    expect(result.shortcutArguments).toContain('launch-matchfit.cmd');
  });
});
