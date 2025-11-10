'use client'
import React, { useEffect, useRef, useState } from 'react';
import { legend as BASE_LEGEND, A4 } from '../lib/symbols';

type SymbolKind = typeof BASE_LEGEND[number]['kind'];
type Item = { id?: string; kind: SymbolKind; x:number; y:number; rot:number; label?:string };

function useId() {
  const [c, setC] = useState(0);
  return () => { const v = c+1; setC(v); return `tmp_${v}`; };
}

export default function Page(){
  const genId = useId();
  const [items,setItems] = useState<Item[]>([]);
  const [drag,setDrag] = useState<string|null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [projects,setProjects] = useState<any[]>([]);
  const [pid,setPid] = useState<string>('');
  const [title,setTitle] = useState('Plan');

  useEffect(()=>{ fetch('/api/projects').then(r=>r.json()).then(setProjects); },[]);

  async function createProject(){
    const name = prompt('Nom du plan ?') || 'Nouveau plan';
    const r = await fetch('/api/projects', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ name }) });
    const p = await r.json();
    setProjects(p0=>[p, ...p0]);
    setPid(p.id);
    setItems([]);
    setTitle(p.name);
  }

  async function loadProject(id:string){
    const r = await fetch(`/api/projects/${id}`);
    if(!r.ok) return;
    const p = await r.json();
    setPid(p.id);
    setItems(p.items);
    setTitle(p.name);
  }

  async function saveProject(){
    if(!pid){ alert('Crée ou charge un plan d\'abord'); return; }
    const payload = items.map(({id, ...rest})=> rest);
    const r = await fetch(`/api/projects/${pid}`, { method:'PUT', headers:{'content-type':'application/json'}, body: JSON.stringify({ items: payload }) });
    if(r.ok){ alert('Sauvegardé'); }
  }

  function add(kind:SymbolKind){
    setItems(s=>[...s,{ id: genId(), kind, x: A4.W/2, y: A4.H/2, rot:0 }]);
  }
  function remove(targetId:string){ setItems(s=>s.filter(it=>it.id!==targetId)); }
  function rotate(targetId:string, d=90){ setItems(s=>s.map(it=>it.id===targetId?{...it, rot:(it.rot+d)%360}:it)); }

  function onPointerDown(e:React.PointerEvent, id:string){
    (e.target as Element).releasePointerCapture?.(e.pointerId);
    setDrag(id);
  }
  function onPointerMove(e:React.PointerEvent){
    if(!drag || !svgRef.current) return;
    const pt = svgRef.current.createSVGPoint(); pt.x=e.clientX; pt.y=e.clientY;
    const m = svgRef.current.getScreenCTM(); if(!m) return;
    const p = pt.matrixTransform(m.inverse());
    setItems(s=>s.map(it=>it.id===drag?{...it,x:p.x,y:p.y}:it));
  }
  function onPointerUp(){ setDrag(null); }

  async function exportPDF(){
    const r = await fetch('/api/export/pdf', {
      method:'POST',
      headers:{'content-type':'application/json'},
      body: JSON.stringify({ items: items.map(({id,...rest})=>rest), title })
    });
    const blob = await r.blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${title || 'Plan'}.pdf`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const legend = BASE_LEGEND;

  return (
    <div className="wrapper">
      <aside className="sidebar">
        <h3 style={{marginTop:0}}>Plans</h3>
        <div style={{display:'flex', gap:8, marginBottom:8}}>
          <button className="btn" onClick={createProject}>Nouveau</button>
          <button className="btn" onClick={saveProject} disabled={!pid}>Enregistrer</button>
        </div>
        <select value={pid} onChange={e=>loadProject(e.target.value)} style={{width:'100%', marginBottom:8}}>
          <option value="">— Charger un plan —</option>
          {projects.map(p=>(<option key={p.id} value={p.id}>{p.name}</option>))}
        </select>
        <label className="note">Titre</label>
        <input value={title} onChange={e=>setTitle(e.target.value)} style={{width:'100%', marginBottom:12}} />

        <h4>Légende</h4>
        <p className="note">Clique pour ajouter. Sur le plan: glisser pour déplacer, R pour tourner, Suppr pour supprimer.</p>
        {legend.map(l=>(
          <div className="legend-item" key={l.kind as string}>
            <span>{l.code} — {l.label}</span>
            <button className="btn" onClick={()=>add(l.kind as SymbolKind)}>Ajouter</button>
          </div>
        ))}
        <hr/>
        <button className="btn" onClick={exportPDF}>Exporter PDF</button>
        <p className="note">Le PDF A4 est généré côté serveur.</p>
      </aside>

      <main className="main">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${A4.W} ${A4.H}`}
          width="100%"
          className="grid"
          style={{backgroundColor:'#0b1220'}}
          onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerLeave={onPointerUp}
        >
          <rect x="3" y="3" width={A4.W-6} height={A4.H-6} fill="none" stroke="var(--line)" strokeWidth={0.5} />
          <g stroke="#e5e7eb" strokeWidth={1.2} fill="none" strokeLinecap="round" strokeLinejoin="round">
            {items?.map((it)=> (
              <g key={it.id} transform={`translate(${it.x} ${it.y}) rotate(${it.rot})`} 
                 onPointerDown={(e)=>onPointerDown(e,it.id!)}
                 tabIndex={0}
                 onKeyDown={(e)=>{
                    if(e.key==='Delete'){ remove(it.id!); }
                    if(e.key.toLowerCase()==='r'){ rotate(it.id!, 90); }
                 }}>
                <use href={`#${it.kind}`} />
                <text x="10" y="-8" fontSize="5" fill="#cbd5e1">{(legend.find(l=>l.kind===it.kind) as any)?.code}</text>
              </g>
            ))}
          </g>
          <defs>
            <g id="socket"><g transform="scale(0.18) translate(-176,-176)"><rect x="112" y="112" width="128" height="128" rx="12" /><circle cx="176" cy="176" r="32" /><circle cx="164" cy="170" r="6"/><circle cx="188" cy="170" r="6"/><circle cx="176" cy="188" r="5"/></g></g>
            <g id="lamp"><g transform="scale(0.18) translate(-176,-176)"><circle cx="176" cy="160" r="28"/><path d="M160 188h32"/><path d="M164 196h24"/><path d="M168 204h16"/></g></g>
            <g id="switch"><g transform="scale(0.18)"><path d="M-34 0h36"/><path d="M-4 -8l24 16"/><path d="M20 0h36"/><circle cx="-6" cy="0" r="3"/><circle cx="20" cy="0" r="3"/></g></g>
            <g id="rj45"><g transform="scale(0.18)"><rect x="-16" y="-16" width="32" height="32" rx="4"/><rect x="-10" y="-6" width="20" height="12" rx="2"/><path d="M-8 -4h4M-2 -4h4M4 -4h4"/><path d="M-6 6v-4M-2 6v-4M2 6 v-4M6 6v-4"/></g></g>
            <g id="rcd"><g transform="scale(0.18) translate(-176,-176)"><rect x="140" y="120" width="72" height="112" rx="8"/><rect x="148" y="132" width="24" height="16"/><rect x="180" y="132" width="24" height="16"/><path d="M152 180h48"/></g></g>
            <g id="breaker"><g transform="scale(0.18) translate(-176,-176)"><rect x="152" y="120" width="48" height="112" rx="8"/><rect x="156" y="136" width="40" height="20"/></g></g>
            <g id="earth"><g transform="scale(0.18)"><path d="M0 -28v28"/><path d="M-20 8h40"/><path d="M-14 14h28"/><path d="M-8 20h16"/></g></g>
            <g id="smoke"><g transform="scale(0.18)"><circle cx="0" cy="-4" r="16"/><path d="M-12 -4h24"/><circle cx="0" cy="-4" r="3"/></g></g>
            <g id="motion"><g transform="scale(0.18)"><rect x="-16" y="-12" width="32" height="16" rx="3"/><path d="M-28 16c10-10 44-10 56 0"/><circle cx="0" cy="-4" r="3"/></g></g>
            <g id="board"><g transform="scale(0.18) translate(-176,-176)"><rect x="140" y="120" width="72" height="112" rx="6"/><rect x="152" y="140" width="48" height="20" rx="2"/><rect x="152" y="172" width="48" height="20" rx="2"/></g></g>
          </defs>
        </svg>
        <p className="note">Astuce: R pour tourner par 90°, Suppr pour supprimer.</p>
      </main>
    </div>
  );
}
