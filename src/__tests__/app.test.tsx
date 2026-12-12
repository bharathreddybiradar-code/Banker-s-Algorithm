import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('BankerSim UI Integration', () => {
  beforeEach(() => {
    document.documentElement.className = '';
    window.history.pushState({}, '', '/');
  });

  it('renders Home page in strict white theme with working navigation and action buttons', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(screen.getByRole('heading', { level: 1, name: /BankerSim/i })).toBeInTheDocument();

    const nav = screen.getByRole('navigation', { name: /Primary Navigation/i });
    expect(within(nav).getByRole('link', { name: 'Home' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Simulation' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'How It Works' })).toBeInTheDocument();

    // Home "Start Simulation Now" starts simulation immediately
    await user.click(screen.getByRole('button', { name: /Start Simulation Now/i }));
    expect(screen.getByText(/Step 1 of 14/i)).toBeInTheDocument();

    // Left rail Home button returns Home
    await user.click(screen.getByRole('button', { name: /BankerSim Home/i }));
    expect(screen.getByRole('heading', { level: 1, name: /BankerSim/i })).toBeInTheDocument();

    // Home "Calculate Need" opens Simulation and displays Need notice
    await user.click(screen.getByRole('button', { name: /^Calculate Need$/i }));
    expect(screen.getByText(/Need calculated using Need = Maximum - Allocation/i)).toBeInTheDocument();
  });

  it('navigates to How It Works and Open Simulation button works', async () => {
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

    await user.click(screen.getByRole('button', { name: /Open Simulation/i }));
    expect(
      screen.getByRole('heading', { name: /Banker's Algorithm Simulation/i })
    ).toBeInTheDocument();
  });

  it('runs Safe and Unsafe simulations, Flowchart/Trace toggle, Next, Previous, Reset, and Clear Matrices', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Open Simulator/i }));

    // Load Sample Data & Calculate Need
    await user.click(screen.getByRole('button', { name: /Load Sample Data/i }));
    await user.click(screen.getByRole('button', { name: /^Calculate Need$/i }));
    expect(screen.getByLabelText('Need Matrix P0 A: 7')).toBeInTheDocument();

    // Start Simulation
    await user.click(screen.getByRole('button', { name: /^Start Simulation$/i }));
    expect(screen.getByText(/Step 1 of 14/i)).toBeInTheDocument();

    const nextBtn = screen.getByRole('button', { name: /Next Step/i });
    const prevBtn = screen.getByRole('button', { name: /Previous Step/i });

    await user.click(nextBtn);
    expect(
      screen.getByRole('heading', { level: 3, name: /Evaluate P0 — Cannot Execute/i })
    ).toBeInTheDocument();

    await user.click(nextBtn);
    await user.click(nextBtn);
    expect(
      screen.getByRole('heading', { level: 3, name: /Execute P1 & Release Resources/i })
    ).toBeInTheDocument();

    // Switch to Execution Trace view and jump back to Step 1
    await user.click(screen.getByRole('button', { name: /Execution Trace/i }));
    await user.click(screen.getByRole('button', { name: /S1 Initialize Safety Check/i }));
    expect(screen.getByText(/Step 1 of 14/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Visual Flowchart/i }));

    // Advance to final step -> SAFE STATE
    for (let i = 0; i < 13; i++) {
      await user.click(nextBtn);
    }
    expect(screen.getByText(/^SAFE STATE$/i)).toBeInTheDocument();
    expect(screen.getAllByText(/P1 → P3 → P4 → P0 → P2/i).length).toBeGreaterThan(0);

    // Previous Step & Reset
    await user.click(prevBtn);
    expect(screen.getByText(/Step 13 of 14/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Reset$/i }));
    expect(screen.getByText(/Step 1 of 14/i)).toBeInTheDocument();

    // Load Unsafe Sample -> UNSAFE STATE
    await user.click(screen.getByRole('button', { name: /Load Unsafe Sample/i }));
    await user.click(screen.getByRole('button', { name: /^Start Simulation$/i }));
    for (let i = 0; i < 3; i++) {
      await user.click(screen.getByRole('button', { name: /Next Step/i }));
    }
    expect(screen.getByText(/^UNSAFE STATE$/i)).toBeInTheDocument();

    // Clear Matrices resets cells to 0
    await user.click(screen.getByRole('button', { name: /Clear Matrices/i }));
    expect(screen.getByLabelText('Allocation Matrix P0 Resource A')).toHaveValue(0);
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
