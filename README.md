# BankerSim – Banker's Algorithm Simulator

**Understand Deadlock Avoidance Step by Step**

BankerSim is a clean, beginner-friendly Operating Systems and System Programming (OSPP) educational web application designed with a minimal white theme to teach how **Banker's Algorithm** avoids deadlocks.

---

## Features

- **Clean White Educational Interface**: Minimal light layout with soft blue accents, clear tables, and focused navigation (`Home`, `Simulation`, `How It Works`).
- **Dynamic Matrix Configuration**:
  - Customize the number of processes and resource types.
  - Edit **Allocation Matrix**, **Maximum Matrix**, and **Available Resources** dynamically.
  - One-click **Load Sample Data** for the standard 5-process, 3-resource textbook problem.
  - **Calculate Need** (`Need = Maximum - Allocation`) displayed in three clearly labeled tables with input validation.
- **Step-by-Step Safety Algorithm Simulation**:
  - **Next Step**, **Previous Step** (restores exact previous state), and **Reset** controls.
  - Simple Process Execution Diagram (`P0 → P1 → P2 → P3 → P4`) highlighting checking/executing processes in blue and completed processes in green.
  - Plain-English explanations for every `Need <= Work` check, released resources, and updated Available/Work values.
  - Clear **SAFE STATE** (green, showing safe sequence) or **UNSAFE STATE** (red, showing unfinished processes and reasons) result banner.
- **How It Works Guide**: Explains the 5 algorithm steps along with Deadlock, Safe State, Unsafe State, and Safe Sequence.

---

## Local Setup

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run tests
npm test

# Build for production
npm run build
```
