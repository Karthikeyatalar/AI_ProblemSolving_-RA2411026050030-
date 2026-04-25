from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Tuple, Optional
import heapq

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Edge(BaseModel):
    to_node: str
    cost: float

class GraphInput(BaseModel):
    nodes: List[str]
    edges: Dict[str, List[Edge]]
    heuristics: Dict[str, float]
    start_node: str
    goal_node: str

class AStarResult(BaseModel):
    path: List[str]
    total_cost: float
    explored_nodes: List[str]

def a_star_search(nodes, edges, heuristics, start, goal):
    # priority queue for open set: (f_score, current_node)
    open_set = []
    heapq.heappush(open_set, (heuristics.get(start, 0), start))
    
    # g_score: cost from start to node
    g_score = {node: float('inf') for node in nodes}
    g_score[start] = 0
    
    # f_score: g_score + heuristic
    f_score = {node: float('inf') for node in nodes}
    f_score[start] = heuristics.get(start, 0)
    
    came_from = {}
    explored_nodes = []
    
    while open_set:
        # Get node with lowest f_score
        current_f, current = heapq.heappop(open_set)
        
        if current in explored_nodes:
            continue
            
        explored_nodes.append(current)
        
        if current == goal:
            # Reconstruct path
            path = []
            while current in came_from:
                path.append(current)
                current = came_from[current]
            path.append(start)
            return path[::-1], g_score[goal], explored_nodes
            
        # Explore neighbors
        if current in edges:
            for edge in edges[current]:
                neighbor = edge.to_node
                tentative_g_score = g_score[current] + edge.cost
                
                if tentative_g_score < g_score[neighbor]:
                    came_from[neighbor] = current
                    g_score[neighbor] = tentative_g_score
                    f_score[neighbor] = g_score[neighbor] + heuristics.get(neighbor, 0)
                    heapq.heappush(open_set, (f_score[neighbor], neighbor))
                    
    return None, 0, explored_nodes

@app.post("/solve", response_model=AStarResult)
async def solve_path(data: GraphInput):
    path, cost, explored = a_star_search(
        data.nodes, 
        data.edges, 
        data.heuristics, 
        data.start_node, 
        data.goal_node
    )
    
    if path is None:
        raise HTTPException(status_code=404, detail="No path found")
        
    return {
        "path": path,
        "total_cost": cost,
        "explored_nodes": explored
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
