import { fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { expect, it, vi } from 'vitest';
import { AccountMainContent } from '@/components/landing/account/AccountMainContent';
import messages from '@/locales/en.json';

const { updatePassword } = vi.hoisted(() => ({ updatePassword: vi.fn() }));
vi.mock('@/stores/authStore', () => ({ useAuthStore: () => ({ updatePassword }) }));
vi.mock('@/lib/api/client', () => ({ clientFetch: async () => Response.json({}) }));

it('reveals and masks each account password independently while preserving the entered values', () => {
    render(
        <NextIntlClientProvider locale="en" messages={messages}>
            <AccountMainContent user={{ id: '1', email: 'test@example.com' }} activeSection="security" />
        </NextIntlClientProvider>,
    );

    const fields = [
        { label: 'Current Password', value: 'current-value' },
        { label: 'New Password', value: 'replacement-value' },
        { label: 'Confirm New Password', value: 'replacement-value' },
    ].map(({ label, value }) => ({
        input: screen.getByLabelText(label),
        toggle: screen.getByRole('button', { name: `Show ${label}` }),
        value,
    }));

    for (const { input, value } of fields) {
        expect(input).toHaveAttribute('type', 'password');
        fireEvent.change(input, { target: { value } });
    }

    for (const field of fields) {
        fireEvent.click(field.toggle);
        for (const other of fields) {
            expect(other.input).toHaveAttribute('type', other === field ? 'text' : 'password');
            expect(other.toggle).toHaveAttribute('aria-pressed', String(other === field));
        }
        fireEvent.click(field.toggle);
        expect(field.input).toHaveAttribute('type', 'password');
        expect(field.input).toHaveValue(field.value);
    }
    expect(updatePassword).not.toHaveBeenCalled();
});
