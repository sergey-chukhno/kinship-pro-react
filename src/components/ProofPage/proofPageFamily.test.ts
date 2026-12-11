import {
  formatProofDateRange,
  formatProofHeroDatesLine,
  formatProofMarkerLabel,
  formatProofMarkerValue,
} from './proofPageFamily';

describe('formatProofDateRange / hero dates', () => {
  it('formats two ISO datetimes without orphan arrow', () => {
    expect(formatProofDateRange('2026-12-03T00:00:00Z', '2026-12-04T00:00:00Z')).toMatch(
      /→/
    );
    expect(
      formatProofHeroDatesLine('2026-12-03T00:00:00Z', '2026-12-04T00:00:00Z', 'scellée le 2 décembre 2026')
    ).toMatch(/ · scellée le 2 décembre 2026$/);
  });

  it('omits arrow and middle dot when no session dates', () => {
    expect(formatProofDateRange('', '')).toBe('');
    expect(formatProofHeroDatesLine('', '', 'scellée le 2 décembre 2026')).toBe(
      'scellée le 2 décembre 2026'
    );
  });

  it('formats a single date without arrow', () => {
    const one = formatProofDateRange('2026-12-03T00:00:00Z', '');
    expect(one).not.toMatch(/→/);
    expect(one.length).toBeGreaterThan(0);
  });
});

describe('formatProofMarkerValue / label', () => {
  it('uses French decimal comma', () => {
    expect(formatProofMarkerValue('513.5 h')).toBe('513,5 h');
  });

  it('singularizes known labels when value is 1', () => {
    expect(formatProofMarkerLabel('1', 'compétences')).toBe('compétence');
    expect(formatProofMarkerLabel('1', 'participants')).toBe('participant');
    expect(formatProofMarkerLabel('2', 'compétences')).toBe('compétences');
  });
});
