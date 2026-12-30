import { fireEvent, render, screen, cleanup, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PHASEA_DICT } from '@/context/dictPhaseA';
import { dict } from '@/context/LanguageContext';
import { TrainingScreen } from './TrainingScreen';
const save = vi.hoisted(() => vi.fn(async (_session: any) => undefined));
vi.mock('@/context/LanguageContext', async importOriginal => {
  const actual = await importOriginal<typeof import('@/context/LanguageContext')>();
  return { ...actual, useLanguage: () => ({ language: 'en', t: (key: string) => actual.dict[key]?.en ?? PHASEA_DICT[key]?.en ?? key }) };
});
vi.mock('@/context/JournalContext', () => ({ useJournal: () => ({ addTrainingSessionAsync: save, trainingSessions: [], jumpAttempts: [] }) }));
vi.mock('./rink/RinkArt', () => ({ showSkateTrail: vi.fn() }));
afterEach(() => { cleanup(); save.mockReset(); save.mockResolvedValue(undefined); });
describe('optional training details and retries', () => {
  it('hides jump counts and saves no jumps for off-ice simulation after entering on-ice counts', async () => {
    render(<TrainingScreen onSaved={vi.fn()} />);
    expect(screen.queryByRole('region', { name: 'Optional jump details' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Jumps' }));
    expect(screen.getByRole('region', { name: 'Optional jump details' })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Increase Attempts 1' }));
    fireEvent.click(screen.getByRole('button', { name: 'Increase Clean 1' }));
    fireEvent.click(screen.getByRole('button', { name: 'Off ice' }));
    fireEvent.click(screen.getByRole('button', { name: 'Jump simulation' }));
    expect(screen.queryByRole('region', { name: 'Optional jump details' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: dict['a.tr.save'].en }));
    await waitFor(() => expect(save).toHaveBeenCalledOnce());
    expect(save.mock.calls[0][0]).toMatchObject({ type: 'off-ice', jumps: [] });
  });
  it('hides jump counts and omits them from saving when on-ice Jumps is deselected', async () => {
    render(<TrainingScreen onSaved={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Jumps' }));
    fireEvent.click(screen.getByRole('button', { name: 'Increase Attempts 1' }));
    fireEvent.click(screen.getByRole('button', { name: 'Jumps' }));
    fireEvent.click(screen.getByRole('button', { name: 'Spins' }));
    expect(screen.queryByRole('region', { name: 'Optional jump details' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: dict['a.tr.save'].en }));
    await waitFor(() => expect(save).toHaveBeenCalledOnce());
    expect(save.mock.calls[0][0]).toMatchObject({ type: 'on-ice', jumps: [] });
  });
  it('saves without jumps or a default nerves value', async () => {
    render(<TrainingScreen onSaved={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Spins' }));
    fireEvent.click(screen.getByRole('button', { name: dict['a.tr.save'].en }));
    await waitFor(() => expect(save).toHaveBeenCalledOnce());
    expect(save.mock.calls[0][0]).toMatchObject({ jumps: [], nerves: undefined });
  });
  it('retains counts and nerves after failure, then retries the same id and payload', async () => {
    save.mockRejectedValueOnce(new Error('offline'));
    const done = vi.fn(); render(<TrainingScreen onSaved={done} />);
    fireEvent.click(screen.getByRole('button', { name: 'Jumps' }));
    fireEvent.click(screen.getByRole('button', { name: 'Increase Attempts 1' }));
    fireEvent.click(screen.getByRole('button', { name: 'Increase Clean 1' }));
    fireEvent.click(screen.getByRole('button', { name: 'Nerves 6/10' }));
    const button = screen.getByRole('button', { name: dict['a.tr.save'].en });
    fireEvent.click(button);
    await waitFor(() => expect(button).not.toBeDisabled());
    expect(done).not.toHaveBeenCalled();
    expect(screen.getByRole('status', { name: 'Attempts 1' })).toHaveTextContent('1');
    expect(screen.getByRole('button', { name: 'Nerves 6/10' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(button);
    await waitFor(() => expect(done).toHaveBeenCalledOnce());
    expect(save.mock.calls[1][0]).toEqual(save.mock.calls[0][0]);
    expect(save.mock.calls[1][0]).toMatchObject({ nerves: 6, jumps: [{ jumpType: 'toe-loop', level: 'single', attempts: 1, clean: 1 }] });
  });
});
