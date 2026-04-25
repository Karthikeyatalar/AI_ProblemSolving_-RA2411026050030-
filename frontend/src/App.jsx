import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, 
  Navigation, 
  Plus, 
  Trash2, 
  Play, 
  RotateCcw, 
  ChevronRight, 
  Info,
  Layers,
  Activity
} from 'lucide-react';
import confetti from 'canvas-confetti';

const API_URL = 'http://localhost:8000';

function App() {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [heuristics, setHeuristics] = useState({});
  const [startNode, setStartNode] = useState('');
  const [goalNode, setGoalNode] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Input states for forms
  const [newNodeName, setNewNodeName] = useState('');
  const [newHeuristic, setNewHeuristic] = useState('');
  const [edgeFrom, setEdgeFrom] = useState('');
  const [edgeTo, setEdgeTo] = useState('');
  const [edgeCost, setEdgeCost] = useState('');

  const loadSampleData = () => {
    const sampleNodes = ['A', 'B', 'C', 'D', 'E', 'F'];
    const sampleEdges = [
      { from: 'A', to: 'B', cost: 1 },
      { from: 'A', to: 'C', cost: 4 },
      { from: 'B', to: 'D', cost: 2 },
      { from: 'B', to: 'E', cost: 5 },
      { from: 'C', to: 'D', cost: 1 },
      { from: 'D', to: 'F', cost: 3 },
      { from: 'E', to: 'F', cost: 1 }
    ];
    const sampleHeuristics = {
      'A': 7, 'B': 6, 'C': 4, 'D': 2, 'E': 1, 'F': 0
    };

    setNodes(sampleNodes);
    setEdges(sampleEdges);
    setHeuristics(sampleHeuristics);
    setStartNode('A');
    setGoalNode('F');
    setResult(null);
    setError('');
  };

  const addNode = () => {
    if (!newNodeName) return;
    if (nodes.includes(newNodeName)) {
      setError('Node already exists');
      return;
    }
    setNodes([...nodes, newNodeName]);
    setHeuristics({ ...heuristics, [newNodeName]: parseFloat(newHeuristic) || 0 });
    setNewNodeName('');
    setNewHeuristic('');
    setError('');
  };

  const addEdge = () => {
    if (!edgeFrom || !edgeTo || !edgeCost) return;
    if (edgeFrom === edgeTo) {
      setError('Cannot connect node to itself');
      return;
    }
    setEdges([...edges, { from: edgeFrom, to: edgeTo, cost: parseFloat(edgeCost) }]);
    setEdgeFrom('');
    setEdgeTo('');
    setEdgeCost('');
    setError('');
  };

  const deleteNode = (nodeName) => {
    setNodes(nodes.filter(n => n !== nodeName));
    setEdges(edges.filter(e => e.from !== nodeName && e.to !== nodeName));
    const newH = { ...heuristics };
    delete newH[nodeName];
    setHeuristics(newH);
  };

  const deleteEdge = (index) => {
    setEdges(edges.filter((_, i) => i !== index));
  };

  const handleSolve = async () => {
    if (!startNode || !goalNode) {
      setError('Please select start and goal nodes');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      // Format edges for the backend
      const backendEdges = {};
      nodes.forEach(n => backendEdges[n] = []);
      edges.forEach(e => {
        backendEdges[e.from].push({ to_node: e.to, cost: e.cost });
      });

      const response = await axios.post(`${API_URL}/solve`, {
        nodes,
        edges: backendEdges,
        heuristics,
        start_node: startNode,
        goal_node: goalNode
      });

      setResult(response.data);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#6366f1', '#f43f5e', '#10b981']
      });
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to find route');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setNodes([]);
    setEdges([]);
    setHeuristics({});
    setStartNode('');
    setGoalNode('');
    setResult(null);
    setError('');
  };

  return (
    <div className="container min-h-screen pb-20">
      <motion.header 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="flex justify-between items-center mb-12 py-6 border-b border-white/10"
      >
        <div className="flex items-center gap-3">
          <div className="bg-indigo-500 p-2 rounded-xl">
            <Navigation className="text-white w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
              PathFinder AI
            </h1>
            <p className="text-indigo-400 text-sm font-medium">A* Search Navigation System</p>
          </div>
        </div>
        <div className="flex gap-4">
          <button onClick={loadSampleData} className="btn-primary" style={{ backgroundColor: 'transparent', border: '1px solid var(--primary)' }}>
            <Layers className="w-4 h-4" /> Load Sample
          </button>
          <button onClick={reset} className="btn-primary" style={{ backgroundColor: '#334155' }}>
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
        </div>
      </motion.header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Column */}
        <div className="space-y-6">
          <section className="glass p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <MapPin className="text-indigo-400 w-5 h-5" /> Add Location
            </h2>
            <div className="space-y-3">
              <input 
                type="text" 
                placeholder="Node Name (e.g., A)" 
                className="input-field"
                value={newNodeName}
                onChange={(e) => setNewNodeName(e.target.value.toUpperCase())}
              />
              <input 
                type="number" 
                placeholder="Heuristic Value (h(n))" 
                className="input-field"
                value={newHeuristic}
                onChange={(e) => setNewHeuristic(e.target.value)}
              />
              <button onClick={addNode} className="btn-primary w-full justify-center">
                <Plus className="w-4 h-4" /> Add Node
              </button>
            </div>
          </section>

          <section className="glass p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Activity className="text-indigo-400 w-5 h-5" /> Add Road
            </h2>
            <div className="space-y-3">
              <select 
                className="input-field" 
                value={edgeFrom}
                onChange={(e) => setEdgeFrom(e.target.value)}
              >
                <option value="">From Node</option>
                {nodes.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
              <select 
                className="input-field"
                value={edgeTo}
                onChange={(e) => setEdgeTo(e.target.value)}
              >
                <option value="">To Node</option>
                {nodes.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
              <input 
                type="number" 
                placeholder="Travel Cost (g(n))" 
                className="input-field"
                value={edgeCost}
                onChange={(e) => setEdgeCost(e.target.value)}
              />
              <button onClick={addEdge} className="btn-primary w-full justify-center">
                <Plus className="w-4 h-4" /> Add Connection
              </button>
            </div>
          </section>

          <section className="glass p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Navigation className="text-indigo-400 w-5 h-5" /> Start Trip
            </h2>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">START</label>
                  <select 
                    className="input-field"
                    value={startNode}
                    onChange={(e) => setStartNode(e.target.value)}
                  >
                    <option value="">Select</option>
                    {nodes.map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">GOAL</label>
                  <select 
                    className="input-field"
                    value={goalNode}
                    onChange={(e) => setGoalNode(e.target.value)}
                  >
                    <option value="">Select</option>
                    {nodes.map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
              </div>
              <button 
                onClick={handleSolve} 
                className="btn-primary w-full justify-center h-12 text-lg"
                disabled={loading}
              >
                {loading ? 'Calculating...' : <><Play className="w-5 h-5" /> Find Fastest Route</>}
              </button>
            </div>
            {error && <p className="text-red-400 text-sm mt-3">{error}</p>}
          </section>
        </div>

        {/* Map Visualization Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass p-6 h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">City Map Topology</h2>
              <div className="flex gap-4 text-xs text-slate-400">
                <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-indigo-500"></span> Node</div>
                <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-emerald-500"></span> Route</div>
                <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-amber-500"></span> Explored</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-grow">
              {/* Nodes List */}
              <div className="bg-black/20 rounded-lg p-4 border border-white/5 overflow-y-auto max-h-[300px]">
                <h3 className="text-sm font-bold text-indigo-300 mb-3 uppercase tracking-wider">Nodes & Heuristics</h3>
                <div className="space-y-2">
                  {nodes.length === 0 && <p className="text-slate-500 text-sm italic">No nodes added yet.</p>}
                  {nodes.map(node => (
                    <motion.div 
                      layout
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      key={node} 
                      className="flex justify-between items-center bg-white/5 p-2 rounded border border-white/5"
                    >
                      <span className="font-mono font-bold w-8 h-8 flex items-center justify-center bg-indigo-500/20 rounded text-indigo-400">
                        {node}
                      </span>
                      <span className="text-xs text-slate-400">h(n) = {heuristics[node]}</span>
                      <button onClick={() => deleteNode(node)} className="text-slate-500 hover:text-red-400">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Edges List */}
              <div className="bg-black/20 rounded-lg p-4 border border-white/5 overflow-y-auto max-h-[300px]">
                <h3 className="text-sm font-bold text-indigo-300 mb-3 uppercase tracking-wider">Connections (Costs)</h3>
                <div className="space-y-2">
                  {edges.length === 0 && <p className="text-slate-500 text-sm italic">No connections added yet.</p>}
                  {edges.map((edge, i) => (
                    <motion.div 
                      layout
                      initial={{ x: 20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      key={i} 
                      className="flex justify-between items-center bg-white/5 p-2 rounded border border-white/5"
                    >
                      <div className="flex items-center gap-2 font-mono text-sm">
                        <span className="text-indigo-400">{edge.from}</span>
                        <ChevronRight className="w-3 h-3 text-slate-600" />
                        <span className="text-indigo-400">{edge.to}</span>
                      </div>
                      <span className="text-xs font-bold text-emerald-400">cost: {edge.cost}</span>
                      <button onClick={() => deleteEdge(i)} className="text-slate-500 hover:text-red-400">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>

            {/* A* Results Visualization */}
            <AnimatePresence>
              {result && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-8 p-6 bg-indigo-500/10 border border-indigo-500/30 rounded-xl"
                >
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h3 className="text-lg font-bold text-white mb-1">Optimized Route Found!</h3>
                      <p className="text-slate-400 text-sm">Calculated using A* informed search strategy</p>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-black text-indigo-400">{result.total_cost}</div>
                      <div className="text-xs text-slate-500 font-bold uppercase tracking-widest">Total Cost</div>
                    </div>
                  </div>

                  <div className="flex items-center flex-wrap gap-3 mb-8">
                    {result.path.map((node, i) => (
                      <React.Fragment key={node}>
                        <motion.div 
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: i * 0.1 }}
                          className={`w-12 h-12 flex items-center justify-center rounded-xl font-bold text-xl ${
                            i === 0 ? 'bg-emerald-500 shadow-lg shadow-emerald-500/20' : 
                            i === result.path.length - 1 ? 'bg-rose-500 shadow-lg shadow-rose-500/20' : 
                            'bg-indigo-600'
                          }`}
                        >
                          {node}
                        </motion.div>
                        {i < result.path.length - 1 && (
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: 24 }}
                            transition={{ delay: i * 0.1 + 0.05 }}
                          >
                            <ChevronRight className="text-indigo-400/50" />
                          </motion.div>
                        )}
                      </React.Fragment>
                    ))}
                  </div>

                  <div className="border-t border-white/5 pt-4">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Nodes Explored (Search Space)</h4>
                    <div className="flex flex-wrap gap-2">
                      {result.explored_nodes.map((node, i) => (
                        <span key={i} className="px-3 py-1 bg-white/5 rounded-full text-xs font-mono text-amber-400 border border-amber-400/20">
                          {node}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            
            {!result && !loading && nodes.length > 0 && (
              <div className="mt-8 flex flex-col items-center justify-center py-12 text-slate-500">
                <Info className="w-12 h-12 mb-4 opacity-20" />
                <p>Define your start and goal nodes to begin the search.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
