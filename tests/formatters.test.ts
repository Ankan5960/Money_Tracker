import { describe, it, expect } from 'vitest';
import { formatCurrency, formatDate } from '../src/utils/formatters';

describe('formatters', () => {
    it('formats currency correctly', () => {
        expect(formatCurrency(1000)).toBe('$1,000.00');
        expect(formatCurrency(10.5)).toBe('$10.50');
        expect(formatCurrency(0)).toBe('$0.00');
    });

    it('formats date correctly', () => {
        const date = new Date(2023, 10, 15); // Nov 15, 2023
        expect(formatDate(date)).toBe('Nov 15, 2023');
    });
});
