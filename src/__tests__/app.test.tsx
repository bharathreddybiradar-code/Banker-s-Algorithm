import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('BankerSim UI Integration', () => {
  beforeEach(() => {
    document.documentElement.className = '';
    window.history.pushState({}, '', '/');
  });

  it('renders Home page in strict white theme with navigation links', () => {
    render(<App />);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(screen.getByRole('heading', { level: 1, name: /BankerSim/i })).toBeInTheDocument();
    expect(screen.getAllByText(/Understand Deadlock Avoidance Step by Step/i).length).toBeGreaterThan(0);

    const nav = screen.getByRole('navigation', { name: /Primary Navigation/i });
    expect(within(nav).getByRole('link', { name: 'Home' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Simulation' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'How It Works' })).toBeInTheDocument();
  });

  it('navigates to How It Works and explains the 5 steps and core concepts', async () => {
    const user = userEvent.setup();
    render(<App />);

    const nav = screen.getByRole('navigation', { name: /Primary Navigation/i });
    await user.click(within(nav).getByRole('link', { name: 'How It Works' }));

    expect(
      screen.getByRole('heading', { name: /How Banker's Algorithm Works/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/What is Deadlock\?/i)).toBeInTheDocument();
    expect(screen.getByText(/What is a Safe State\?/i)).toBeInTheDocument();
    expect(screen.getByText(/What is an Unsafe State\?/i)).toBeInTheDocument();
    expect(screen.getByText(/What is a Safe Sequence\?/i)).toBeInTheDocument();
  });

  it('runs Banker\'s Safety Algorithm step by step with Next, Previous, Reset, and SAFE STATE result', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Open Simulator/i }));
    expect(
      screen.getByRole('heading', { name: /Banker's Algorithm Simulation/i })
    ).toBeInTheDocument();

    // Load Sample Data & Calculate Need
    await user.click(screen.getByRole('button', { name: /Load Sample Data/i }));
    await user.click(screen.getByRole('button', { name: /Calculate Need/i }));
    expect(screen.getByLabelText('Need Matrix P0 A: 7')).toBeInTheDocument();

    // Start Simulation
    await user.click(screen.getByRole('button', { name: /^Start Simulation$/i }));
    expect(screen.getByText(/Step 1 of 14/i)).toBeInTheDocument();

    const nextBtn = screen.getByRole('button', { name: /Next Step/i });
    const prevBtn = screen.getByRole('button', { name: /Previous Step/i });

    // Step 1 -> Evaluate P0 (Cannot execute)
    await user.click(nextBtn);
    expect(
      screen.getByRole('heading', { level: 3, name: /Evaluate P0 — Cannot Execute/i })
    ).toBeInTheDocument();

    // Step 2 -> Evaluate P1 (Eligible)
    await user.click(nextBtn);
    expect(
      screen.getByRole('heading', { level: 3, name: /Evaluate P1 — Eligible/i })
    ).toBeInTheDocument();

    // Step 3 -> Execute P1 -> Work updates to [5, 3, 2]
    await user.click(nextBtn);
    expect(
      screen.getByRole('heading', { level: 3, name: /Execute P1 & Release Resources/i })
    ).toBeInTheDocument();

    // Previous Step genuinely restores Step 2
    await user.click(prevBtn);
    expect(
      screen.getByRole('heading', { level: 3, name: /Evaluate P1 — Eligible/i })
    ).toBeInTheDocument();

    // Advance to final step -> verify SAFE STATE and safe sequence
    for (let i = 0; i < 11; i++) {
      await user.click(nextBtn);
    }
    expect(screen.getByText(/^SAFE STATE$/i)).toBeInTheDocument();
    expect(screen.getAllByText(/P1 → P3 → P4 → P0 → P2/i).length).toBeGreaterThan(0);

    // Reset returns to Step 1
    await user.click(screen.getByRole('button', { name: /^Reset$/i }));
    expect(screen.getByText(/Step 1 of 14/i)).toBeInTheDocument();
  }, 15000);

  it('validates Allocation <= Maximum and disables Start Simulation on invalid input', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Open Simulator/i }));
    const allocCell = screen.getByLabelText('Allocation Matrix P0 Resource A');
    await user.clear(allocCell);
    await user.type(allocCell, '9');

    expect(
      screen.getByText(/Allocation for P0, Resource A \(9\) cannot exceed its maximum demand \(7\)/i)
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Start Simulation$/i })).toBeDisabled();
  });
});
