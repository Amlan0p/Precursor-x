import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';

interface GraphNode {
  id: string;
  name: string;
  type: 'outcome' | 'hazard' | 'barrier' | 'asset' | 'human_factor';
  x: number;
  y: number;
  status?: 'critical' | 'failed' | 'mitigating' | 'nominal';
  description: string;
  connections: string[];
  metrics: {
    failureProb: string;
    incidentsCount: number | string;
    decayScore: string;
  };
}

// Logical SVG viewport the graph is drawn into (matches the <svg viewBox> below).
// Since the <svg> itself scales this viewBox to fill whatever size its container
// is, normalizing node coordinates into this fixed logical space keeps the graph
// correctly positioned at every screen size without any resize listeners.
const GRAPH_VIEW_WIDTH = 920;
const GRAPH_VIEW_HEIGHT = 520;
// Padding keeps node circles (radius up to ~32) and their labels from being
// clipped at the viewport edge.
const GRAPH_PAD_X = 90;
const GRAPH_PAD_Y = 80;

/**
 * Maps arbitrary stored node coordinates (which may fall far outside the SVG
 * viewport — the database is free to store whatever topology/layout hints it
 * wants) into the graph's visible drawing area, preserving relative spacing.
 * Falls back to centering when every node shares the same x or y (span = 0).
 */
function normalizeCoordinates(rawPoints: Array<{ x: number | null; y: number | null }>) {
  const xs = rawPoints.map((p) => p.x).filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
  const ys = rawPoints.map((p) => p.y).filter((v): v is number => typeof v === 'number' && Number.isFinite(v));

  const minX = xs.length ? Math.min(...xs) : 0;
  const maxX = xs.length ? Math.max(...xs) : 0;
  const minY = ys.length ? Math.min(...ys) : 0;
  const maxY = ys.length ? Math.max(...ys) : 0;
  const spanX = maxX - minX;
  const spanY = maxY - minY;

  const usableW = GRAPH_VIEW_WIDTH - GRAPH_PAD_X * 2;
  const usableH = GRAPH_VIEW_HEIGHT - GRAPH_PAD_Y * 2;

  const toX = (val: number | null): number => {
    if (val === null || !Number.isFinite(val)) return GRAPH_VIEW_WIDTH / 2;
    return spanX > 0 ? GRAPH_PAD_X + ((val - minX) / spanX) * usableW : GRAPH_VIEW_WIDTH / 2;
  };
  const toY = (val: number | null): number => {
    if (val === null || !Number.isFinite(val)) return GRAPH_VIEW_HEIGHT / 2;
    return spanY > 0 ? GRAPH_PAD_Y + ((val - minY) / spanY) * usableH : GRAPH_VIEW_HEIGHT / 2;
  };

  return { toX, toY };
}

export const KnowledgeGraphPage: React.FC = () => {
  const navigate = useNavigate();

  // Nodes state & selection (strictly backend-authoritative)
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string>('node-sif');
  const [searchFilter, setSearchFilter] = useState('');
  const [layoutMode, setLayoutMode] = useState<'force' | 'causal' | 'barrier'>('causal');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const didMoveRef = useRef(false);

  const fetchGraph = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.getKnowledgeGraph();
      const rawNodes = res.nodes || [];
      setEdges(res.edges || []);

      // Normalize whatever coordinates PostgreSQL returns into the graph's
      // visible viewport — the DB values themselves are left untouched.
      const { toX, toY } = normalizeCoordinates(
        rawNodes.map((n: any) => ({
          x: typeof n.x === 'number' ? n.x : null,
          y: typeof n.y === 'number' ? n.y : null
        }))
      );

      const mappedNodes: GraphNode[] = rawNodes.map((n: any) => {
        let mappedType: GraphNode['type'] = 'hazard';
        if (n.type === 'barrier' || n.type === 'rule') mappedType = 'barrier';
        else if (n.type === 'outcome') mappedType = 'outcome';
        else if (n.type === 'hub' || n.type === 'asset') mappedType = 'asset';
        else if (n.type === 'human_factor') mappedType = 'human_factor';
        else if (n.type === 'hazard') mappedType = 'hazard';

        const probNum = n.sifWeight !== null && n.sifWeight !== undefined ? Math.round(n.sifWeight * 100) : null;
        const failureProb = probNum !== null ? `${probNum.toFixed(1)}%` : 'N/A';
        const incidentsCount = n.incidentsCount !== null && n.incidentsCount !== undefined ? n.incidentsCount : 'N/A';
        const decayScore =
          probNum !== null
            ? n.status === 'failed'
              ? `${probNum}% Decay`
              : n.status === 'critical'
              ? 'High Risk'
              : n.status === 'nominal'
              ? 'Effective'
              : 'Moderate'
            : n.status === 'critical'
            ? 'High Risk'
            : n.status === 'nominal'
            ? 'Effective'
            : n.status
            ? 'Moderate'
            : 'N/A';

        return {
          id: n.id,
          name: n.label || n.name || n.id,
          type: mappedType,
          x: toX(typeof n.x === 'number' ? n.x : null),
          y: toY(typeof n.y === 'number' ? n.y : null),
          status: (n.status || 'nominal') as any,
          description: n.details || n.description || '',
          connections: n.connections || [],
          metrics: {
            failureProb,
            incidentsCount,
            decayScore
          }
        };
      });

      setNodes(mappedNodes);
      if (mappedNodes.length > 0) {
        setSelectedNodeId((prev) => {
          if (mappedNodes.some((n) => n.id === prev)) return prev;
          return mappedNodes[0].id;
        });
      }
    } catch (err: any) {
      setError(err.message || 'Could not load the Knowledge Graph.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGraph();
  }, [fetchGraph]);

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    // If target is inside a node, do not initiate viewport pan
    const target = e.target as HTMLElement | SVGElement;
    if (target.closest('[data-node="true"]')) {
      return;
    }
    try {
      (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    } catch {
      // ignore
    }
    setIsDragging(true);
    didMoveRef.current = false;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      didMoveRef.current = true;
    }
    setPan({
      x: Math.round(dragStartRef.current.panX + dx),
      y: Math.round(dragStartRef.current.panY + dy)
    });
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (isDragging) {
      try {
        (e.currentTarget as Element).releasePointerCapture?.(e.pointerId);
      } catch {
        // ignore
      }
      setIsDragging(false);
      dragStartRef.current = null;
    }
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.1 : -0.1;
    setZoomLevel((z) => Math.min(Math.max(Number((z + delta).toFixed(2)), 0.5), 2.2));
  };

  const handleResetView = () => {
    setZoomLevel(1);
    setPan({ x: 0, y: 0 });
    showToast('Reset graph viewport to 100% and centered');
  };
  const [lastSimulationDelta, setLastSimulationDelta] = useState<{
    barrierName: string;
    action: string;
    barrierPrevProb: string;
    barrierNewProb: string;
    barrierPrevDecay: string;
    barrierNewDecay: string;
    sifPrevProb: string;
    sifNewProb: string;
  } | null>(null);

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  // Selected node derived from state
  const selectedNode = useMemo(() => {
    return nodes.find((n) => n.id === selectedNodeId) || nodes[0];
  }, [nodes, selectedNodeId]);

  // Nodes connected to the selected node via the real backend edge list (not the
  // always-empty per-node `connections` field — see the edge-rendering fix above)
  const connectedNodes = useMemo(() => {
    if (!selectedNode) return [];
    const neighborIds = new Set<string>();
    edges.forEach((edge) => {
      const from = edge.from ?? edge.source;
      const to = edge.to ?? edge.target;
      if (from === selectedNode.id && to) neighborIds.add(to);
      else if (to === selectedNode.id && from) neighborIds.add(from);
    });
    return Array.from(neighborIds)
      .map((id) => nodes.find((n) => n.id === id))
      .filter((n): n is GraphNode => Boolean(n));
  }, [edges, nodes, selectedNode]);

  // Adaptive non-overlapping node layout engine — handles both compact graphs and the full 31-node Neon DB ontology
  const { layoutNodes, columnHeaders, viewW, viewH, cardW, cardH } = useMemo(() => {
    const spreadY = (count: number, idx: number, top: number, bottom: number) => {
      if (count <= 1) return Math.round((top + bottom) / 2);
      const step = (bottom - top) / (count - 1);
      return Math.round(top + idx * step);
    };

    const byType = (types: GraphNode['type'][]) => nodes.filter((n) => types.includes(n.type));
    const placed = new Map<string, { x: number; y: number }>();
    const headers: Array<{ x: number; label: string; color: string }> = [];

    const isLarge = nodes.length > 10;
    const cW = isLarge ? 148 : 154;
    const cH = isLarge ? 52 : 62;
    const subColThreshold = 7;

    // Helper: splits a group into side-by-side sub-columns when count > subColThreshold
    const toLanes = (group: { list: GraphNode[]; label: string; color: string }) => {
      if (group.list.length === 0) return [];
      const laneCount = group.list.length > subColThreshold ? Math.ceil(group.list.length / subColThreshold) : 1;
      const lanes: Array<{ list: GraphNode[]; label: string; color: string; isContinuation: boolean }> = [];
      for (let i = 0; i < laneCount; i++) {
        const start = Math.floor((i * group.list.length) / laneCount);
        const end = Math.floor(((i + 1) * group.list.length) / laneCount);
        lanes.push({ list: group.list.slice(start, end), label: group.label, color: group.color, isContinuation: i > 0 });
      }
      return lanes;
    };

    let w = 920;
    let h = 520;

    if (layoutMode === 'causal' || layoutMode === 'barrier') {
      const groups =
        layoutMode === 'causal'
          ? [
              { list: byType(['hazard', 'human_factor']), label: 'CAUSES & FACTORS', color: '#64748b' },
              { list: byType(['barrier']), label: 'BARRIERS & RULES', color: '#7dd3fc' },
              { list: byType(['outcome']), label: 'SIF OUTCOMES', color: '#fca5a5' },
              { list: byType(['asset']), label: 'HUBS & ASSETS', color: '#cbd5e1' },
            ]
          : [
              { list: byType(['hazard', 'human_factor', 'asset']), label: 'THREATS & HUBS', color: '#64748b' },
              { list: byType(['barrier']), label: 'CRITICAL BARRIERS', color: '#7dd3fc' },
              { list: byType(['outcome']), label: 'SIF OUTCOMES', color: '#fca5a5' },
            ];

      const lanes = groups.flatMap(toLanes);
      const maxRows = Math.max(1, ...lanes.map((l) => l.list.length));
      const padX = cW / 2 + 34;
      const colStep = isLarge ? cW + 46 : 216;
      w = Math.max(920, Math.round(padX * 2 + Math.max(0, lanes.length - 1) * colStep));
      const topY = 82;
      const rowStep = cH + (isLarge ? 18 : 26);
      h = Math.max(520, Math.round(topY + Math.max(0, maxRows - 1) * rowStep + cH / 2 + 52));
      const bottomY = h - cH / 2 - 48;

      const usableW = w - padX * 2;
      lanes.forEach((lane, li) => {
        const cx = lanes.length === 1 ? Math.round(w / 2) : Math.round(padX + (li / (lanes.length - 1)) * usableW);
        if (!lane.isContinuation) {
          headers.push({ x: cx, label: lane.label, color: lane.color });
        }
        lane.list.forEach((n, idx) => placed.set(n.id, { x: cx, y: spreadY(lane.list.length, idx, topY, bottomY) }));
      });
    } else {
      // Adaptive concentric radial orbit layout
      const outcomes = nodes.filter((n) => n.type === 'outcome');
      const hubs = nodes.filter((n) => n.type === 'asset');
      const barriers = nodes.filter((n) => n.type === 'barrier');
      const hazards = nodes.filter((n) => n.type === 'hazard' || n.type === 'human_factor');

      if (!isLarge) {
        w = 920;
        h = 520;
        const cx = w / 2;
        const cy = h / 2;
        outcomes.forEach((n, idx) => {
          const offset = outcomes.length === 1 ? 0 : (idx - (outcomes.length - 1) / 2) * 165;
          placed.set(n.id, { x: cx + offset, y: cy });
        });
        const outerNodes = nodes.filter((n) => n.type !== 'outcome');
        outerNodes.forEach((n, idx) => {
          const angle = (idx / Math.max(1, outerNodes.length)) * Math.PI * 2 - Math.PI / 2;
          placed.set(n.id, {
            x: Math.round(cx + Math.cos(angle) * 315),
            y: Math.round(cy + Math.sin(angle) * 175),
          });
        });
      } else {
        w = 1360;
        h = 840;
        const cx = w / 2;
        const cy = h / 2;
        // Inner ring: outcomes & hubs
        const inner = [...outcomes, ...hubs];
        inner.forEach((n, idx) => {
          const angle = (idx / Math.max(1, inner.length)) * Math.PI * 2 - Math.PI / 2;
          placed.set(n.id, { x: Math.round(cx + Math.cos(angle) * 200), y: Math.round(cy + Math.sin(angle) * 125) });
        });
        // Middle ring: barriers
        barriers.forEach((n, idx) => {
          const angle = (idx / Math.max(1, barriers.length)) * Math.PI * 2 - Math.PI / 2;
          placed.set(n.id, { x: Math.round(cx + Math.cos(angle) * 410), y: Math.round(cy + Math.sin(angle) * 255) });
        });
        // Outer ring: hazards & human factors
        hazards.forEach((n, idx) => {
          const angle = (idx / Math.max(1, hazards.length)) * Math.PI * 2 - Math.PI / 2 + 0.18;
          placed.set(n.id, { x: Math.round(cx + Math.cos(angle) * 585), y: Math.round(cy + Math.sin(angle) * 365) });
        });
      }
    }

    // Safety net: ensure zero unplaced nodes ever stack at (0,0)
    const fallbackNodes = nodes.filter((n) => !placed.has(n.id));
    fallbackNodes.forEach((n, idx) => {
      placed.set(n.id, { x: Math.round(w / 2), y: 120 + idx * (cH + 14) });
    });

    return {
      layoutNodes: nodes.map((n) => {
        const pos = placed.get(n.id);
        return pos ? { ...n, x: pos.x, y: pos.y } : n;
      }),
      columnHeaders: headers,
      viewW: w,
      viewH: h,
      cardW: cW,
      cardH: cH,
    };
  }, [nodes, layoutMode]);

  // Dynamic Barrier Restoration Simulation via FastAPI Backend
  const handleRestoreBarrier = async (nodeId: string) => {
    const targetNode = nodes.find((n) => n.id === nodeId);
    if (!targetNode) return;

    const isCurrentlyFailed = targetNode.status === 'failed';
    const action = isCurrentlyFailed ? 'restore' : 'degrade';

    try {
      const sim = await api.simulateKnowledgeGraphBarrier(nodeId, action);
      const newStatus = sim.newStatus as 'mitigating' | 'failed';

      setLastSimulationDelta({
        barrierName: sim.barrierName,
        action: sim.action,
        barrierPrevProb: sim.barrierPrevProb,
        barrierNewProb: sim.barrierNewProb,
        barrierPrevDecay: sim.barrierPrevDecay,
        barrierNewDecay: sim.barrierNewDecay,
        sifPrevProb: sim.sifPrevProb,
        sifNewProb: sim.sifNewProb
      });

      setNodes((prev) =>
        prev.map((n) => {
          if (n.id === nodeId) {
            return {
              ...n,
              status: newStatus,
              metrics: {
                ...n.metrics,
                failureProb: sim.barrierNewProb,
                decayScore: sim.barrierNewDecay
              }
            };
          }
          if (n.id === 'node-sif') {
            return {
              ...n,
              status: sim.sifNewStatus,
              metrics: {
                ...n.metrics,
                failureProb: sim.sifNewProb,
                decayScore: sim.sifNewDecay
              }
            };
          }
          return n;
        })
      );

      showToast(`Simulation: SIF risk recalculated to ${sim.sifNewProb}`);
    } catch (err: any) {
      showToast(`Simulation error: ${err.message}`);
    }
  };

  const filteredNodes = layoutNodes.filter((n) =>
    n.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
    n.type.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="flex flex-col w-full gap-space-xl">
      {/* Backend Error Banner */}
      {error && (
        <div className="p-4 rounded-xl bg-error-container/30 border border-error/50 flex items-center justify-between gap-3 text-on-surface">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-error text-[20px]">error</span>
            <span className="font-body-md text-body-md text-error">{error}</span>
          </div>
          <button
            onClick={fetchGraph}
            className="px-3 py-1 rounded bg-error text-on-error font-label-code-sm text-label-code-sm flex items-center gap-1 hover:bg-error/90 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[14px]">refresh</span>
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Toast */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-surface-container-highest border border-primary/40 text-on-surface px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 font-label-code-sm text-label-code-sm">
          <span className="material-symbols-outlined text-primary text-[18px]">verified</span>
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Top Header & Sub-Bar */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-lg">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight font-bold">
              Knowledge Graph
            </h1>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl mt-0.5">
              How are the important entities and causes connected?
            </p>
        </div>

        {/* Graph Controls */}
        <div className="flex flex-wrap items-center gap-space-sm">
          {/* Layout Selector */}
          <div className="flex items-center bg-surface-container p-0.5 rounded border border-surface-container-high/40">
            {(['causal', 'barrier', 'force'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => {
                  setLayoutMode(mode);
                  showToast(`Layout: ${mode === 'causal' ? 'cause to effect' : mode === 'barrier' ? 'barriers' : 'network'}`);
                }}
                className={`px-3 py-1 rounded font-label-code-sm text-label-code-sm transition-all ${
                  layoutMode === mode
                    ? 'bg-primary-container text-on-primary-container font-bold'
                    : 'text-outline hover:text-on-surface font-semibold'
                }`}
              >
                {mode === 'force' ? 'Network' : mode === 'causal' ? 'Cause to effect' : 'Barriers'}
              </button>
            ))}
          </div>

          {/* Zoom & Viewport controls */}
          <div className="flex items-center gap-1 bg-surface-container p-1 rounded border border-surface-container-high/40">
            <button
              onClick={() => setZoomLevel((z) => Math.min(Number((z + 0.15).toFixed(2)), 2.2))}
              className="p-1 rounded text-outline hover:text-on-surface hover:bg-surface-container-high transition-colors"
              title="Zoom In"
            >
              <span className="material-symbols-outlined text-[18px]">zoom_in</span>
            </button>
            <button
              onClick={handleResetView}
              className="px-2 py-0.5 font-label-code-sm text-label-code-sm text-outline hover:text-on-surface"
              title="Reset Zoom & Pan"
            >
              {Math.round(zoomLevel * 100)}%
            </button>
            <button
              onClick={() => setZoomLevel((z) => Math.max(Number((z - 0.15).toFixed(2)), 0.5))}
              className="p-1 rounded text-outline hover:text-on-surface hover:bg-surface-container-high transition-colors"
              title="Zoom Out"
            >
              <span className="material-symbols-outlined text-[18px]">zoom_out</span>
            </button>
            <div className="w-[1px] h-4 bg-outline-variant/40 mx-0.5" />
            <button
              onClick={handleResetView}
              className="px-2 py-1 rounded text-outline hover:text-on-surface hover:bg-surface-container-high transition-colors flex items-center gap-1 font-label-code-sm text-label-code-sm"
              title="Reset View (Zoom 100% & Center Pan)"
            >
              <span className="material-symbols-outlined text-[16px]">restart_alt</span>
              <span>Reset view</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Split View: Interactive Graph Canvas + Inspector Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-space-lg">
        {/* Left 8 Cols: Graph Canvas */}
        <div className="xl:col-span-8 bg-surface-container-low rounded-xl p-space-lg shadow-md flex flex-col gap-space-md relative overflow-hidden border border-surface-container-high/40">
          {/* Canvas Filter Header */}
          <div className="flex items-center justify-between gap-space-sm flex-wrap">
            <div className="relative w-full sm:w-auto sm:min-w-[240px]">
              <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-outline text-[16px]">
                search
              </span>
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Find a node"
                className="bg-surface-container pl-8 pr-3 py-1.5 rounded text-on-surface font-label-code-sm text-label-code-sm focus:outline-none w-full border border-surface-container-high/40"
              />
            </div>

            <div className="flex items-center gap-space-md font-label-code-sm text-label-code-sm flex-wrap">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-error"></span> SIF Consequence
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Failed Barrier
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-primary"></span> Mitigating Action
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-200"></span> Asset / Human Factor
              </span>
            </div>
          </div>

          {/* SVG Graph Viewport */}
          <div className="relative w-full rounded-lg bg-surface-container-lowest overflow-hidden h-[380px] sm:h-[540px] flex items-center justify-center border border-surface-container-high/30 select-none">
            <svg
              className={`w-full h-full touch-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
              viewBox={`0 0 ${viewW} ${viewH}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onWheel={handleWheel}
            >
              <defs>
                <linearGradient id="edgeGrad" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#f87171" stopOpacity="0.85" />
                </linearGradient>
                <filter id="nodeGlow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <filter id="kgCardShadow" x="-20%" y="-20%" width="140%" height="155%">
                  <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#000000" floodOpacity="0.52" />
                </filter>
                <marker id="kgArrowMuted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
                </marker>
                <marker id="kgArrowActive" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
                </marker>
              </defs>

              {/* Subtle Dot Grid Background */}
              <pattern height="28" id="graphGrid" patternUnits="userSpaceOnUse" width="28">
                <circle cx="1.5" cy="1.5" r="1" fill="#26334a" />
              </pattern>
              <rect fill="url(#graphGrid)" height="100%" width="100%" opacity="0.7" />

              {/* Main Pannable and Zoomable Group */}
              <g
                transform={`translate(${pan.x}, ${pan.y}) scale(${zoomLevel})`}
                style={{ transformOrigin: `${viewW / 2}px ${viewH / 2}px`, transition: isDragging ? 'none' : 'transform 0.08s ease-out' }}
              >
                {/* Stage Column Guides in Causal / Barrier Modes */}
                {columnHeaders.length > 0 && (
                  <g opacity="0.8">
                    {columnHeaders.map((h) => (
                      <text
                        key={`${layoutMode}-${h.label}`}
                        x={h.x}
                        y="36"
                        textAnchor="middle"
                        fill={h.color}
                        fontFamily="IBM Plex Mono"
                        fontSize="10"
                        fontWeight="600"
                        letterSpacing="0.08em"
                      >
                        {h.label}
                      </text>
                    ))}
                  </g>
                )}

                {/* Connecting Curved Bézier Flow Edges */}
                {edges.map((edge) => {
                  const source = layoutNodes.find((n) => n.id === (edge.from ?? edge.source));
                  const target = layoutNodes.find((n) => n.id === (edge.to ?? edge.target));
                  if (!source || !target) return null;
                  const isHighlighted = selectedNodeId === source.id || selectedNodeId === target.id;
                  const halfW = cardW / 2 + 1;
                  const halfH = cardH / 2 + 1;
                  const goingRight = target.x >= source.x;
                  const sameCol = Math.abs(target.x - source.x) < 40;
                  const startX = sameCol ? source.x : source.x + (goingRight ? halfW : -halfW);
                  const startY = sameCol ? source.y + (target.y >= source.y ? halfH : -halfH) : source.y;
                  const endX = sameCol ? target.x : target.x + (goingRight ? -halfW : halfW);
                  const endY = sameCol ? target.y + (target.y >= source.y ? -halfH : halfH) : target.y;
                  const midX = (startX + endX) / 2;
                  const midY = (startY + endY) / 2;
                  const pathD = sameCol
                    ? `M ${startX} ${startY} L ${endX} ${endY}`
                    : `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`;
                  const edgeLabel = edge.label || edge.relation || '';
                  const isLarge = nodes.length > 10;

                  return (
                    <g key={edge.id || `${source.id}-${target.id}`}>
                      {isHighlighted && (
                        <path
                          d={pathD}
                          fill="none"
                          stroke="#38bdf8"
                          strokeOpacity="0.18"
                          strokeWidth="7"
                        />
                      )}
                      <path
                        d={pathD}
                        fill="none"
                        stroke={isHighlighted ? '#38bdf8' : '#475569'}
                        strokeDasharray={source.type === 'human_factor' ? '5 4' : undefined}
                        strokeOpacity={isHighlighted ? 0.95 : isLarge ? 0.22 : 0.6}
                        strokeWidth={isHighlighted ? 2.4 : isLarge ? 1.1 : 1.6}
                        markerEnd={isHighlighted ? 'url(#kgArrowActive)' : isLarge ? undefined : 'url(#kgArrowMuted)'}
                      />
                      {isHighlighted && (
                        <circle r="3.5" fill="#7dd3fc" filter="url(#nodeGlow)">
                          <animateMotion dur="2.2s" repeatCount="indefinite" path={pathD} />
                        </circle>
                      )}
                      {edgeLabel && isHighlighted && (
                        <g transform={`translate(${midX}, ${midY})`}>
                          <rect x="-34" y="-9" width="68" height="17" rx="8.5" fill="#0b1526" stroke="#38bdf8" strokeOpacity="0.55" strokeWidth="1" />
                          <text textAnchor="middle" y="3" fill="#bae6fd" fontFamily="IBM Plex Mono" fontSize="7.2" fontWeight="600">
                            {String(edgeLabel).slice(0, 11).toUpperCase()}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}

                {/* Modern Glass-Card Flow Nodes */}
                {filteredNodes.map((node) => {
                  const isSelected = selectedNodeId === node.id;
                  const halfW = cardW / 2;
                  const halfH = cardH / 2;
                  const compact = cardH <= 54;

                  let fillColor = '#0f1c30';
                  let accentColor = '#38bdf8';
                  let badgeLabel = 'ENTITY';
                  let statusText = node.status ? node.status.toUpperCase() : 'ACTIVE';

                  if (node.type === 'outcome') {
                    fillColor = node.status === 'nominal' ? '#10243d' : '#350d17';
                    accentColor = node.status === 'nominal' ? '#f1f5f9' : '#f87171';
                    badgeLabel = 'SIF OUTCOME';
                  } else if (node.type === 'hazard') {
                    fillColor = '#28111b';
                    accentColor = '#f43f5e';
                    badgeLabel = 'HAZARD';
                  } else if (node.type === 'barrier') {
                    fillColor = node.status === 'failed' ? '#2c0f16' : '#0b223d';
                    accentColor = node.status === 'failed' ? '#f87171' : '#38bdf8';
                    badgeLabel = 'BARRIER';
                  } else if (node.type === 'human_factor') {
                    fillColor = '#142033';
                    accentColor = '#e2e8f0';
                    badgeLabel = 'HUMAN FACTOR';
                  } else if (node.type === 'asset') {
                    fillColor = '#132238';
                    accentColor = '#cbd5e1';
                    badgeLabel = 'ASSET / HUB';
                  }

                  const probLabel = node.metrics?.failureProb && node.metrics.failureProb !== 'N/A'
                    ? node.metrics.failureProb
                    : statusText;

                  return (
                    <g
                      key={node.id}
                      data-node="true"
                      className="cursor-pointer group"
                      filter={isSelected ? 'url(#nodeGlow)' : 'url(#kgCardShadow)'}
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedNodeId(node.id);
                      }}
                      transform={`translate(${node.x}, ${node.y})`}
                    >
                      <title>
                        {`${node.name} [${node.type}]\nFailure Prob: ${node.metrics?.failureProb ?? 'N/A'}\nIncidents: ${node.metrics?.incidentsCount ?? 'N/A'}\nDecay Score: ${node.metrics?.decayScore ?? 'N/A'}`}
                      </title>
                      {isSelected && (
                        <rect
                          x={-halfW - 5}
                          y={-halfH - 5}
                          width={cardW + 10}
                          height={cardH + 10}
                          rx="14"
                          fill="none"
                          stroke="#38bdf8"
                          strokeOpacity="0.85"
                          strokeWidth="1.8"
                          strokeDasharray="6 3"
                        />
                      )}
                      <rect
                        x={-halfW}
                        y={-halfH}
                        width={cardW}
                        height={cardH}
                        rx="11"
                        fill={fillColor}
                        stroke={isSelected ? '#7dd3fc' : accentColor}
                        strokeOpacity={isSelected ? 0.95 : 0.45}
                        strokeWidth={isSelected ? 1.8 : 1.2}
                        className="transition-all duration-150"
                      />
                      {/* Left semantic accent bar */}
                      <rect
                        x={-halfW}
                        y={-halfH + 8}
                        width="3.5"
                        height={cardH - 16}
                        rx="2"
                        fill={accentColor}
                      />
                      {/* Top row: category micro-label + status dot */}
                      <text
                        x={-halfW + 11}
                        y={-halfH + (compact ? 14 : 17)}
                        fill={accentColor}
                        fontFamily="IBM Plex Mono"
                        fontSize={compact ? '7.2' : '8'}
                        fontWeight="700"
                        letterSpacing="0.06em"
                      >
                        {badgeLabel}
                      </text>
                      <circle
                        cx={halfW - 11}
                        cy={-halfH + (compact ? 11.5 : 14)}
                        r="2.8"
                        fill={accentColor}
                        className={node.status === 'failed' || node.status === 'critical' ? 'animate-pulse' : undefined}
                      />
                      {/* Main title */}
                      <text
                        x={-halfW + 11}
                        y={compact ? 2.5 : 3}
                        fill="#f8fafc"
                        fontFamily="Inter"
                        fontSize={compact ? '10.8' : '12'}
                        fontWeight="600"
                        className="select-none pointer-events-none"
                      >
                        {node.name.length > 18 ? `${node.name.slice(0, 17)}…` : node.name}
                      </text>
                      {/* Bottom metric / status tag */}
                      <text
                        x={-halfW + 11}
                        y={halfH - (compact ? 8 : 11)}
                        fill="#94a3b8"
                        fontFamily="IBM Plex Mono"
                        fontSize={compact ? '7.8' : '8.5'}
                        fontWeight="500"
                        className="select-none pointer-events-none"
                      >
                        {`${probLabel}${node.metrics?.incidentsCount && node.metrics.incidentsCount !== 'N/A' ? ` · ${node.metrics.incidentsCount} ev` : ''}`}
                      </text>
                      {/* Left & Right React-Flow connection ports */}
                      <circle cx={-halfW} cy="0" r="3.5" fill="#0b1323" stroke={accentColor} strokeWidth="1.5" />
                      <circle cx={halfW} cy="0" r="3.5" fill="#0b1323" stroke={accentColor} strokeWidth="1.5" />
                    </g>
                  );
                })}
              </g>
            </svg>

            {/* Panning & Zoom Status Badge */}
            <div className="absolute top-3 right-3 bg-surface-container-highest/80 backdrop-blur px-2.5 py-1 rounded text-[11px] font-mono text-on-surface-variant flex items-center gap-2 pointer-events-none border border-surface-container-high/40">
              <span className="material-symbols-outlined text-[14px] text-primary">pan_tool</span>
              <span>Drag canvas to pan • Scroll to zoom</span>
              {(pan.x !== 0 || pan.y !== 0 || zoomLevel !== 1) && (
                <span className="text-primary font-semibold">({Math.round(zoomLevel * 100)}% | {pan.x}px, {pan.y}px)</span>
              )}
            </div>

            {/* Canvas Bottom Stats */}
            <div className="absolute bottom-3 left-3 bg-surface-container/80 backdrop-blur-md px-3 py-1.5 rounded font-label-code-sm text-label-code-sm text-outline border border-surface-container-high/40 flex items-center gap-3">
              <span>Nodes: {nodes.length} Active</span>
              <span>•</span>
              <span>Edges: {edges.length} Causal Vectors</span>
              <span>•</span>
              <span className="text-primary font-semibold">
                Graph Density: {nodes.length > 1 ? ((2 * edges.length) / (nodes.length * (nodes.length - 1))).toFixed(2) : '0.00'}
              </span>
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Inspector Panel */}
        <div className="xl:col-span-4 bg-surface-container-low rounded-xl p-space-lg shadow-md flex flex-col gap-space-md border border-surface-container-high/40">
          {!selectedNode ? (
            <div className="p-8 text-center text-outline font-label-code-sm flex flex-col items-center justify-center gap-2 min-h-[300px]">
              {isLoading ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-primary text-[28px]">progress_activity</span>
                  <span>Loading graph…</span>
                </>
              ) : (
                <span>No node selected</span>
              )}
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between pb-space-xs border-b border-surface-container-high/30">
                <span className="font-label-code-sm text-label-code-sm text-outline uppercase tracking-wide font-semibold">
                  Selected node
                </span>
                <span className="px-2 py-0.5 rounded font-label-code-sm text-label-code-sm uppercase font-bold bg-surface-container text-primary">
                  {selectedNode.type}
                </span>
              </div>

          {/* Node Hero */}
          <div className="flex flex-col gap-1">
            <h3 className="font-headline-md text-headline-md text-on-surface font-bold">
              {selectedNode.name}
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
              {selectedNode.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                const params = new URLSearchParams({ node: selectedNode.name, nodeDesc: selectedNode.description || '' });
                navigate(`/report-analyzer?${params.toString()}`);
              }}
              className="flex-1 py-1.5 rounded bg-surface-container-high hover:bg-surface-bright text-on-surface font-label-code-sm text-label-code-sm text-center transition-colors border border-surface-container-high/40"
            >
              Analyze in Report Analyzer
            </button>
            <button
              onClick={async () => {
                try {
                  await api.createIntervention({
                    title: `CAPA — ${selectedNode.name}`,
                    description: selectedNode.description || `Intervention initiated from Knowledge Graph node ${selectedNode.name}.`,
                    targetedVector: selectedNode.type,
                    priority: selectedNode.status === 'failed' ? 'Critical' : 'Moderate',
                    status: 'Proposed',
                    owner: '',
                    ownerRole: null,
                    dueDate: null,
                    progressPct: 0
                  });
                  showToast(`CAPA created for ${selectedNode.name}. Saved.`);
                  navigate('/interventions');
                } catch (err: any) {
                  showToast(`Error initiating CAPA: ${err?.message || 'Unknown error'}`);
                }
              }}
              className="flex-1 py-1.5 rounded bg-primary-container text-on-primary-container hover:bg-primary font-label-code-sm text-label-code-sm font-semibold text-center transition-colors"
            >
              Deploy CAPA
            </button>
          </div>

          {/* Telemetry Metrics */}
          <div className="grid grid-cols-3 gap-2 p-space-md rounded-lg bg-surface-container-lowest border border-surface-container-high/30">
            <div className="flex flex-col">
              <span className="font-label-code-sm text-[10px] text-outline uppercase">Failure probability</span>
              <span className={`font-label-code-md text-label-code-md font-bold ${
                parseFloat(selectedNode.metrics.failureProb) > 50 ? 'text-error' : 'text-primary'
              }`}>
                {selectedNode.metrics.failureProb}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-code-sm text-[10px] text-outline uppercase">Incidents</span>
              <span className="font-label-code-md text-label-code-md text-on-surface font-bold">
                {selectedNode.metrics.incidentsCount}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-code-sm text-[10px] text-outline uppercase">Health</span>
              <span className="font-label-code-md text-label-code-md text-primary font-bold break-words">
                {selectedNode.metrics.decayScore}
              </span>
            </div>
          </div>

          {/* Live Simulation Delta Card */}
          {lastSimulationDelta && (
            <div className="p-space-sm rounded-lg bg-surface-container border-l-2 border-primary flex flex-col gap-1 text-xs">
              <div className="flex items-center justify-between font-semibold">
                <span className="text-primary font-label-code-sm text-[11px] uppercase">
                  Simulation result
                </span>
                <span className="text-outline font-label-code-sm text-[10px]">Deterministic Heuristic</span>
              </div>
              <div className="flex items-center justify-between text-on-surface-variant font-mono">
                <span>{lastSimulationDelta.barrierName}:</span>
                <span className="text-on-surface font-bold">
                  {lastSimulationDelta.barrierPrevProb} &rarr; {lastSimulationDelta.barrierNewProb}
                </span>
              </div>
              <div className="flex items-center justify-between text-on-surface-variant font-mono">
                <span>Downstream SIF Knot:</span>
                <span className="text-error font-bold">
                  {lastSimulationDelta.sifPrevProb} &rarr; {lastSimulationDelta.sifNewProb}
                </span>
              </div>
            </div>
          )}

          {/* Upstream / Downstream Relationships */}
          <div className="flex flex-col gap-space-xs">
            <span className="font-label-code-sm text-label-code-sm text-outline uppercase tracking-wide font-semibold">
              Connected entities
            </span>
            <div className="space-y-1.5">
              {connectedNodes.map((target) => {
                return (
                  <div
                    key={target.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedNodeId(target.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedNodeId(target.id);
                      }
                    }}
                    className="p-space-sm rounded bg-surface-container hover:bg-surface-container-high transition-colors flex items-start justify-between gap-2 cursor-pointer border border-surface-container-high/30"
                  >
                    <div className="flex items-start gap-2 min-w-0">
                      <span className="material-symbols-outlined text-[16px] text-primary shrink-0">
                        chevron_right
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface break-words">
                        {target.name}
                      </span>
                    </div>
                    <span className="font-label-code-sm text-[10px] uppercase text-outline px-1.5 py-0.5 rounded bg-surface-container-high shrink-0">
                      {target.type}
                    </span>
                  </div>
                );
              })}
              {connectedNodes.length === 0 && (
                <p className="font-body-sm text-body-sm text-outline italic p-space-sm">
                  No linked entities found in the current topology.
                </p>
              )}
            </div>
          </div>

          {/* Interactive Simulation Action */}
          {selectedNode.type === 'barrier' && (
            <div className="p-space-md rounded-lg bg-surface-container flex flex-col gap-2 mt-auto border border-surface-container-high/40">
              <div className="flex items-center justify-between">
                <span className="font-label-code-sm text-label-code-sm text-on-surface font-semibold">
                  What-if: barrier health
                </span>
                <span className={`font-label-code-sm text-label-code-sm font-bold uppercase ${selectedNode.status === 'mitigating' ? 'text-primary' : 'text-error'}`}>
                  {selectedNode.status === 'mitigating' ? 'Verified Intact' : 'Circumvention Detected'}
                </span>
              </div>
              <p className="font-body-sm text-[12px] text-on-surface-variant">
                Switch this barrier between failed and intact to see the effect on overall SIF probability.
              </p>
              <button
                onClick={() => handleRestoreBarrier(selectedNode.id)}
                className={`py-2 px-space-md rounded font-headline-sm text-headline-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
                  selectedNode.status === 'failed'
                    ? 'bg-primary hover:bg-primary-container text-on-primary shadow-md'
                    : 'bg-surface-container-high hover:bg-surface-bright text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">
                  {selectedNode.status === 'failed' ? 'build_circle' : 'undo'}
                </span>
                <span>
                  {selectedNode.status === 'failed' ? 'Simulate restoring this barrier' : 'Reset to failed state'}
                </span>
              </button>
            </div>
          )}

          </>
          )}
        </div>
      </div>
    </div>
  );
};
