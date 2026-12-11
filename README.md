# BankerX — Interactive Banker's Algorithm & Deadlock Avoidance Simulator

**Understand. Simulate. Visualize. Master Deadlock Avoidance.**

BankerX is an educational computer science laboratory built with React, TypeScript, Vite, and Tailwind CSS that visually teaches how operating systems allocate resources safely and avoid deadlocks using Edsger Dijkstra's **Banker's Algorithm**.

---

## Features

- **Custom Scenario Builder (Primary Workflow)**:
  - Configure 1–20 processes and 1–10 resource types with custom process/resource labels.
  - Dynamic row/column resizing with confirmation before removing non-zero data.
  - Toggle between **Available Resources** input and **Total Resources** input (`Available = Total - Sum(Allocated)`).
  - Live auto-calculated **Need Matrix** (`Need = Maximum - Allocation`) with an interactive **Need Matrix Explorer** (click any cell to see the exact formula breakdown).
  - Strict real-time validation (no negative numbers, no empty cells, integers only, `Allocation <= Maximum`, `Allocated <= Total`).
- **Interactive Banker's Safety Algorithm Simulator**:
  - **Manual Mode** (`Next Step`, `Previous Step` with true immutable snapshot restoration, clickable visual timeline, and interactive choice of any currently eligible process).
  - **Automatic Mode** (`Auto Play`, `Pause`, `Resume`, `Restart`, `0.5x` to `2x` playback speed).
  - **Beginner-Friendly Explanation Engine**: Explains every `Need <= Work` comparison, why a process cannot execute, and how `Work = Work + Allocation[i]` updates after completion.
- **Resource Universe & Live Analytics**:
  - Visual resource pools showing colored unit blocks, available Work counts, and animated returned resources.
  - Process execution cards with live status badges (`Waiting`, `Eligible`, `Completed`, `Unable to execute`).
  - Real-time Recharts visualization and downloadable Markdown simulation reports.
- **Resource Request Lab**:
  - Evaluates `Request <= Need` and `Request <= Available`, performs pretend allocation, runs the Safety Algorithm on the temporary state, and commits or rolls back atomically.
- **Learning Center & Practice Quiz (Deadlock Detective)**:
  - 16 core OS concepts, an interactive Formula Explorer, Safe vs. Unsafe vs. Deadlock comparison, and 24 verified quiz questions across 3 difficulty levels.
- **LocalStorage Persistence & Theme Support**:
  - Save, rename, reload, and delete configurations and simulation history locally, plus Dark/Light theme switching.

---

## Technologies Used

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4**
- **Framer Motion** (animations)
- **Lucide React** (icons)
- **Recharts** (live resource analytics)
- **React Router DOM** (client-side routing)
- **Vitest** + **React Testing Library** (unit & integration tests)

---

## Installation & Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Run unit & UI tests
npm test

# 4. Build for production
npm run build
```

---

## Project Folder Structure

```text
src/
├── algorithms/
│   ├── bankerSafety.ts        # Safety algorithm + step snapshot & explanation engine
│   ├── matrixValidation.ts    # Strict validation + Need & Total/Available calculations
│   ├── resourceRequest.ts     # Resource Request algorithm + atomic rollback
│   ├── simulationEngine.ts    # Resizing, mode switching, report generation, analytics
│   ├── simulationTypes.ts     # Type-safe interfaces for matrices, steps, requests, quiz
│   └── __tests__/             # Unit tests for validation, safety, and requests
├── components/
│   ├── layout/                # Collapsible SidebarLayout & responsive mobile drawer
│   ├── simulator/             # MatrixEditor, ConfigBuilder, ResourceUniverse, Runner, Analytics
│   └── ui/                    # ConfirmDialog, TooltipBadge, HelpModal
├── context/
│   └── SimulatorContext.tsx   # Centralized state + LocalStorage persistence + theme
├── data/
│   ├── presets.ts             # Classic Safe, Unsafe, Request Granted, Request Denied examples
│   └── quizQuestions.ts       # 24 verified exam & Deadlock Detective questions
├── pages/
│   ├── DashboardPage.tsx
│   ├── LearnPage.tsx
│   ├── SimulatorPage.tsx
│   ├── ResourceRequestPage.tsx
│   ├── QuizPage.tsx
│   ├── HistoryPage.tsx
│   └── AboutPage.tsx
└── __tests__/
    └── app.test.tsx           # End-to-end UI tests with React Testing Library
```

---

## Algorithm Summary

1. **Need Matrix**: `Need[i][j] = Max[i][j] - Allocation[i][j]`
2. **Safety Algorithm**:
   - Initialize `Work = Available` and `Finish[i] = false` for all processes.
   - Find an unfinished process `Pi` where `Need[i] <= Work` element-wise across all resources.
   - Simulate `Pi` completing and releasing its resources: `Work = Work + Allocation[i]`, `Finish[i] = true`.
   - If all `Finish[i]` are `true`, the system is **SAFE**; otherwise **UNSAFE**.
3. **Resource Request Algorithm**:
   - Check `Request_i <= Need_i` (reject if exceeded).
   - Check `Request_i <= Available` (wait if insufficient).
   - Temporarily update `Available' = Available - Request_i`, `Allocation_i' = Allocation_i + Request_i`, `Need_i' = Need_i - Request_i`.
   - Run the Safety Algorithm on the temporary state; commit if safe, roll back if unsafe.
