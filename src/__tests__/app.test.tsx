import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('BankerX UI Integration', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = 'dark';
    window.history.pushState({}, '', '/');
  });

  it('renders Dashboard with BANKER\'S ALGORITHM heading and primary Create My Own Simulation CTA', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { level: 1, name: /BANKER'S ALGORITHM/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /CREATE MY OWN SIMULATION/i })
    ).toBeInTheDocument();
  });

  it('navigates across all 7 sidebar pages and toggles dark/light theme', async () => {
    const user = userEvent.setup();
    render(<App />);

    const nav = screen.getByRole('navigation', { name: /Primary Navigation/i });

    await user.click(within(nav).getByRole('link', { name: /Learn the Algorithm/i }));
    expect(screen.getByRole('heading', { name: /Learn Banker's Algorithm Visually/i })).toBeInTheDocument();

    await user.click(within(nav).getByRole('link', { name: /Interactive Simulator/i }));
    expect(screen.getByRole('heading', { name: /Create My Own Simulation/i })).toBeInTheDocument();

    await user.click(within(nav).getByRole('link', { name: /Resource Request/i }));
    expect(screen.getByRole('heading', { name: /Banker's Resource Request Simulator/i })).toBeInTheDocument();

    await user.click(within(nav).getByRole('link', { name: /Practice & Quiz/i }));
    expect(screen.getByRole('heading', { name: /Banker's Algorithm Practice Lab/i })).toBeInTheDocument();

    await user.click(within(nav).getByRole('link', { name: /Simulation History/i }));
    expect(screen.getByRole('heading', { name: /Simulation History & Saved Scenarios/i })).toBeInTheDocument();

    await user.click(within(nav).getByRole('link', { name: /About Project/i }));
    expect(
      screen.getByRole('heading', { name: /Banker's Algorithm – Interactive Resource Allocation/i })
    ).toBeInTheDocument();

    // Theme toggle
    const themeBtn = screen.getByRole('button', { name: /Switch to light mode/i });
    await user.click(themeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('bankerx_theme')).toBe(JSON.stringify('light'));
  });

  it('navigates to Interactive Simulator, configures custom simulation, and steps forward/backward', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /CREATE MY OWN SIMULATION/i }));
    expect(screen.getByRole('heading', { name: /Custom Scenario Builder/i })).toBeInTheDocument();

    // Test dynamic dimension resize & Calculate Need button
    await user.click(screen.getByRole('button', { name: /Add process/i }));
    expect(screen.getByLabelText('Process 4 name')).toHaveValue('P3');
    await user.click(screen.getByRole('button', { name: /Calculate Need/i }));
    expect(screen.getByText(/Need Matrix calculated automatically/i)).toBeInTheDocument();

    // Go back and load Classic Safe preset
    await user.click(screen.getByRole('button', { name: /Back to Simulator Options/i }));
    expect(screen.getByRole('heading', { name: /Create My Own Simulation/i })).toBeInTheDocument();

    const loadButtons = screen.getAllByRole('button', { name: /Load Example/i });
    await user.click(loadButtons[0]);

    // Verify Need Matrix auto-calculated P0 Resource A = 7
    expect(screen.getByRole('button', { name: 'Need Matrix P0 A: 7' })).toBeInTheDocument();

    // Switch to Total Resources mode and verify Available calculation
    await user.click(screen.getByRole('button', { name: /Enter Total Resources/i }));
    expect(screen.getByLabelText('Total A')).toHaveValue(10);

    // Save configuration to LocalStorage
    const saveNameInput = screen.getByLabelText('Save configuration name');
    await user.type(saveNameInput, 'Exam Prep Classic');
    await user.click(screen.getByRole('button', { name: /^Save$/i }));
    expect(screen.getByText(/Saved "Exam Prep Classic" to LocalStorage/i)).toBeInTheDocument();

    // Start simulation
    await user.click(screen.getByRole('button', { name: /Run Safety Simulation/i }));
    expect(screen.getByText(/Step 0 Reasoning/i)).toBeInTheDocument();

    // Step forward and check Previous Step state restoration
    const nextBtn = screen.getByRole('button', { name: /Next Step/i });
    await user.click(nextBtn); // Step 1: P0 cannot execute
    expect(screen.getByText(/Evaluate P0 — Cannot Execute/i)).toBeInTheDocument();

    await user.click(nextBtn); // Step 2: P1 eligible
    await user.click(nextBtn); // Step 3: Execute P1 -> Work becomes [5, 3, 2]
    expect(screen.getByText(/Execute P1 & Release Resources/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Previous Step/i }));
    expect(screen.getByText(/Evaluate P1 — Eligible/i)).toBeInTheDocument();

    // Jump to Final step via timeline button & verify SAFE STATE CONFIRMED
    await user.click(screen.getByRole('button', { name: /^Final$/i }));
    expect(screen.getByText(/SAFE STATE CONFIRMED/i)).toBeInTheDocument();
  }, 15000);

  it('shows validation error when Allocation exceeds Maximum and disables simulation button', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /CREATE MY OWN SIMULATION/i }));
    const allocInput = screen.getByLabelText('Allocation Matrix P0 Resource A');
    await user.clear(allocInput);
    await user.type(allocInput, '5');

    expect(
      screen.getByText(/Allocation for P0, Resource A \(5\) cannot exceed its maximum demand \(0\)/i)
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Run Safety Simulation/i })).toBeDisabled();
  });

  it('evaluates Resource Request Lab including unsafe rollback', async () => {
    const user = userEvent.setup();
    render(<App />);

    const nav = screen.getByRole('navigation', { name: /Primary Navigation/i });
    await user.click(within(nav).getByRole('link', { name: /Resource Request/i }));

    await user.click(screen.getByRole('button', { name: /Load Unsafe Rollback/i }));
    await user.click(screen.getByRole('button', { name: /Evaluate Request/i }));

    expect(
      screen.getByText(/REQUEST NOT GRANTED – Temporary Allocation Produces Unsafe State/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Rollback Complete/i)).toBeInTheDocument();
  });

  it('renders Practice & Quiz without revealing the answer before submission', async () => {
    const user = userEvent.setup();
    render(<App />);

    const nav = screen.getByRole('navigation', { name: /Primary Navigation/i });
    await user.click(within(nav).getByRole('link', { name: /Practice & Quiz/i }));

    expect(screen.getByText(/Question 1 of 24/i)).toBeInTheDocument();
    expect(screen.queryByText(/Incorrect — Correct Answer:/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Submit Answer/i })).toBeDisabled();
  });
});
