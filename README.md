# PathFinder AI - A* Search Navigation System

A premium navigation system that finds the fastest route between locations in a city using the **A* Search Algorithm**.

## Features
- **Interactive UI**: Build your own city map with nodes, connections, and costs.
- **A* Algorithm**: Considers both path cost $g(n)$ and heuristic estimates $h(n)$.
- **Real-time Results**: Instantly view the optimal path, total cost, and explored nodes.
- **Sample Data**: Load the standard problem set with one click.
- **Modern Aesthetics**: Sleek dark mode with glassmorphism and smooth animations.

## Tech Stack
- **Backend**: Python, FastAPI
- **Frontend**: React, Vite, Framer Motion, Lucide React
- **Styling**: Vanilla CSS with modern design principles

## How to Run

### 1. Backend
```bash
cd backend
python main.py
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

## Sample Input Performance
The system handles the provided sample input:
- Graph connections: A-B(1), A-C(4), B-D(2), B-E(5), C-D(1), D-F(3), E-F(1)
- Heuristics: A:7, B:6, C:4, D:2, E:1, F:0
- Result: A → B → D → F (Cost: 6)
