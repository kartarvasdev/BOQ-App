import React, { useState, useMemo } from "react";

/* ---------------------------------------------------------------
   REFERENCE RATE LIBRARY
   Rates are indicative estimation benchmarks (₹), styled on Delhi
   Schedule of Rates (DSR) item nomenclature, with a market low/high
   band. They are editable in the UI — verify against the latest
   published DSR / local vendor quotes before using for tender or
   payment purposes.
----------------------------------------------------------------*/
const CATEGORIES = [
  {
    id: "demo",
    label: "Demolition & Site Preparation",
    items: [
      { id: "d1", name: "Dismantling existing floor tiling", desc: "Dismantling of existing floor tiling/skirting of any type including stacking of serviceable material and disposal of debris within 50m lead.", unit: "Sqft", qtyType: "floor", dsr: 9, low: 10, high: 18 },
      { id: "d2", name: "Debris clearance & disposal", desc: "Removal of malba/debris from site to municipal-approved dumping ground including loading, transport & unloading.", unit: "Sqft", qtyType: "floor", dsr: 6, low: 7, high: 13 },
    ],
  },
  {
    id: "civil",
    label: "Civil & Masonry",
    items: [
      { id: "c1", name: "Brick masonry partition (4.5\")", desc: "Half-brick (4.5\" / 115mm) masonry partition wall in cement mortar 1:6 using Class-I bricks.", unit: "Sqft (Wall)", qtyType: "wall", dsr: 95, low: 110, high: 165 },
      { id: "c2", name: "Internal wall plastering (12mm)", desc: "12mm thick internal cement plaster in mortar 1:4 on brick/block surface, finished even and smooth.", unit: "Sqft (Wall)", qtyType: "wall", dsr: 42, low: 50, high: 78 },
    ],
  },
  {
    id: "floor",
    label: "Flooring",
    items: [
      { id: "f1", name: "Vitrified tile flooring (600×600mm)", desc: "Supply & laying of double-charged vitrified tiles 600x600mm, anti-skid grade, laid over cement mortar bed incl. grouting.", unit: "Sqft", qtyType: "floor", dsr: 85, low: 95, high: 165 },
      { id: "f2", name: "Marble flooring", desc: "Supply & laying of Indian/Italian marble slabs, polished & finished, laid over cement mortar base incl. edge polishing.", unit: "Sqft", qtyType: "floor", dsr: 180, low: 220, high: 480 },
      { id: "f3", name: "Engineered wood / laminate flooring", desc: "Supply & fixing of engineered wooden/laminate flooring over underlay with skirting, click-lock system.", unit: "Sqft", qtyType: "floor", dsr: 95, low: 115, high: 230 },
    ],
  },
  {
    id: "ceiling",
    label: "False Ceiling",
    items: [
      { id: "fc1", name: "Gypsum board false ceiling (plain)", desc: "Plain gypsum board false ceiling on GI channel framework incl. jointing, taping & finishing ready for paint.", unit: "Sqft", qtyType: "floor", dsr: 65, low: 75, high: 145 },
      { id: "fc2", name: "POP false ceiling with cornice", desc: "POP false ceiling with decorative cove/cornice detailing on metal frame, finished smooth.", unit: "Sqft", qtyType: "floor", dsr: 55, low: 65, high: 120 },
    ],
  },
  {
    id: "paint",
    label: "Painting & Finishing",
    items: [
      { id: "p1", name: "Wall putty (2 coats)", desc: "Application of white cement based wall putty, 2 coats, over primed plastered surface.", unit: "Sqft (Wall)", qtyType: "wall", dsr: 12, low: 15, high: 26 },
      { id: "p2", name: "Interior acrylic emulsion paint", desc: "2 coats premium acrylic emulsion paint over primer on interior wall surfaces, smooth finish.", unit: "Sqft (Wall)", qtyType: "wall", dsr: 15, low: 18, high: 34 },
      { id: "p3", name: "Exterior weatherproof paint", desc: "2 coats exterior grade weatherproof emulsion over primer, including surface preparation.", unit: "Sqft (Wall)", qtyType: "wall", dsr: 22, low: 26, high: 48 },
    ],
  },
  {
    id: "elec",
    label: "Electrical",
    items: [
      { id: "e1", name: "Light / fan point wiring", desc: "Concealed PVC conduit wiring for light/fan point using FRLS copper cable incl. accessories.", unit: "Nos", qtyType: "point", factor: 100, dsr: 480, low: 550, high: 950 },
      { id: "e2", name: "Modular switch & socket point", desc: "Supply & installation of modular switch/socket plate with concealed wiring, ISI marked.", unit: "Nos", qtyType: "point", factor: 100, dsr: 260, low: 320, high: 520 },
      { id: "e3", name: "20A AC power point wiring", desc: "Dedicated 20A power point wiring with MCB for air-conditioner load, in concealed conduit.", unit: "Nos", qtyType: "point", factor: 250, dsr: 900, low: 1050, high: 1700 },
    ],
  },
  {
    id: "plumb",
    label: "Plumbing & Waterproofing",
    items: [
      { id: "pl1", name: "Plumbing point (CP fittings)", desc: "Concealed plumbing point per fixture incl. CPVC piping and CP fitting connection, tested for leakage.", unit: "Nos", qtyType: "point", factor: 200, dsr: 1250, low: 1500, high: 2600 },
      { id: "pl2", name: "Waterproofing treatment", desc: "Chemical/APP membrane waterproofing treatment for bathroom or terrace slab incl. slope & protective screed.", unit: "Sqft", qtyType: "floor", dsr: 55, low: 65, high: 115 },
    ],
  },
  {
    id: "doorwin",
    label: "Doors & Windows",
    items: [
      { id: "dw1", name: "Flush door shutter with frame", desc: "Supply & fixing of factory-made flush door shutter with hardwood/WPC frame, standard size, incl. hardware.", unit: "Nos", qtyType: "door", dsr: 6800, low: 8200, high: 15500 },
      { id: "dw2", name: "UPVC window with glazing", desc: "Supply & installation of UPVC window with 5mm clear glazing, factory fabricated, incl. hardware & sealant.", unit: "Sqft", qtyType: "windowarea", factor: 0.13, dsr: 360, low: 430, high: 680 },
    ],
  },
  {
    id: "carpentry",
    label: "Carpentry & Modular Furniture",
    items: [
      { id: "cp1", name: "Modular kitchen (base + wall units)", desc: "Modular kitchen base & wall units, exterior laminate/acrylic finish, incl. hardware and countertop allowance.", unit: "Sqft", qtyType: "kitchenarea", factor: 0.06, dsr: 950, low: 1200, high: 2400 },
      { id: "cp2", name: "Wardrobe (laminate finish)", desc: "Hinged/sliding wardrobe unit, laminate finish exterior, incl. internal shelving and hardware.", unit: "Sqft", qtyType: "wardrobearea", factor: 0.18, dsr: 850, low: 1050, high: 1950 },
    ],
  },
];

const PROJECT_PRESETS = {
  Residential: ["d2", "c2", "f1", "fc1", "p1", "p2", "e1", "e2", "pl1", "pl2", "dw1", "cp1", "cp2"],
  Commercial: ["f1", "fc1", "fc2", "p1", "p2", "e1", "e2", "e3", "dw2"],
  "New Civil Construction": ["d1", "d2", "c1", "c2", "f1", "p1", "p2", "e1", "e2", "pl1", "pl2", "dw1"],
  "Renovation & Repair": ["d1", "d2", "c2", "p1", "p2", "p3", "pl2"],
};

const ALL_ITEMS = CATEGORIES.flatMap((c) => c.items.map((i) => ({ ...i, catId: c.id, catLabel: c.label })));

function inr(n) {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

function computeQty(item, area, rooms) {
  switch (item.qtyType) {
    case "floor":
      return Math.round(area);
    case "wall":
      return Math.round(area * 2.8);
    case "point":
      return Math.max(1, Math.ceil(area / item.factor));
    case "door":
      return Math.max(1, Math.round(rooms));
    case "windowarea":
    case "kitchenarea":
    case "wardrobearea":
      return Math.max(1, Math.round(area * item.factor));
    default:
      return Math.round(area);
  }
}

export default function BOQApp() {
  const [projectType, setProjectType] = useState("Residential");
  const [area, setArea] = useState(1000);
  const [rooms, setRooms] = useState(7);
  const [selected, setSelected] = useState(() => new Set(PROJECT_PRESETS.Residential));
  const [rates, setRates] = useState(() => {
    const r = {};
    ALL_ITEMS.forEach((i) => (r[i.id] = { dsr: i.dsr, low: i.low, high: i.high }));
    return r;
  });
  const [showResults, setShowResults] = useState(false);

  function applyPreset(type) {
    setProjectType(type);
    setSelected(new Set(PROJECT_PRESETS[type]));
    setShowResults(false);
  }

  function toggleItem(id) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function updateRate(id, field, value) {
    setRates((prev) => ({
      ...prev,
      [id]: { ...prev[id], [field]: value === "" ? 0 : parseFloat(value) },
    }));
  }

  const boqRows = useMemo(() => {
    return ALL_ITEMS.filter((i) => selected.has(i.id)).map((item, idx) => {
      const r = rates[item.id];
      const qty = computeQty(item, area, rooms);
      const rateUsed = (r.low + r.high) / 2;
      const amount = qty * rateUsed;
      const perSqft = area > 0 ? amount / area : 0;
      return { ...item, sno: idx + 1, qty, rateUsed, amount, perSqft, dsr: r.dsr, low: r.low, high: r.high };
    });
  }, [selected, rates, area, rooms]);

  const grandTotal = boqRows.reduce((s, r) => s + r.amount, 0);
  const totalPerSqft = area > 0 ? grandTotal / area : 0;

  const scopeSummary = useMemo(() => {
    const map = {};
    boqRows.forEach((r) => {
      if (!map[r.catLabel]) map[r.catLabel] = { count: 0 };
      map[r.catLabel].count += 1;
    });
    return Object.entries(map);
  }, [boqRows]);

  return (
    <div className="min-h-screen bg-[#F5F3EC] text-slate-900" style={{ fontFamily: "'Archivo','Segoe UI',sans-serif" }}>
      {/* header */}
      <header className="border-b-2 border-slate-900 bg-[#12213D] text-[#F5F3EC]">
        <div className="max-w-5xl mx-auto px-5 py-6 flex items-end justify-between flex-wrap gap-2">
          <div>
            <p className="text-xs tracking-[0.25em] uppercase text-amber-400 font-semibold">Estimation Ledger</p>
            <h1 className="text-3xl font-bold tracking-tight">Bill of Quantities</h1>
          </div>
          <p className="text-xs text-slate-300 max-w-xs text-right">Enter area & scope of work — get a priced BOQ with Delhi Schedule Rate vs. market comparison.</p>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 py-8 space-y-8">
        {/* INPUTS */}
        <section className="bg-white border border-slate-300 rounded-sm shadow-sm">
          <div className="border-b border-slate-200 px-5 py-3 flex items-center gap-2">
            <span className="text-xs font-mono text-amber-700 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5">01</span>
            <h2 className="font-semibold text-sm uppercase tracking-wide">Project Inputs</h2>
          </div>
          <div className="p-5 grid sm:grid-cols-3 gap-5">
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Project Type</span>
              <select
                value={projectType}
                onChange={(e) => applyPreset(e.target.value)}
                className="mt-1 w-full border border-slate-300 rounded-sm px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                {Object.keys(PROJECT_PRESETS).map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Area (Sqft)</span>
              <input
                type="number"
                min="1"
                value={area}
                onChange={(e) => { setArea(parseFloat(e.target.value) || 0); setShowResults(false); }}
                className="mt-1 w-full border border-slate-300 rounded-sm px-3 py-2 font-mono focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">No. of Rooms (for doors)</span>
              <input
                type="number"
                min="1"
                value={rooms}
                onChange={(e) => { setRooms(parseFloat(e.target.value) || 1); setShowResults(false); }}
                className="mt-1 w-full border border-slate-300 rounded-sm px-3 py-2 font-mono focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </label>
          </div>
        </section>

        {/* SCOPE OF WORK SELECTION */}
        <section className="bg-white border border-slate-300 rounded-sm shadow-sm">
          <div className="border-b border-slate-200 px-5 py-3 flex items-center gap-2">
            <span className="text-xs font-mono text-amber-700 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5">02</span>
            <h2 className="font-semibold text-sm uppercase tracking-wide">Scope of Work</h2>
            <span className="text-xs text-slate-400 ml-auto">Rates editable — verify against current DSR / vendor quotes</span>
          </div>
          <div className="divide-y divide-slate-100">
            {CATEGORIES.map((cat) => (
              <div key={cat.id} className="px-5 py-4">
                <h3 className="text-sm font-bold text-[#12213D] mb-2">{cat.label}</h3>
                <div className="space-y-2">
                  {cat.items.map((item) => {
                    const r = rates[item.id];
                    const checked = selected.has(item.id);
                    return (
                      <div key={item.id} className={`rounded-sm border px-3 py-2 transition ${checked ? "border-amber-300 bg-amber-50/40" : "border-slate-150 bg-slate-50"}`}>
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => { toggleItem(item.id); setShowResults(false); }}
                            className="mt-1 accent-amber-600 w-4 h-4"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-baseline gap-x-2">
                              <span className="font-semibold text-sm">{item.name}</span>
                              <span className="text-xs text-slate-400 font-mono">/{item.unit}</span>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5 leading-snug">{item.desc}</p>
                          </div>
                          <div className="flex gap-2 shrink-0">
                            <RateField label="DSR" value={r.dsr} onChange={(v) => updateRate(item.id, "dsr", v)} />
                            <RateField label="Mkt Low" value={r.low} onChange={(v) => updateRate(item.id, "low", v)} />
                            <RateField label="Mkt High" value={r.high} onChange={(v) => updateRate(item.id, "high", v)} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="flex justify-center">
          <button
            onClick={() => setShowResults(true)}
            className="bg-[#12213D] hover:bg-[#1a2f52] text-white font-semibold uppercase tracking-wide text-sm px-8 py-3 rounded-sm shadow transition"
          >
            Generate Bill of Quantities →
          </button>
        </div>

        {/* RESULTS */}
        {showResults && (
          <section id="results" className="bg-white border border-slate-300 rounded-sm shadow-sm">
            <div className="border-b border-slate-200 px-5 py-3 flex items-center gap-2 print:hidden">
              <span className="text-xs font-mono text-amber-700 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5">03</span>
              <h2 className="font-semibold text-sm uppercase tracking-wide">Bill of Quantities</h2>
              <button onClick={() => window.print()} className="ml-auto text-xs border border-slate-300 rounded-sm px-3 py-1.5 hover:bg-slate-50">
                Print / Save as PDF
              </button>
            </div>

            <div className="p-5 space-y-6">
              {/* project header block */}
              <div className="border border-slate-200 rounded-sm p-4 bg-slate-50 grid sm:grid-cols-4 gap-3 text-sm">
                <div><p className="text-xs uppercase text-slate-400">Project Type</p><p className="font-semibold">{projectType}</p></div>
                <div><p className="text-xs uppercase text-slate-400">Area</p><p className="font-semibold font-mono">{area.toLocaleString("en-IN")} Sqft</p></div>
                <div><p className="text-xs uppercase text-slate-400">Scope Items</p><p className="font-semibold">{boqRows.length}</p></div>
                <div><p className="text-xs uppercase text-slate-400">Categories</p><p className="font-semibold">{scopeSummary.length}</p></div>
              </div>
              <div className="flex flex-wrap gap-2">
                {scopeSummary.map(([label, v]) => (
                  <span key={label} className="text-xs font-mono border border-slate-300 rounded-full px-3 py-1 bg-white">{label} · {v.count} item{v.count > 1 ? "s" : ""}</span>
                ))}
              </div>

              {/* main table */}
              <div className="overflow-x-auto -mx-5 px-5">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b-2 border-slate-900 text-xs uppercase tracking-wide text-slate-500">
                      <th className="text-left py-2 pr-2">#</th>
                      <th className="text-left py-2 pr-2">Scope of Work & Description</th>
                      <th className="text-right py-2 pr-2">Unit</th>
                      <th className="text-right py-2 pr-2">Qty</th>
                      <th className="text-right py-2 pr-2">Rate (₹)</th>
                      <th className="text-right py-2 pr-2">Amount (₹)</th>
                      <th className="text-right py-2 pr-0">₹/Sqft (Project)</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono">
                    {boqRows.map((r) => (
                      <tr key={r.id} className="border-b border-slate-100 align-top">
                        <td className="py-2 pr-2 text-slate-400">{r.sno}</td>
                        <td className="py-2 pr-2">
                          <p className="font-sans font-semibold text-slate-800">{r.name}</p>
                          <p className="font-sans text-xs text-slate-500 leading-snug max-w-md">{r.desc}</p>
                        </td>
                        <td className="py-2 pr-2 text-right whitespace-nowrap">{r.unit}</td>
                        <td className="py-2 pr-2 text-right">{r.qty.toLocaleString("en-IN")}</td>
                        <td className="py-2 pr-2 text-right">{inr(r.rateUsed)}</td>
                        <td className="py-2 pr-2 text-right font-semibold">{inr(r.amount)}</td>
                        <td className="py-2 pr-0 text-right">{inr(r.perSqft)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-slate-900">
                      <td colSpan={5} className="py-3 text-right font-semibold uppercase text-xs tracking-wide">Grand Total</td>
                      <td className="py-3 text-right font-mono font-bold text-base">{inr(grandTotal)}</td>
                      <td className="py-3 text-right font-mono font-bold">{inr(totalPerSqft)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {boqRows.length === 0 && (
                <p className="text-sm text-slate-500 italic">No scope items selected — tick items above to build the BOQ.</p>
              )}

              {/* comparative section */}
              {boqRows.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wide text-[#12213D] mb-1 mt-4">DSR vs. Market Rate Comparison</h3>
                  <p className="text-xs text-slate-500 mb-3">Lowest Delhi Schedule Rate (DSR) against the highest quoted market rate for each item.</p>
                  <div className="space-y-3">
                    {boqRows.map((r) => {
                      const span = Math.max(r.high - r.dsr, 1);
                      const lowPos = Math.min(Math.max(((r.low - r.dsr) / span) * 100, 0), 100);
                      const diffPct = ((r.high - r.dsr) / r.dsr) * 100;
                      return (
                        <div key={r.id} className="text-xs">
                          <div className="flex justify-between mb-1">
                            <span className="font-semibold text-slate-700">{r.name}</span>
                            <span className="font-mono text-slate-500">DSR {inr(r.dsr)} · Market High {inr(r.high)} <span className="text-rose-600 font-semibold">(+{diffPct.toFixed(0)}%)</span></span>
                          </div>
                          <div className="relative h-2 rounded-full bg-slate-100 border border-slate-200">
                            <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-emerald-400 to-rose-400" style={{ width: "100%" }} />
                            <div className="absolute -top-1 h-4 w-0.5 bg-slate-900" style={{ left: `${lowPos}%` }} title="Market Low" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      <footer className="max-w-5xl mx-auto px-5 pb-10 text-xs text-slate-400 print:hidden">
        Rates shown are indicative reference benchmarks for early-stage estimation, editable above. Cross-check against the latest published Delhi Schedule of Rates and current local vendor quotations before using for tendering, contracts, or payments.
      </footer>
    </div>
  );
}

function RateField({ label, value, onChange }) {
  return (
    <label className="flex flex-col items-end">
      <span className="text-[9px] uppercase text-slate-400 tracking-wide">{label}</span>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-16 text-right font-mono text-xs border border-slate-300 rounded-sm px-1 py-1 focus:outline-none focus:ring-1 focus:ring-amber-500"
      />
    </label>
  );
}
