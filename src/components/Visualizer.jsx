import React, { useEffect, useRef } from 'react';

/**
 * TreeVisualizer - Adapted Canvas Graphics Engine for React Lifecycles.
 */
class TreeVisualizerClass {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = this.canvas.getContext('2d');
    this.animationId = null;
    this.type = null;
    this.nodes = [];
    this.edges = [];
    this.state = {};
    this.isActive = true; // active loop check flag
    
    // Resize handler
    this.resize = this.resize.bind(this);
    window.addEventListener('resize', this.resize);
    this.resize();

    // Mouse interactive state
    this.mouse = { x: 0, y: 0, isDown: false, draggedNode: null };
    this.setupMouseEvents();
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.parentNode.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height || 450;
  }

  cleanup() {
    this.isActive = false; // deactivate loops
    window.removeEventListener('resize', this.resize);
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    if (this.autoSlideInterval) {
      clearInterval(this.autoSlideInterval);
      this.autoSlideInterval = null;
    }
    // Clean up inline UI added dynamically
    const dynamicUis = document.querySelectorAll('.dynamic-visualizer-ui');
    dynamicUis.forEach(el => el.remove());
    
    // Reset canvas event listeners
    this.canvas.onmousedown = null;
    this.canvas.onmousemove = null;
    this.canvas.onmouseup = null;
    this.canvas.ontouchstart = null;
    this.canvas.ontouchmove = null;
    this.canvas.ontouchend = null;
  }

  setupMouseEvents() {
    const getPos = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: clientX - rect.left,
        y: clientY - rect.top
      };
    };

    const handleStart = (e) => {
      const pos = getPos(e);
      this.mouse.x = pos.x;
      this.mouse.y = pos.y;
      this.mouse.isDown = true;
      this.onMouseDown(pos.x, pos.y);
    };

    const handleMove = (e) => {
      const pos = getPos(e);
      this.mouse.x = pos.x;
      this.mouse.y = pos.y;
      this.onMouseMove(pos.x, pos.y);
    };

    const handleEnd = () => {
      this.mouse.isDown = false;
      this.onMouseUp();
    };

    this.canvas.onmousedown = handleStart;
    this.canvas.onmousemove = handleMove;
    this.canvas.onmouseup = handleEnd;
    this.canvas.ontouchstart = handleStart;
    this.canvas.ontouchmove = handleMove;
    this.canvas.ontouchend = handleEnd;
  }

  onMouseDown(x, y) {}
  onMouseMove(x, y) {}
  onMouseUp() {}

  start(type, data = {}) {
    this.type = type;
    this.resize();
    this.state = {
      time: 0,
      alertFlash: 0,
      alertMsg: "",
      ...data
    };
    
    switch (type) {
      case "floating-graph":
        this.initFloatingGraph(true);
        break;
      case "floating-graph-2":
        this.initFloatingGraph(false, true);
        break;
      case "floating-graph-3":
        this.initFloatingGraph(false, false, true);
        break;
      case "terminology-tree":
      case "terminology-tree-2":
      case "terminology-tree-3":
        this.initTerminologyTree();
        break;
      case "level-slider-tree":
      case "level-slider-tree-input":
        this.initLevelSliderTree();
        break;
      case "edge-adder-tree":
      case "edge-adder-tree-2":
        this.initEdgeAdderTree();
        break;
      case "bst-drag-game":
      case "bst-drag-game-2":
      case "bst-drag-game-3":
        this.initBstDragGame();
        break;
      case "dfs-traversal":
      case "dfs-traversal-2":
      case "dfs-traversal-3":
        this.initDfsTraversal();
        break;
      case "bfs-traversal":
      case "bfs-traversal-2":
        this.initBfsTraversal();
        break;
      case "expression-tree":
      case "expression-tree-2":
        this.initExpressionTree();
        break;
    }
  }

  drawNode(x, y, label, options = {}) {
    const ctx = this.ctx;
    const radius = options.radius || 20;
    
    if (options.glow) {
      ctx.beginPath();
      ctx.arc(x, y, radius + 8, 0, Math.PI * 2);
      ctx.fillStyle = options.glowColor || 'rgba(99, 102, 241, 0.15)';
      ctx.fill();
    }

    if (options.borderGlow) {
      ctx.beginPath();
      ctx.arc(x, y, radius + 4, 0, Math.PI * 2);
      ctx.strokeStyle = options.borderGlowColor || 'rgba(99, 102, 241, 0.5)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = options.bgColor || '#1e293b';
    ctx.fill();

    ctx.strokeStyle = options.strokeColor || '#475569';
    ctx.lineWidth = options.lineWidth || 2;
    ctx.stroke();

    ctx.fillStyle = options.textColor || '#ffffff';
    ctx.font = 'bold 14px Outfit';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y);
  }

  drawEdge(x1, y1, x2, y2, options = {}) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    
    if (options.dashed) {
      ctx.setLineDash([5, 5]);
    } else {
      ctx.setLineDash([]);
    }

    ctx.lineTo(x2, y2);
    ctx.strokeStyle = options.color || '#475569';
    ctx.lineWidth = options.width || 2;
    ctx.stroke();
    ctx.setLineDash([]);
  }

  drawAlertBanner() {
    if (this.state.alertFlash > 0) {
      if (this.state.alertFlash < 99999) {
        this.state.alertFlash--;
      }
      const alpha = Math.min(1, this.state.alertFlash / 30);
      const ctx = this.ctx;
      const w = this.canvas.width;
      
      ctx.fillStyle = `rgba(239, 68, 68, ${0.85 * alpha})`;
      ctx.fillRect(0, 0, w, 50);
      
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.font = 'bold 15px Outfit';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.state.alertMsg || "CYCLE DETECTED: NOT A TREE!", w / 2, 25);
    }
  }

  playAudioCue(type) {
    if (!this.soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      if (type === 'success') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
      } else if (type === 'error') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(80, audioCtx.currentTime + 0.25);
        gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
      }
    } catch (e) {
      console.warn("Web Audio blocked.", e);
    }
  }

  // --- SUB-VISUALIZERS (PORTED DIRECTLY FOR REACT RUNTIME) ---

  initFloatingGraph(showCycle = false, linkedList = false, cuttable = false) {
    const w = this.canvas.width;
    const h = this.canvas.height;

    if (linkedList) {
      const spacing = w / 5;
      const yVal = h / 2;
      this.nodes = [
        { id: 0, x: spacing, y: yVal, vx: 0, vy: 0, label: "A" },
        { id: 1, x: spacing * 2, y: yVal, vx: 0, vy: 0, label: "B" },
        { id: 2, x: spacing * 3, y: yVal, vx: 0, vy: 0, label: "C" },
        { id: 3, x: spacing * 4, y: yVal, vx: 0, vy: 0, label: "D" }
      ];
      this.edges = [
        { u: 0, v: 1 },
        { u: 1, v: 2 },
        { u: 2, v: 3 }
      ];
    } else if (cuttable) {
      this.nodes = [
        { id: 0, x: w/2, y: h/4, label: "A", vx:0, vy:0 },
        { id: 1, x: w/3, y: h/2, label: "B", vx:0, vy:0 },
        { id: 2, x: 2*w/3, y: h/2, label: "C", vx:0, vy:0 },
        { id: 3, x: w/4, y: 3*h/4, label: "D", vx:0, vy:0 },
        { id: 4, x: 5*w/12, y: 3*h/4, label: "E", vx:0, vy:0 }
      ];
      this.edges = [
        { id: 0, u: 0, v: 1 },
        { id: 1, u: 0, v: 2 },
        { id: 2, u: 1, v: 3 },
        { id: 3, u: 1, v: 4 }
      ];
      this.state.components = [0, 0, 0, 0, 0];
    } else {
      this.nodes = [
        { id: 0, x: w/2, y: h/2 - 60, vx: (Math.random()-0.5)*0.8, vy: (Math.random()-0.5)*0.8, label: "1" },
        { id: 1, x: w/2 - 80, y: h/2 + 40, vx: (Math.random()-0.5)*0.8, vy: (Math.random()-0.5)*0.8, label: "2" },
        { id: 2, x: w/2 + 80, y: h/2 + 40, vx: (Math.random()-0.5)*0.8, vy: (Math.random()-0.5)*0.8, label: "3" },
        { id: 3, x: w/2 - 140, y: h/2 - 20, vx: (Math.random()-0.5)*0.8, vy: (Math.random()-0.5)*0.8, label: "4" },
        { id: 4, x: w/2 + 140, y: h/2 - 20, vx: (Math.random()-0.5)*0.8, vy: (Math.random()-0.5)*0.8, label: "5" }
      ];
      this.edges = [
        { u: 0, v: 1 },
        { u: 0, v: 2 },
        { u: 1, v: 3 },
        { u: 2, v: 4 }
      ];
      this.state.cycleTimer = 0;
      this.state.showCycleEdge = false;
    }

    if (showCycle) {
      const overlay = document.createElement('div');
      overlay.className = 'canvas-overlay bottom-center dynamic-visualizer-ui glass-panel';
      overlay.style.width = '300px';
      overlay.innerHTML = `
        <div class="overlay-title">Cycle Demonstration</div>
        <div style="margin:0.4rem 0; display:flex; justify-content:center;">
          <button class="btn-visualizer btn btn-sm btn-primary" id="btn-toggle-cycle" style="width: 100%;">
            🔗 Add Edge (Create Cycle)
          </button>
        </div>
        <div style="font-size:0.8rem; color:var(--text-muted); margin-top:0.4rem; text-align:center;">
          Click the button to manually add an edge between node 4 and node 5.
        </div>
      `;
      this.canvas.parentNode.appendChild(overlay);

      const toggleBtn = document.getElementById('btn-toggle-cycle');
      if (toggleBtn) {
        toggleBtn.onclick = () => {
          this.state.showCycleEdge = !this.state.showCycleEdge;
          if (this.state.showCycleEdge) {
            this.state.alertFlash = 999999;
            this.state.alertMsg = "CYCLE DETECTED: GRAPH IS NO LONGER A TREE!";
            this.playAudioCue('error');
            toggleBtn.innerHTML = `❌ Remove Edge (Fix Cycle)`;
            toggleBtn.className = 'btn-visualizer btn btn-sm btn-danger';
            toggleBtn.style.width = '100%';
          } else {
            this.state.alertFlash = 0;
            toggleBtn.innerHTML = `🔗 Add Edge (Create Cycle)`;
            toggleBtn.className = 'btn-visualizer btn btn-sm btn-primary';
            toggleBtn.style.width = '100%';
          }
        };
      }
    }

    if (cuttable) {
      const overlay = document.createElement('div');
      overlay.className = 'canvas-overlay dynamic-visualizer-ui glass-panel';
      overlay.innerHTML = `
        <div class="overlay-title">Structure State</div>
        <div class="overlay-metric" id="cut-info">
          Trees (Forest): <span class="metric-highlight">1</span>
        </div>
        <div style="font-size: 0.8rem; margin-top: 0.4rem; color: var(--text-muted);">
          Click any edge to delete/cut it.
        </div>
      `;
      this.canvas.parentNode.appendChild(overlay);
    }

    const loop = () => {
      this.state.time++;
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      const w = this.canvas.width;
      const h = this.canvas.height;
      
      if (!linkedList && !cuttable) {
        this.nodes.forEach(n1 => {
          const pad = 40;
          if (n1.x < pad) { n1.x = pad; n1.vx *= -1; }
          if (n1.x > w - pad) { n1.x = w - pad; n1.vx *= -1; }
          if (n1.y < pad) { n1.y = pad; n1.vy *= -1; }
          if (n1.y > h - pad) { n1.y = h - pad; n1.vy *= -1; }

          this.nodes.forEach(n2 => {
            if (n1.id === n2.id) return;
            const dx = n2.x - n1.x;
            const dy = n2.y - n1.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 120 && dist > 1) {
              const force = (120 - dist) * 0.0003;
              n1.vx -= (dx / dist) * force;
              n1.vy -= (dy / dist) * force;
            }
          });

          n1.vx = Math.max(-1.5, Math.min(1.5, n1.vx * 0.98));
          n1.vy = Math.max(-1.5, Math.min(1.5, n1.vy * 0.98));
          n1.x += n1.vx;
          n1.y += n1.vy;
        });

        if (showCycle) {
          // Manually managed via buttons, no auto-timer
        }
      }

      this.edges.forEach(e => {
        const n1 = this.nodes.find(n => n.id === e.u);
        const n2 = this.nodes.find(n => n.id === e.v);
        if (!n1 || !n2) return;

        let color = '#10b981';
        let width = 3;
        
        if (cuttable) {
          color = '#6366f1';
        }
        
        this.drawEdge(n1.x, n1.y, n2.x, n2.y, { color, width });
      });

      if (showCycle && this.state.showCycleEdge) {
        const n1 = this.nodes[3];
        const n2 = this.nodes[4];
        const dashFactor = this.state.time % 20 > 10;
        this.drawEdge(n1.x, n1.y, n2.x, n2.y, {
          color: '#ef4444',
          width: 4,
          dashed: dashFactor
        });
      }

      this.nodes.forEach(n => {
        let options = {
          radius: 20,
          bgColor: '#1e293b',
          strokeColor: '#475569',
          glow: true,
          glowColor: 'rgba(16, 185, 129, 0.1)'
        };
        
        if (showCycle && this.state.showCycleEdge) {
          options.strokeColor = '#ef4444';
          options.glowColor = 'rgba(239, 68, 68, 0.1)';
        } else if (cuttable) {
          const comp = this.state.components[n.id];
          const colors = [
            { bg: '#312e81', border: '#6366f1', glow: 'rgba(99, 102, 241, 0.15)' },
            { bg: '#581c87', border: '#a855f7', glow: 'rgba(168, 85, 247, 0.15)' },
            { bg: '#064e3b', border: '#10b981', glow: 'rgba(16, 185, 129, 0.15)' }
          ];
          options.bgColor = colors[comp]?.bg || '#1e293b';
          options.strokeColor = colors[comp]?.border || '#475569';
          options.glowColor = colors[comp]?.glow || 'rgba(255,255,255,0.05)';
        }

        this.drawNode(n.x, n.y, n.label, options);
      });

      this.drawAlertBanner();
      this.animationId = requestAnimationFrame(loop);
    };

    if (cuttable) {
      const distToSegment = (x, y, x1, y1, x2, y2) => {
        const A = x - x1;
        const B = y - y1;
        const C = x2 - x1;
        const D = y2 - y1;
        const dot = A * C + B * D;
        const lenSq = C * C + D * D;
        let param = -1;
        if (lenSq !== 0) param = dot / lenSq;
        
        let xx, yy;
        if (param < 0) {
          xx = x1;
          yy = y1;
        } else if (param > 1) {
          xx = x2;
          yy = y2;
        } else {
          xx = x1 + param * C;
          yy = y1 + param * D;
        }
        return Math.hypot(x - xx, y - yy);
      };

      this.onMouseDown = (mx, my) => {
        let clickedEdgeIdx = -1;
        for (let i = 0; i < this.edges.length; i++) {
          const e = this.edges[i];
          const n1 = this.nodes.find(n => n.id === e.u);
          const n2 = this.nodes.find(n => n.id === e.v);
          if (n1 && n2) {
            const dist = distToSegment(mx, my, n1.x, n1.y, n2.x, n2.y);
            if (dist < 10) {
              clickedEdgeIdx = i;
              break;
            }
          }
        }

        if (clickedEdgeIdx !== -1) {
          this.edges.splice(clickedEdgeIdx, 1);
          this.playAudioCue('success');
          this.updateComponents();
        }
      };

      this.updateComponents = () => {
        const comps = new Array(this.nodes.length).fill(-1);
        let compCount = 0;
        
        const dfs = (nodeId, c) => {
          comps[nodeId] = c;
          this.edges.forEach(e => {
            if (e.u === nodeId && comps[e.v] === -1) dfs(e.v, c);
            if (e.v === nodeId && comps[e.u] === -1) dfs(e.u, c);
          });
        };

        for (let i = 0; i < this.nodes.length; i++) {
          if (comps[i] === -1) {
            dfs(i, compCount);
            compCount++;
          }
        }
        this.state.components = comps;
        const info = document.getElementById('cut-info');
        if (info) {
          info.innerHTML = `Trees (Forest): <span class="metric-${compCount > 1 ? 'success' : 'highlight'}">${compCount}</span>`;
        }
      };
    }

    loop();
  }

  initTerminologyTree() {
    const w = this.canvas.width;
    const h = this.canvas.height;
    
    const rootY = h * 0.2;
    const lvl1Y = h * 0.45;
    const lvl2Y = h * 0.75;
    
    this.nodes = [
      { id: 'A', x: w/2, y: rootY, label: "A", type: "root" },
      { id: 'B', x: w/3, y: lvl1Y, label: "B", type: "internal" },
      { id: 'C', x: 2*w/3, y: lvl1Y, label: "C", type: "internal" },
      { id: 'D', x: w/5, y: lvl2Y, label: "D", type: "leaf" },
      { id: 'E', x: 7*w/15, y: lvl2Y, label: "E", type: "leaf" },
      { id: 'F', x: 4*w/5, y: lvl2Y, label: "F", type: "leaf" }
    ];

    this.edges = [
      { u: 'A', v: 'B' },
      { u: 'A', v: 'C' },
      { u: 'B', v: 'D' },
      { u: 'B', v: 'E' },
      { u: 'C', v: 'F' }
    ];

    this.state.hoveredTerm = null;

    const bindTerms = () => {
      const items = document.querySelectorAll('.term-item');
      if (items.length === 0) {
        setTimeout(bindTerms, 100);
        return;
      }
      items.forEach(el => {
        el.onmouseenter = () => {
          this.state.hoveredTerm = el.getAttribute('data-term');
          items.forEach(i => i.classList.remove('active'));
          el.classList.add('active');
        };
        el.onmouseleave = () => {
          this.state.hoveredTerm = null;
          el.classList.remove('active');
        };
      });
    };
    bindTerms();

    const loop = () => {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      const term = this.state.hoveredTerm;

      this.edges.forEach(e => {
        const n1 = this.nodes.find(n => n.id === e.u);
        const n2 = this.nodes.find(n => n.id === e.v);
        
        let color = '#475569';
        let width = 2;
        let dashed = false;

        if (term === 'edge') {
          color = '#38bdf8';
          width = 4;
        } else if (term === 'ancestor' && ((e.u==='A'&&e.v==='B') || (e.u==='B'&&e.v==='E'))) {
          color = '#a855f7';
          width = 4;
        } else if (term === 'descendant' && (e.u==='B' || e.v==='B')) {
          color = '#f59e0b';
          width = 4;
        } else if (term === 'parent-child' && e.u==='B' && e.v==='E') {
          color = '#10b981';
          width = 4;
        }

        this.drawEdge(n1.x, n1.y, n2.x, n2.y, { color, width, dashed });
      });

      if (term === 'sibling') {
        const n1 = this.nodes.find(n => n.id === 'D');
        const n2 = this.nodes.find(n => n.id === 'E');
        this.drawEdge(n1.x, n1.y, n2.x, n2.y, {
          color: '#f97316',
          width: 2,
          dashed: true
        });
      }

      this.nodes.forEach(n => {
        let opt = {
          radius: 20,
          bgColor: '#1e293b',
          strokeColor: '#475569',
          glow: false
        };

        if (term === 'node') {
          opt.strokeColor = '#06b6d4';
          opt.glow = true;
          opt.glowColor = 'rgba(6, 182, 212, 0.15)';
        } else if (term === 'root' && n.type === 'root') {
          opt.strokeColor = '#fbbf24';
          opt.glow = true;
          opt.glowColor = 'rgba(251, 191, 36, 0.25)';
          opt.borderGlow = true;
          opt.borderGlowColor = 'rgba(251, 191, 36, 0.4)';
        } else if (term === 'leaf' && n.type === 'leaf') {
          opt.strokeColor = '#10b981';
          opt.glow = true;
          opt.glowColor = 'rgba(16, 185, 129, 0.2)';
        } else if (term === 'internal' && n.type === 'internal') {
          opt.strokeColor = '#6366f1';
          opt.glow = true;
          opt.glowColor = 'rgba(99, 102, 241, 0.2)';
        } else if (term === 'parent-child') {
          if (n.id === 'B') {
            opt.strokeColor = '#10b981';
            opt.bgColor = '#064e3b';
          } else if (n.id === 'E') {
            opt.strokeColor = '#34d399';
            opt.bgColor = '#022c22';
          }
        } else if (term === 'sibling' && (n.id === 'D' || n.id === 'E')) {
          opt.strokeColor = '#f97316';
          opt.glow = true;
          opt.glowColor = 'rgba(249, 115, 22, 0.15)';
        } else if (term === 'ancestor' && (n.id === 'A' || n.id === 'B' || n.id === 'E')) {
          opt.strokeColor = '#c084fc';
          opt.glow = true;
          opt.glowColor = 'rgba(168, 85, 247, 0.2)';
        } else if (term === 'descendant' && (n.id === 'B' || n.id === 'D' || n.id === 'E')) {
          opt.strokeColor = '#fbbf24';
          opt.glow = true;
          opt.glowColor = 'rgba(251, 191, 36, 0.2)';
        }

        this.drawNode(n.x, n.y, n.label, opt);
      });

      this.animationId = requestAnimationFrame(loop);
    };

    loop();
  }

  initLevelSliderTree() {
    const w = this.canvas.width;
    const h = this.canvas.height;

    const spacingY = h / 5.5;
    const y0 = h * 0.15;
    const y1 = y0 + spacingY;
    const y2 = y1 + spacingY;
    const y3 = y2 + spacingY;

    this.nodes = [
      { id: 'A', x: w/2, y: y0, label: "A", lvl: 0 },
      { id: 'B', x: w/4, y: y1, label: "B", lvl: 1 },
      { id: 'C', x: w/2, y: y1, label: "C", lvl: 1 },
      { id: 'D', x: 3*w/4, y: y1, label: "D", lvl: 1 },
      { id: 'E', x: w/8, y: y2, label: "E", lvl: 2 },
      { id: 'F', x: 3*w/8, y: y2, label: "F", lvl: 2 },
      { id: 'G', x: w/2, y: y2, label: "G", lvl: 2 },
      { id: 'H', x: 5*w/8, y: y2, label: "H", lvl: 2 },
      { id: 'I', x: 3*w/4, y: y2, label: "I", lvl: 2 },
      { id: 'J', x: 7*w/8, y: y2, label: "J", lvl: 2 },
      { id: 'K', x: w/8, y: y3, label: "K", lvl: 3 },
      { id: 'L', x: 3*w/8, y: y3, label: "L", lvl: 3 },
      { id: 'M', x: 7*w/8, y: y3, label: "M", lvl: 3 }
    ];

    this.edges = [
      { u: 'A', v: 'B' }, { u: 'A', v: 'C' }, { u: 'A', v: 'D' },
      { u: 'B', v: 'E' }, { u: 'B', v: 'F' },
      { u: 'C', v: 'G' }, { u: 'C', v: 'H' },
      { u: 'D', v: 'I' }, { u: 'D', v: 'J' },
      { u: 'E', v: 'K' }, { u: 'F', v: 'L' }, { u: 'J', v: 'M' }
    ];

    const overlay = document.createElement('div');
    overlay.className = 'canvas-overlay bottom-center dynamic-visualizer-ui glass-panel';
    overlay.style.width = '360px';
    overlay.style.padding = '1.25rem';
    overlay.innerHTML = `
      <div class="overlay-title" style="font-size: 1rem; font-weight: 700; margin-bottom: 0.75rem;">Scan Levels</div>
      <div class="level-slider-container">
        <input type="range" class="level-slider" id="levelScanSlider" min="0" max="3" value="0" style="width: 100%; height: 10px; margin: 12px 0;">
        <div style="display:flex; justify-content:space-between; font-size:0.85rem; font-weight:600; color: var(--text-secondary);">
          <span>Lvl 0</span>
          <span>Lvl 1</span>
          <span>Lvl 2</span>
          <span>Lvl 3</span>
        </div>
      </div>
      <div style="font-size:0.9rem; margin-top:0.8rem; border-top:1px solid var(--border-color); padding-top:0.6rem; display:flex; justify-content:space-between;">
        <span>Tree Height: <strong class="metric-highlight">3</strong></span>
        <span>Scanning Lvl: <strong id="scanVal" class="metric-success">0</strong></span>
      </div>
    `;
    this.canvas.parentNode.appendChild(overlay);

    const slider = document.getElementById('levelScanSlider');
    const scanText = document.getElementById('scanVal');
    this.state.currentLvl = 0;

    if (slider) {
      slider.oninput = (e) => {
        this.state.currentLvl = parseInt(e.target.value);
        if (scanText) scanText.innerText = this.state.currentLvl;
      };
    }

    const loop = () => {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      const activeLvl = this.state.currentLvl;

      let scanY = y0;
      if (activeLvl === 1) scanY = y1;
      if (activeLvl === 2) scanY = y2;
      if (activeLvl === 3) scanY = y3;

      this.ctx.beginPath();
      this.ctx.moveTo(0, scanY);
      this.ctx.lineTo(this.canvas.width, scanY);
      this.ctx.strokeStyle = 'rgba(6, 182, 212, 0.4)';
      this.ctx.lineWidth = 3;
      this.ctx.setLineDash([10, 5]);
      this.ctx.stroke();
      this.ctx.setLineDash([]);

      const scanGrad = this.ctx.createLinearGradient(0, scanY-15, 0, scanY+15);
      scanGrad.addColorStop(0, 'rgba(6, 182, 212, 0)');
      scanGrad.addColorStop(0.5, 'rgba(6, 182, 212, 0.15)');
      scanGrad.addColorStop(1, 'rgba(6, 182, 212, 0)');
      this.ctx.fillStyle = scanGrad;
      this.ctx.fillRect(0, scanY-15, this.canvas.width, 30);

      this.edges.forEach(e => {
        const n1 = this.nodes.find(n => n.id === e.u);
        const n2 = this.nodes.find(n => n.id === e.v);
        this.drawEdge(n1.x, n1.y, n2.x, n2.y, { color: '#334155', width: 2 });
      });

      this.nodes.forEach(n => {
        let opt = {
          radius: 18,
          bgColor: '#1e293b',
          strokeColor: '#475569'
        };

        if (n.lvl === activeLvl) {
          opt.strokeColor = '#06b6d4';
          opt.glow = true;
          opt.glowColor = 'rgba(6, 182, 212, 0.25)';
          opt.borderGlow = true;
          opt.borderGlowColor = 'rgba(6, 182, 212, 0.5)';
        }

        this.drawNode(n.x, n.y, n.label, opt);
      });

      this.animationId = requestAnimationFrame(loop);
    };

    loop();
  }

  initEdgeAdderTree() {
    const w = this.canvas.width;
    const h = this.canvas.height;

    // Start with 5 pre-populated nodes to show a nice tree layout and demonstrate n-1 edges on load
    this.nodes = [
      { id: 0, x: w/2, y: h/2 - 120, label: "Root", vx: 0, vy: 0 },
      { id: 1, x: w/2 - 85, y: h/2 - 40, label: "#1", vx: 0, vy: 0 },
      { id: 2, x: w/2 + 85, y: h/2 - 40, label: "#2", vx: 0, vy: 0 },
      { id: 3, x: w/2 - 130, y: h/2 + 40, label: "#3", vx: 0, vy: 0 },
      { id: 4, x: w/2 + 130, y: h/2 + 40, label: "#4", vx: 0, vy: 0 }
    ];
    this.edges = [
      { u: 0, v: 1 },
      { u: 0, v: 2 },
      { u: 1, v: 3 },
      { u: 2, v: 4 }
    ];
    this.state.hoverNode = null;
    this.state.selectedNodes = [];
    this.state.uniquePath = [];
    this.state.draggedNode = null;
    this.state.dragOffsetX = 0;
    this.state.dragOffsetY = 0;

    const overlay = document.createElement('div');
    overlay.className = 'canvas-overlay dynamic-visualizer-ui glass-panel';
    overlay.innerHTML = `
      <div class="overlay-title">Dynamic Tree Growth</div>
      <div class="overlay-metric">
        Nodes (n): <span class="metric-highlight" id="lbl-n">5</span> | 
        Edges (e): <span class="metric-success" id="lbl-e">4</span>
      </div>
      <div style="margin-top:0.6rem; display:flex; gap:0.5rem;">
        <button class="btn-visualizer btn btn-sm btn-primary" id="btn-add-node">+ Add Node</button>
        <button class="btn-visualizer btn btn-sm btn-outline-danger" id="btn-clear-growth" style="color:#fca5a5;">Reset</button>
      </div>
      <div style="font-size:0.75rem; color:var(--text-muted); margin-top:0.6rem;">
        Click <strong>Add Node</strong> to expand. Drag any node to position it. Click 2 nodes to find the unique path!
      </div>
    `;
    this.canvas.parentNode.appendChild(overlay);

    const updateLabels = () => {
      const nLabel = document.getElementById('lbl-n');
      const eLabel = document.getElementById('lbl-e');
      if (nLabel) nLabel.innerText = this.nodes.length;
      if (eLabel) eLabel.innerText = this.edges.length;
    };

    const spawnNode = () => {
      const newId = this.nodes.length;
      
      // Connect to a random existing node to create natural branching
      const parent = this.nodes[Math.floor(Math.random() * this.nodes.length)];
      
      // Spawn at a random angle at a distance of 80 pixels from parent
      const angle = Math.random() * Math.PI * 2;
      const x = Math.max(30, Math.min(this.canvas.width - 30, parent.x + Math.cos(angle) * 80));
      const y = Math.max(30, Math.min(this.canvas.height - 30, parent.y + Math.sin(angle) * 80));

      this.nodes.push({ id: newId, x, y, label: `#${newId}`, vx: 0, vy: 0 });
      this.edges.push({ u: parent.id, v: newId });
      this.state.uniquePath = [];
      this.state.selectedNodes = [];
      this.playAudioCue('success');
      updateLabels();
    };

    const addBtn = document.getElementById('btn-add-node');
    const clearBtn = document.getElementById('btn-clear-growth');
    if (addBtn) addBtn.onclick = spawnNode;
    if (clearBtn) {
      clearBtn.onclick = () => {
        this.nodes = [{ id: 0, x: w/2, y: h/2 - 80, label: "Root", vx: 0, vy: 0 }];
        this.edges = [];
        this.state.selectedNodes = [];
        this.state.uniquePath = [];
        updateLabels();
      };
    }

    this.onMouseDown = (mx, my) => {
      let clickedNode = null;
      this.nodes.forEach(n => {
        if (Math.hypot(n.x - mx, n.y - my) < 22) {
          clickedNode = n;
        }
      });

      if (clickedNode !== null) {
        // Start dragging
        this.state.draggedNode = clickedNode;
        this.state.dragOffsetX = clickedNode.x - mx;
        this.state.dragOffsetY = clickedNode.y - my;

        // Path selection logic
        const idx = this.state.selectedNodes.findIndex(n => n.id === clickedNode.id);
        if (idx !== -1) {
          this.state.selectedNodes.splice(idx, 1);
        } else {
          if (this.state.selectedNodes.length >= 2) {
            this.state.selectedNodes = [clickedNode];
          } else {
            this.state.selectedNodes.push(clickedNode);
          }
        }
        
        if (this.state.selectedNodes.length === 2) {
          this.findPath(this.state.selectedNodes[0].id, this.state.selectedNodes[1].id);
        } else {
          this.state.uniquePath = [];
        }
      }
    };

    this.onMouseMove = (mx, my) => {
      if (this.state.draggedNode) {
        const n = this.state.draggedNode;
        n.x = Math.max(30, Math.min(this.canvas.width - 30, mx + this.state.dragOffsetX));
        n.y = Math.max(30, Math.min(this.canvas.height - 30, my + this.state.dragOffsetY));
        n.vx = 0;
        n.vy = 0;
      }
    };

    this.onMouseUp = () => {
      this.state.draggedNode = null;
    };

    this.findPath = (startId, endId) => {
      const visited = new Set();
      const parent = {};
      const q = [startId];
      visited.add(startId);

      while (q.length > 0) {
        const curr = q.shift();
        if (curr === endId) break;

        this.edges.forEach(e => {
          let neighbor = -1;
          if (e.u === curr) neighbor = e.v;
          if (e.v === curr) neighbor = e.u;
          
          if (neighbor !== -1 && !visited.has(neighbor)) {
            visited.add(neighbor);
            parent[neighbor] = curr;
            q.push(neighbor);
          }
        });
      }

      const path = [];
      let temp = endId;
      while (temp !== undefined) {
        path.push(temp);
        temp = parent[temp];
      }
      this.state.uniquePath = path.reverse();
    };

    const loop = () => {
      if (!this.isActive) return;
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      // Force-directed physics relaxation
      const minSeparation = 75; // minimum distance between nodes
      const kRepulsion = 0.65;   // strong overlap repulsion
      const idealDist = 90;     // spring length threshold
      const kAttraction = 0.06;  // spring strength

      // 1. Repulsion between all nodes (prevent overlapping)
      for (let i = 0; i < this.nodes.length; i++) {
        for (let j = i + 1; j < this.nodes.length; j++) {
          const n1 = this.nodes[i];
          const n2 = this.nodes[j];
          let dx = n2.x - n1.x;
          let dy = n2.y - n1.y;
          let dist = Math.hypot(dx, dy);
          
          if (dist < 1) {
            // Symmetry breaker: apply a small random displacement
            const angle = Math.random() * Math.PI * 2;
            dx = Math.cos(angle) * 2;
            dy = Math.sin(angle) * 2;
            dist = 2;
          }
          
          if (dist < minSeparation) {
            const force = (minSeparation - dist) * kRepulsion;
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;
            n1.vx -= fx;
            n1.vy -= fy;
            n2.vx += fx;
            n2.vy += fy;
          }
        }
      }

      // 2. Spring attraction along connected edges (only pull together if stretched far)
      this.edges.forEach(e => {
        const n1 = this.nodes.find(n => n.id === e.u);
        const n2 = this.nodes.find(n => n.id === e.v);
        if (!n1 || !n2) return;
        const dx = n2.x - n1.x;
        const dy = n2.y - n1.y;
        const dist = Math.hypot(dx, dy) || 0.1;
        
        if (dist > idealDist) {
          const delta = dist - idealDist;
          const force = delta * kAttraction;
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          
          n1.vx += fx;
          n1.vy += fy;
          n2.vx -= fx;
          n2.vy -= fy;
        }
      });

      // 3. Apply changes with damping
      this.nodes.forEach(n => {
        // Skip updating positions via physics for the node being dragged, allowing perfect drag follow
        if (this.state.draggedNode && n.id === this.state.draggedNode.id) {
          n.vx = 0;
          n.vy = 0;
          return;
        }
        if (n.id === 0) return; // Keep Root anchored in place
        
        n.x += n.vx;
        n.y += n.vy;
        n.vx *= 0.75;
        n.vy *= 0.75;

        // Keep inside canvas bounds
        n.x = Math.max(30, Math.min(this.canvas.width - 30, n.x));
        n.y = Math.max(30, Math.min(this.canvas.height - 30, n.y));
      });

      // Render edges
      this.edges.forEach(e => {
        const n1 = this.nodes.find(n => n.id === e.u);
        const n2 = this.nodes.find(n => n.id === e.v);
        
        let isPath = false;
        if (this.state.uniquePath.length > 1) {
          for (let i = 0; i < this.state.uniquePath.length - 1; i++) {
            const u = this.state.uniquePath[i];
            const v = this.state.uniquePath[i+1];
            if ((e.u === u && e.v === v) || (e.u === v && e.v === u)) {
              isPath = true;
              break;
            }
          }
        }

        const color = isPath ? '#fbbf24' : '#475569';
        const width = isPath ? 5 : 2;
        this.drawEdge(n1.x, n1.y, n2.x, n2.y, { color, width });
      });

      // Render nodes
      this.nodes.forEach(n => {
        const isSelected = this.state.selectedNodes.some(sn => sn.id === n.id);
        const onPath = this.state.uniquePath.includes(n.id);
        
        let opt = {
          radius: 20,
          bgColor: '#1e293b',
          strokeColor: '#475569'
        };

        if (isSelected) {
          opt.strokeColor = '#fbbf24';
          opt.bgColor = '#78350f';
          opt.glow = true;
          opt.glowColor = 'rgba(251, 191, 36, 0.2)';
        } else if (onPath) {
          opt.strokeColor = '#fbbf24';
          opt.glow = true;
          opt.glowColor = 'rgba(251, 191, 36, 0.15)';
        }

        this.drawNode(n.x, n.y, n.label, opt);
      });

      this.drawAlertBanner();
      this.animationId = requestAnimationFrame(loop);
    };

    loop();
  }

  initBstDragGame() {
    const w = this.canvas.width;
    const h = this.canvas.height;

    const rootY = h * 0.2;
    const lvl1Y = h * 0.45;
    const lvl2Y = h * 0.7;

    this.state.targets = [
      { id: 'root', x: w/2, y: rootY, expectedVal: 50, currentVal: 50, text: "50" },
      { id: 'left', x: w/3, y: lvl1Y, expectedVal: 30, currentVal: null, text: "?" },
      { id: 'right', x: 2*w/3, y: lvl1Y, expectedVal: 70, currentVal: null, text: "?" },
      { id: 'left-right', x: 7*w/15, y: lvl2Y, expectedVal: 45, currentVal: null, text: "?" }
    ];

    this.state.gameEdges = [
      { from: 'root', to: 'left' },
      { from: 'root', to: 'right' },
      { from: 'left', to: 'left-right' }
    ];

    this.state.sourceBubbles = [
      { id: 1, val: 30, initialX: w*0.2, initialY: h*0.85, x: w*0.2, y: h*0.85 },
      { id: 2, val: 70, initialX: w*0.5, initialY: h*0.85, x: w*0.5, y: h*0.85 },
      { id: 3, val: 45, initialX: w*0.8, initialY: h*0.85, x: w*0.8, y: h*0.85 }
    ];

    this.state.draggedBubble = null;
    this.state.dragOffsetX = 0;
    this.state.dragOffsetY = 0;

    const statusEl = document.createElement('div');
    statusEl.id = 'bst-game-status';
    statusEl.className = 'bst-game-status dynamic-visualizer-ui';
    statusEl.innerText = "";
    this.canvas.parentNode.appendChild(statusEl);

    const showStatus = (text, isSuccess = false) => {
      statusEl.className = `bst-game-status dynamic-visualizer-ui show ${isSuccess ? 'success' : ''}`;
      statusEl.innerText = text;
      setTimeout(() => {
        statusEl.className = 'bst-game-status dynamic-visualizer-ui';
      }, 2000);
    };

    this.onMouseDown = (mx, my) => {
      const clicked = this.state.sourceBubbles.find(b => Math.hypot(b.x - mx, b.y - my) < 22);
      if (clicked) {
        this.state.draggedBubble = clicked;
        this.state.dragOffsetX = clicked.x - mx;
        this.state.dragOffsetY = clicked.y - my;
      }
    };

    this.onMouseMove = (mx, my) => {
      if (this.state.draggedBubble) {
        this.state.draggedBubble.x = mx + this.state.dragOffsetX;
        this.state.draggedBubble.y = my + this.state.dragOffsetY;
      }
    };

    this.onMouseUp = () => {
      const bubble = this.state.draggedBubble;
      if (!bubble) return;
      this.state.draggedBubble = null;

      let droppedTarget = null;
      let minDist = Infinity;
      this.state.targets.forEach(t => {
        const d = Math.hypot(t.x - bubble.x, t.y - bubble.y);
        if (d < 35 && d < minDist) {
          minDist = d;
          droppedTarget = t;
        }
      });

      if (droppedTarget) {
        if (droppedTarget.id === 'root') {
          showStatus("Root node is pre-filled!");
          this.bounceBack(bubble);
          return;
        }

        if (droppedTarget.expectedVal === bubble.val) {
          droppedTarget.currentVal = bubble.val;
          droppedTarget.text = bubble.val;
          this.state.sourceBubbles = this.state.sourceBubbles.filter(b => b.id !== bubble.id);
          this.playAudioCue('success');
          showStatus("Snaps correctly! Good job.", true);
          this.checkGameWin();
        } else {
          this.playAudioCue('error');
          showStatus("Boing! Wrong BST Rule: Left < Parent < Right");
          this.bounceBack(bubble);
        }
      } else {
        this.bounceBack(bubble);
      }
    };

    this.bounceBack = (bubble) => {
      let frame = 0;
      const startX = bubble.x;
      const startY = bubble.y;
      const anim = () => {
        frame++;
        const ratio = frame / 15;
        bubble.x = startX + (bubble.initialX - startX) * ratio;
        bubble.y = startY + (bubble.initialY - startY) * ratio;
        if (frame < 15) {
          requestAnimationFrame(anim);
        }
      };
      anim();
    };

    this.checkGameWin = () => {
      const won = this.state.targets.every(t => t.currentVal !== null);
      if (won) {
        setTimeout(() => {
          showStatus("Game Solved! All nodes placed in BST order.", true);
        }, 800);
      }
    };

    const loop = () => {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      this.state.gameEdges.forEach(e => {
        const from = this.state.targets.find(t => t.id === e.from);
        const to = this.state.targets.find(t => t.id === e.to);
        this.drawEdge(from.x, from.y, to.x, to.y, { color: '#334155', width: 2 });
      });

      this.state.targets.forEach(t => {
        const isEmpty = t.currentVal === null;
        let opt = {
          radius: 22,
          bgColor: isEmpty ? 'rgba(30, 41, 59, 0.4)' : '#064e3b',
          strokeColor: isEmpty ? '#475569' : '#10b981',
          glow: !isEmpty,
          glowColor: 'rgba(16, 185, 129, 0.15)',
          textColor: isEmpty ? '#9ca3af' : '#ffffff'
        };
        
        if (isEmpty) {
          opt.dashed = true;
        }

        this.drawNode(t.x, t.y, t.text, opt);
      });

      this.ctx.beginPath();
      this.ctx.moveTo(0, h * 0.78);
      this.ctx.lineTo(w, h * 0.78);
      this.ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      this.ctx.stroke();

      this.state.sourceBubbles.forEach(b => {
        const isDragging = this.state.draggedBubble === b;
        this.drawNode(b.x, b.y, b.val.toString(), {
          radius: 20,
          bgColor: '#312e81',
          strokeColor: '#6366f1',
          glow: isDragging,
          glowColor: 'rgba(99, 102, 241, 0.3)'
        });
      });

      this.animationId = requestAnimationFrame(loop);
    };

    loop();
  }

  initDfsTraversal() {
    const w = this.canvas.width;
    const h = this.canvas.height;

    const y0 = h * 0.2;
    const y1 = h * 0.48;
    const y2 = h * 0.75;

    this.nodes = [
      { id: 'A', x: w/2, y: y0, label: "A", left: 'B', right: 'C' },
      { id: 'B', x: w/3, y: y1, label: "B", left: 'D', right: 'E' },
      { id: 'C', x: 2*w/3, y: y1, label: "C", left: null, right: null },
      { id: 'D', x: w/5, y: y2, label: "D", left: null, right: null },
      { id: 'E', x: 7*w/15, y: y2, label: "E", left: null, right: null }
    ];

    this.edges = [
      { u: 'A', v: 'B' }, { u: 'A', v: 'C' },
      { u: 'B', v: 'D' }, { u: 'B', v: 'E' }
    ];

    const overlay = document.createElement('div');
    overlay.className = 'canvas-overlay bottom-center dynamic-visualizer-ui glass-panel';
    overlay.style.width = '300px';
    overlay.innerHTML = `
      <div class="overlay-title">DFS Orders simulation</div>
      <div style="display:flex; justify-content:center; gap:0.4rem; margin-top:0.4rem;">
        <button class="btn-visualizer active btn btn-xs btn-indigo" id="btn-pre">Pre-order</button>
        <button class="btn-visualizer btn btn-xs btn-indigo" id="btn-in">In-order</button>
        <button class="btn-visualizer btn btn-xs btn-indigo" id="btn-post">Post-order</button>
      </div>
      <div style="font-size:0.85rem; margin-top:0.6rem; border-top:1px solid var(--border-color); padding-top:0.4rem; min-height:40px;">
        Traversal Output: <strong id="dfs-output" class="metric-highlight" style="font-size:1.1rem; letter-spacing:3px;">-</strong>
      </div>
    `;
    this.canvas.parentNode.appendChild(overlay);

    const btnPre = document.getElementById('btn-pre');
    const btnIn = document.getElementById('btn-in');
    const btnPost = document.getElementById('btn-post');
    const outputText = document.getElementById('dfs-output');

    this.state.currentOrder = "pre";
    this.state.visIndex = -1;
    this.state.visPath = [];
    this.state.visPathTimer = 0;

    const preOrder = ['A', 'B', 'D', 'E', 'C'];
    const inOrder = ['D', 'B', 'E', 'A', 'C'];
    const postOrder = ['D', 'E', 'B', 'C', 'A'];

    const setOrder = (order) => {
      this.state.currentOrder = order;
      this.state.visIndex = 0;
      this.state.visPathTimer = 0;
      this.state.visPath = order === 'pre' ? preOrder : (order === 'in' ? inOrder : postOrder);
      this.playAudioCue('success');

      [btnPre, btnIn, btnPost].forEach(b => b?.classList.remove('active'));
      if (order === 'pre') btnPre?.classList.add('active');
      if (order === 'in') btnIn?.classList.add('active');
      if (order === 'post') btnPost?.classList.add('active');
    };

    if (btnPre) btnPre.onclick = () => setOrder('pre');
    if (btnIn) btnIn.onclick = () => setOrder('in');
    if (btnPost) btnPost.onclick = () => setOrder('post');

    setOrder('pre');

    const loop = () => {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      this.state.visPathTimer++;
      if (this.state.visPathTimer > 80) {
        this.state.visPathTimer = 0;
        this.state.visIndex++;
        if (this.state.visIndex >= this.state.visPath.length) {
          this.state.visIndex = 0;
        }
      }

      const currentVisited = this.state.visPath.slice(0, this.state.visIndex + 1);
      if (outputText) outputText.innerText = currentVisited.join('  ');

      this.edges.forEach(e => {
        const n1 = this.nodes.find(n => n.id === e.u);
        const n2 = this.nodes.find(n => n.id === e.v);
        
        let isTraversed = false;
        const fromIdx = currentVisited.indexOf(e.u);
        const toIdx = currentVisited.indexOf(e.v);
        if (fromIdx !== -1 && toIdx !== -1) {
          isTraversed = true;
        }

        this.drawEdge(n1.x, n1.y, n2.x, n2.y, {
          color: isTraversed ? '#8b5cf6' : '#334155',
          width: isTraversed ? 3.5 : 2
        });
      });

      this.nodes.forEach(n => {
        const visitedIndex = currentVisited.indexOf(n.id);
        const isVisited = visitedIndex !== -1;
        const isCurrent = isVisited && visitedIndex === this.state.visIndex;

        let opt = {
          radius: 20,
          bgColor: '#1e293b',
          strokeColor: '#475569'
        };

        if (isCurrent) {
          opt.strokeColor = '#a855f7';
          opt.bgColor = '#4c1d95';
          opt.glow = true;
          opt.glowColor = 'rgba(168, 85, 247, 0.4)';
          opt.borderGlow = true;
          opt.borderGlowColor = 'rgba(168, 85, 247, 0.7)';
        } else if (isVisited) {
          opt.strokeColor = '#8b5cf6';
          opt.bgColor = '#2e1065';
          opt.glow = true;
          opt.glowColor = 'rgba(139, 92, 246, 0.15)';
        }

        this.drawNode(n.x, n.y, n.label, opt);
      });

      this.animationId = requestAnimationFrame(loop);
    };

    loop();
  }

  initBfsTraversal() {
    const w = this.canvas.width;
    const h = this.canvas.height;

    const y0 = h * 0.18;
    const y1 = h * 0.45;
    const y2 = h * 0.7;

    this.nodes = [
      { id: '1', x: w/2, y: y0, label: "1", lvl: 0 },
      { id: '2', x: w/3, y: y1, label: "2", lvl: 1 },
      { id: '3', x: 2*w/3, y: y1, label: "3", lvl: 1 },
      { id: '4', x: w/5, y: y2, label: "4", lvl: 2 },
      { id: '5', x: 7*w/15, y: y2, label: "5", lvl: 2 }
    ];

    this.edges = [
      { u: '1', v: '2' }, { u: '1', v: '3' },
      { u: '2', v: '4' }, { u: '2', v: '5' }
    ];

    const overlay = document.createElement('div');
    overlay.className = 'canvas-overlay bottom-center dynamic-visualizer-ui glass-panel';
    overlay.style.width = '320px';
    overlay.innerHTML = `
      <div class="overlay-title">BFS Queue Sweep</div>
      <div style="margin: 0.4rem 0; display:flex; justify-content:center;">
        <button class="btn-visualizer btn btn-sm btn-info" id="btn-bfs-sweep" style="color:white;">
          <span>📡 Start Sweep</span>
        </button>
      </div>
      <div style="font-size:0.8rem; margin-top:0.4rem; border-top:1px solid var(--border-color); padding-top:0.4rem;">
        Queue State (FIFO):
        <div id="queue-box" style="display:flex; gap:0.4rem; height:32px; background:rgba(0,0,0,0.3); border-radius:4px; padding:0.2rem; margin-top:0.3rem; align-items:center; overflow-x:auto;">
          <span style="color:var(--text-muted); font-size:0.75rem;">Empty queue</span>
        </div>
      </div>
    `;
    this.canvas.parentNode.appendChild(overlay);

    const sweepBtn = document.getElementById('btn-bfs-sweep');
    const queueBox = document.getElementById('queue-box');

    this.state.isSweeping = false;
    this.state.sweepY = 0;
    this.state.visited = [];

    const startSweepAnimation = () => {
      if (this.state.isSweeping) return;
      this.state.isSweeping = true;
      this.state.sweepY = 0;
      this.state.visited = [];
      this.playAudioCue('success');
    };

    if (sweepBtn) sweepBtn.onclick = startSweepAnimation;

    const loop = () => {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      if (this.state.isSweeping) {
        this.state.sweepY += 2.5;
        if (this.state.sweepY > h) {
          this.state.isSweeping = false;
        }

        this.nodes.forEach(n => {
          if (!this.state.visited.includes(n.id) && this.state.sweepY >= n.y) {
            this.state.visited.push(n.id);
            this.playAudioCue('success');
            this.updateBfsQueueUi();
          }
        });
      }

      if (this.state.isSweeping) {
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.state.sweepY);
        this.ctx.lineTo(w, this.state.sweepY);
        this.ctx.strokeStyle = 'rgba(6, 182, 212, 0.6)';
        this.ctx.lineWidth = 4;
        this.ctx.stroke();

        const grad = this.ctx.createLinearGradient(0, this.state.sweepY-20, 0, this.state.sweepY);
        grad.addColorStop(0, 'rgba(6, 182, 212, 0)');
        grad.addColorStop(1, 'rgba(6, 182, 212, 0.15)');
        this.ctx.fillStyle = grad;
        this.ctx.fillRect(0, this.state.sweepY-20, w, 20);
      }

      this.edges.forEach(e => {
        const n1 = this.nodes.find(n => n.id === e.u);
        const n2 = this.nodes.find(n => n.id === e.v);
        this.drawEdge(n1.x, n1.y, n2.x, n2.y, { color: '#334155', width: 2 });
      });

      this.nodes.forEach(n => {
        const active = this.state.visited.includes(n.id);
        let opt = {
          radius: 20,
          bgColor: '#1e293b',
          strokeColor: '#475569'
        };

        if (active) {
          opt.strokeColor = '#06b6d4';
          opt.bgColor = '#083344';
          opt.glow = true;
          opt.glowColor = 'rgba(6, 182, 212, 0.2)';
        }

        this.drawNode(n.x, n.y, n.label, opt);
      });

      this.animationId = requestAnimationFrame(loop);
    };

    this.updateBfsQueueUi = () => {
      if (!queueBox) return;
      if (this.state.visited.length === 0) {
        queueBox.innerHTML = `<span style="color:var(--text-muted); font-size:0.75rem;">Empty queue</span>`;
        return;
      }
      
      queueBox.innerHTML = this.state.visited.map(id => {
        return `
          <div style="background:var(--color-info); color:white; font-family:var(--font-header); font-weight:700; width:24px; height:24px; border-radius:4px; display:flex; align-items:center; justify-content:center; animation:pop-queue 0.3s ease;">
            ${id}
          </div>
        `;
      }).join('');
    };

    loop();
  }

  initExpressionTree() {
    const w = this.canvas.width;
    const h = this.canvas.height;

    const y0 = h * 0.18;
    const y1 = h * 0.45;
    const y2 = h * 0.72;

    this.state.initialNodes = [
      { id: 0, x: w/2, y: y0, label: "*", isOp: true, left: 1, right: 2 },
      { id: 1, x: w/3, y: y1, label: "+", isOp: true, left: 3, right: 4 },
      { id: 2, x: 2*w/3, y: y1, label: "2", isOp: false, left: null, right: null },
      { id: 3, x: w/5, y: y2, label: "3", isOp: false, left: null, right: null },
      { id: 4, x: 7*w/15, y: y2, label: "4", isOp: false, left: null, right: null }
    ];

    this.nodes = JSON.parse(JSON.stringify(this.state.initialNodes));
    this.state.evalStep = 0;
    this.state.stepTimer = 0;

    const overlay = document.createElement('div');
    overlay.className = 'canvas-overlay bottom-center dynamic-visualizer-ui glass-panel';
    overlay.style.width = '300px';
    overlay.innerHTML = `
      <div class="overlay-title">Expression Stack Evaluator</div>
      <div style="margin:0.4rem 0; display:flex; justify-content:center;">
        <button class="btn-visualizer btn btn-sm btn-purple" id="btn-eval" style="background:#8b5cf6; color:white;">
          🔮 Evaluate (Post-order)
        </button>
      </div>
      <div style="font-size:0.8rem; margin-top:0.4rem; border-top:1px solid var(--border-color); padding-top:0.4rem; min-height:45px;">
        Postfix Output: <strong id="lbl-postfix" class="metric-highlight">-</strong>
      </div>
    `;
    this.canvas.parentNode.appendChild(overlay);

    const evalBtn = document.getElementById('btn-eval');
    const pfLabel = document.getElementById('lbl-postfix');

    const runEvaluation = () => {
      this.state.evalStep = 1;
      this.state.stepTimer = 0;
      this.nodes = JSON.parse(JSON.stringify(this.state.initialNodes));
      this.playAudioCue('success');
    };

    if (evalBtn) evalBtn.onclick = runEvaluation;

    const loop = () => {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      if (this.state.evalStep > 0) {
        this.state.stepTimer++;
        
        if (this.state.evalStep === 1) {
          if (pfLabel) pfLabel.innerText = "3  4  +";
          if (this.state.stepTimer > 100) {
            this.state.evalStep = 2;
            this.state.stepTimer = 0;
            this.playAudioCue('success');
          }
        }
        
        if (this.state.evalStep === 2) {
          if (pfLabel) pfLabel.innerText = "7  2  *";
          
          const plusNode = this.nodes.find(n => n.id === 1);
          const n3 = this.nodes.find(n => n.id === 3);
          const n4 = this.nodes.find(n => n.id === 4);

          if (n3 && n4 && plusNode) {
            const lerpRatio = Math.min(1, this.state.stepTimer / 30);
            n3.x = n3.x + (plusNode.x - n3.x) * lerpRatio;
            n3.y = n3.y + (plusNode.y - n3.y) * lerpRatio;
            n4.x = n4.x + (plusNode.x - n4.x) * lerpRatio;
            n4.y = n4.y + (plusNode.y - n4.y) * lerpRatio;

            if (lerpRatio >= 1) {
              plusNode.label = "7";
              plusNode.isOp = false;
              this.nodes = this.nodes.filter(n => n.id !== 3 && n.id !== 4);
              this.state.evalStep = 3;
              this.state.stepTimer = 0;
            }
          }
        }

        if (this.state.evalStep === 3) {
          if (this.state.stepTimer > 80) {
            this.state.evalStep = 4;
            this.state.stepTimer = 0;
          }
        }

        if (this.state.evalStep === 4) {
          if (pfLabel) pfLabel.innerText = "14";
          
          const rootNode = this.nodes.find(n => n.id === 0);
          const n1 = this.nodes.find(n => n.id === 1);
          const n2 = this.nodes.find(n => n.id === 2);

          if (n1 && n2 && rootNode) {
            const lerpRatio = Math.min(1, this.state.stepTimer / 30);
            n1.x = n1.x + (rootNode.x - n1.x) * lerpRatio;
            n1.y = n1.y + (rootNode.y - n1.y) * lerpRatio;
            n2.x = n2.x + (rootNode.x - n2.x) * lerpRatio;
            n2.y = n2.y + (rootNode.y - n2.y) * lerpRatio;

            if (lerpRatio >= 1) {
              rootNode.label = "14";
              rootNode.isOp = false;
              this.nodes = this.nodes.filter(n => n.id !== 1 && n.id !== 2);
              this.state.evalStep = 5;
              this.state.stepTimer = 0;
              this.playAudioCue('success');
            }
          }
        }
      }

      this.nodes.forEach(n => {
        if (n.left !== null) {
          const leftNode = this.nodes.find(ln => ln.id === n.left);
          if (leftNode) this.drawEdge(n.x, n.y, leftNode.x, leftNode.y, { color: '#475569', width: 2 });
        }
        if (n.right !== null) {
          const rightNode = this.nodes.find(rn => rn.id === n.right);
          if (rightNode) this.drawEdge(n.x, n.y, rightNode.x, rightNode.y, { color: '#475569', width: 2 });
        }
      });

      this.nodes.forEach(n => {
        let opt = {
          radius: 20,
          bgColor: n.isOp ? '#6b21a8' : '#1e293b',
          strokeColor: n.isOp ? '#a855f7' : '#475569'
        };

        if (this.state.evalStep === 1 && (n.id === 1 || n.id === 3 || n.id === 4)) {
          opt.strokeColor = '#a855f7';
          opt.glow = true;
          opt.glowColor = 'rgba(168, 85, 247, 0.2)';
        }

        if (this.state.evalStep === 3 && n.id === 1) {
          opt.strokeColor = '#10b981';
          opt.bgColor = '#064e3b';
        }

        if (this.state.evalStep === 4 && (n.id === 0 || n.id === 1 || n.id === 2)) {
          opt.strokeColor = '#f59e0b';
          opt.glow = true;
          opt.glowColor = 'rgba(245, 158, 11, 0.2)';
        }

        if (this.state.evalStep === 5 && n.id === 0) {
          opt.strokeColor = '#10b981';
          opt.bgColor = '#064e3b';
          opt.glow = true;
          opt.glowColor = 'rgba(16, 185, 129, 0.3)';
          opt.borderGlow = true;
          opt.borderGlowColor = 'rgba(16, 185, 129, 0.6)';
        }

        this.drawNode(n.x, n.y, n.label, opt);
      });

      this.animationId = requestAnimationFrame(loop);
    };

    loop();
  }
}

export default function Visualizer({ visualType, soundEnabled }) {
  const canvasRef = useRef(null);
  const visualizerInstance = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    
    // Instantiate new instance
    const vis = new TreeVisualizerClass(canvasRef.current);
    vis.soundEnabled = soundEnabled;
    visualizerInstance.current = vis;
    vis.start(visualType);

    // Cleanup on unmount/re-trigger
    return () => {
      if (visualizerInstance.current) {
        visualizerInstance.current.cleanup();
        visualizerInstance.current = null;
      }
    };
  }, [visualType]);

  // Dynamically toggle audio on mute changes without resetting layout
  useEffect(() => {
    if (visualizerInstance.current) {
      visualizerInstance.current.soundEnabled = soundEnabled;
    }
  }, [soundEnabled]);

  const isTerminology = visualType && visualType.includes("terminology-tree");

  return (
    <div className="canvas-wrapper w-100 h-100" style={{ position: 'relative' }}>
      <canvas ref={canvasRef} id="visualizer-canvas" />

      {isTerminology && (
        <div className="terminology-overlay glass-panel p-3 shadow">
          <div className="terminology-note">
            💡 Hover over a term to highlight it in the tree diagram:
          </div>
          <div className="d-flex flex-wrap gap-2" id="term-list-react">
            <button className="term-item btn btn-outline-secondary btn-sm px-2.5 py-1.5 fs-7 fw-semibold" data-term="root" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>Root</button>
            <button className="term-item btn btn-outline-secondary btn-sm px-2.5 py-1.5 fs-7 fw-semibold" data-term="node" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>Node / Vertex</button>
            <button className="term-item btn btn-outline-secondary btn-sm px-2.5 py-1.5 fs-7 fw-semibold" data-term="edge" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>Edge</button>
            <button className="term-item btn btn-outline-secondary btn-sm px-2.5 py-1.5 fs-7 fw-semibold" data-term="leaf" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>Leaf</button>
            <button className="term-item btn btn-outline-secondary btn-sm px-2.5 py-1.5 fs-7 fw-semibold" data-term="internal" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>Internal Node</button>
            <button className="term-item btn btn-outline-secondary btn-sm px-2.5 py-1.5 fs-7 fw-semibold" data-term="parent-child" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>Parent &amp; Child</button>
            <button className="term-item btn btn-outline-secondary btn-sm px-2.5 py-1.5 fs-7 fw-semibold" data-term="sibling" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>Sibling</button>
            <button className="term-item btn btn-outline-secondary btn-sm px-2.5 py-1.5 fs-7 fw-semibold" data-term="ancestor" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>Ancestor</button>
            <button className="term-item btn btn-outline-secondary btn-sm px-2.5 py-1.5 fs-7 fw-semibold" data-term="descendant" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>Descendant</button>
          </div>
        </div>
      )}
    </div>
  );
}
