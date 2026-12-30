import { fireEvent, render, screen, cleanup, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PHASE2_DICT } from '@/context/dictPhase2';
import { OnboardingFlow, validOnboarding } from './OnboardingFlow';
const update = vi.hoisted(() => vi.fn(async (_profile: unknown) => undefined));
vi.mock('@/context/LanguageContext', () => ({ useLanguage: () => ({ language: 'bg', t: (key: string) => PHASE2_DICT[key]?.bg ?? key }) }));
vi.mock('@/context/AuthContext', () => ({ useAuth: () => ({ user: { user_metadata: { name: 'Greta Lindqvist' } } }) }));
vi.mock('@/hooks/useSupabaseData', () => ({ useUpdateProfile: () => ({ mutateAsync: update }) }));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: vi.fn() }) }));
afterEach(() => { cleanup(); update.mockClear(); });
describe('single step onboarding', () => {
  it('requires age at least 14 and a category', () => {
    expect(validOnboarding('Greta', '13', 'adult')).toBe(false);
    expect(validOnboarding('Greta', '14', 'adult')).toBe(true);
    expect(validOnboarding('Greta', '14', '')).toBe(false);
  });
  it('saves just the basics and flags the training entry, without clearing optional context', async () => {
    render(<OnboardingFlow />);
    expect(screen.getByLabelText(PHASE2_DICT['ob.s1.name'].bg)).toHaveValue('Greta Lindqvist');
    fireEvent.change(screen.getByLabelText('Възраст'), { target: { value: '16' } });
    fireEvent.click(screen.getByRole('button', { name: 'Възрастни' }));
    fireEvent.click(screen.getByRole('button', { name: 'Започни със SkateGoals' }));
    await waitFor(() => expect(update).toHaveBeenCalledOnce());
    expect(update.mock.calls[0][0]).toEqual({ name: 'Greta Lindqvist', age: 16, skatingCategory: 'adult', selfLevel: 'consistency', onboardingTraining: true, contextInvitationPending: true });
    expect(screen.queryByLabelText(PHASE2_DICT['ob.s2.years'].bg)).not.toBeInTheDocument();
  });
});
