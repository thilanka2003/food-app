import { useState, useEffect, useMemo } from "react";
import {
  LayoutDashboard, Package, ChefHat, TrendingUp, FileBarChart,
  LogOut, Plus, Search, Edit2, Trash2, X, AlertTriangle,
  ArrowUp, ArrowDown, Eye, EyeOff, Save, CheckCircle, Bell, Menu,
  Percent, DollarSign, Star
} from "lucide-react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";

// ══════════════════════════════════════════════════════════════
//  DESIGN TOKENS
// ══════════════════════════════════════════════════════════════
const C = {
  primary:     "#1B5E3B",
  primaryMid:  "#2E7D52",
  primaryLight:"#4CAF82",
  primaryPale: "#EBF5EE",
  bg:          "#F5F7F6",
  surface:     "#FFFFFF",
  text:        "#0F172A",
  muted:       "#64748B",
  border:      "#E2E8F0",
  danger:      "#DC2626",
  dangerPale:  "#FEF2F2",
  warning:     "#D97706",
  warningPale: "#FFFBEB",
  success:     "#059669",
  successPale: "#ECFDF5",
  info:        "#2563EB",
  infoPale:    "#EFF6FF",
};
const FF = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
const PIE = ["#1B5E3B","#2E7D52","#4CAF82","#81C995","#B2DFDB","#80DEEA"];

// ══════════════════════════════════════════════════════════════
//  STORAGE
// ══════════════════════════════════════════════════════════════
const UK  = "fcp_users_v3";
const dKey = u => `fcp_data_v3_${u}`;

async function getUsers() {
  try { const r = await window.storage.get(UK, true); return r ? JSON.parse(r.value) : {}; }
  catch { return {}; }
}
async function saveUsers(u) {
  try { await window.storage.set(UK, JSON.stringify(u), true); } catch {}
}
async function getData(username) {
  try { const r = await window.storage.get(dKey(username), true); return r ? JSON.parse(r.value) : null; }
  catch { return null; }
}
async function saveData(username, d) {
  try { await window.storage.set(dKey(username), JSON.stringify(d), true); } catch {}
}

// ══════════════════════════════════════════════════════════════
//  SEED DATA
// ══════════════════════════════════════════════════════════════
function makeSeed() {
  const ts = Date.now();
  const d30 = 86400000 * 30;
  const ingredients = [
    { id:"i1", name:"Chicken Breast",         category:"Proteins", unit:"kg",   price:8.50,  supplier:"FreshMeats Co.",      stock:25, minStock:10, priceHistory:[{price:7.80,date:ts-d30,note:"Opening"},{price:8.50,date:ts-86400000*5,note:"Supplier revision"}] },
    { id:"i2", name:"Basmati Rice",            category:"Grains",   unit:"kg",   price:2.20,  supplier:"GrainWorld",           stock:50, minStock:15, priceHistory:[{price:2.20,date:ts-d30,note:"Opening"}] },
    { id:"i3", name:"Extra Virgin Olive Oil",  category:"Oils",     unit:"L",    price:12.00, supplier:"MedOil Ltd.",          stock:8,  minStock:5,  priceHistory:[{price:11.50,date:ts-d30,note:"Opening"},{price:12.00,date:ts-86400000*10,note:"Import cost increase"}] },
    { id:"i4", name:"Garlic Cloves",           category:"Produce",  unit:"kg",   price:3.50,  supplier:"FarmFresh Direct",     stock:4,  minStock:2,  priceHistory:[{price:3.50,date:ts-d30,note:"Opening"}] },
    { id:"i5", name:"Heavy Cream",             category:"Dairy",    unit:"L",    price:5.80,  supplier:"DairyPure Ltd.",       stock:12, minStock:6,  priceHistory:[{price:5.20,date:ts-d30-86400000*10,note:"Opening"},{price:5.80,date:ts-86400000*3,note:"Seasonal increase"}] },
    { id:"i6", name:"Atlantic Salmon Fillet",  category:"Proteins", unit:"kg",   price:22.00, supplier:"OceanCatch Supplies",  stock:8,  minStock:5,  priceHistory:[{price:22.00,date:ts-d30,note:"Opening"}] },
    { id:"i7", name:"Penne Pasta",             category:"Grains",   unit:"kg",   price:1.80,  supplier:"ItalFoods",            stock:20, minStock:8,  priceHistory:[{price:1.80,date:ts-d30,note:"Opening"}] },
    { id:"i8", name:"Ripe Tomatoes",           category:"Produce",  unit:"kg",   price:2.80,  supplier:"FarmFresh Direct",     stock:15, minStock:5,  priceHistory:[{price:2.40,date:ts-d30,note:"Opening"},{price:2.80,date:ts-86400000*7,note:"Seasonal peak"}] },
    { id:"i9", name:"Parmesan Cheese",         category:"Dairy",    unit:"kg",   price:18.00, supplier:"European Deli Co.",    stock:3,  minStock:2,  priceHistory:[{price:18.00,date:ts-d30,note:"Opening"}] },
    { id:"i10",name:"Mixed Salad Leaves",      category:"Produce",  unit:"kg",   price:4.50,  supplier:"FarmFresh Direct",     stock:6,  minStock:3,  priceHistory:[{price:4.50,date:ts-d30,note:"Opening"}] },
    { id:"i11",name:"Lemon",                   category:"Produce",  unit:"unit", price:0.45,  supplier:"FarmFresh Direct",     stock:40, minStock:10, priceHistory:[{price:0.45,date:ts-d30,note:"Opening"}] },
    { id:"i12",name:"Butter",                  category:"Dairy",    unit:"kg",   price:7.20,  supplier:"DairyPure Ltd.",       stock:5,  minStock:3,  priceHistory:[{price:6.80,date:ts-d30,note:"Opening"},{price:7.20,date:ts-86400000*14,note:"Price revision"}] },
  ];
  const recipes = [
    { id:"r1", name:"Grilled Chicken & Rice",             category:"Mains",    servings:1, sellingPrice:18.50,
      ingredients:[{ingredientId:"i1",quantity:0.200},{ingredientId:"i2",quantity:0.120},{ingredientId:"i3",quantity:0.020},{ingredientId:"i4",quantity:0.010},{ingredientId:"i11",quantity:0.5}] },
    { id:"r2", name:"Pan-Seared Salmon with Cream Sauce", category:"Mains",    servings:1, sellingPrice:32.00,
      ingredients:[{ingredientId:"i6",quantity:0.250},{ingredientId:"i5",quantity:0.100},{ingredientId:"i3",quantity:0.020},{ingredientId:"i4",quantity:0.005},{ingredientId:"i2",quantity:0.080},{ingredientId:"i12",quantity:0.020}] },
    { id:"r3", name:"Penne Arrabbiata",                   category:"Mains",    servings:1, sellingPrice:14.00,
      ingredients:[{ingredientId:"i7",quantity:0.150},{ingredientId:"i8",quantity:0.200},{ingredientId:"i3",quantity:0.025},{ingredientId:"i4",quantity:0.010},{ingredientId:"i9",quantity:0.020}] },
    { id:"r4", name:"Chicken Caesar Salad",               category:"Starters", servings:1, sellingPrice:12.00,
      ingredients:[{ingredientId:"i1",quantity:0.120},{ingredientId:"i10",quantity:0.080},{ingredientId:"i9",quantity:0.025},{ingredientId:"i4",quantity:0.005},{ingredientId:"i11",quantity:0.5}] },
    { id:"r5", name:"Tomato Bruschetta",                  category:"Starters", servings:1, sellingPrice:8.50,
      ingredients:[{ingredientId:"i8",quantity:0.120},{ingredientId:"i4",quantity:0.005},{ingredientId:"i3",quantity:0.015}] },
  ];
  return { ingredients, recipes };
}

// ══════════════════════════════════════════════════════════════
//  CALCULATIONS
// ══════════════════════════════════════════════════════════════
function calcCost(recipe, ingredients) {
  const map = {};
  ingredients.forEach(i => map[i.id] = i);
  return (recipe.ingredients || []).reduce((s, ri) => {
    const ing = map[ri.ingredientId];
    return s + (ing ? ing.price * ri.quantity : 0);
  }, 0);
}
const pct  = (a, b) => b > 0 ? (a / b) * 100 : 0;
const fmt  = n  => `$${Number(n).toFixed(2)}`;
const fPct = n  => `${Number(n).toFixed(1)}%`;
const fDate = d => new Date(d).toLocaleDateString("en-GB", {day:"numeric", month:"short", year:"numeric"});
const fDateShort = d => new Date(d).toLocaleDateString("en-GB", {day:"numeric", month:"short"});

// ══════════════════════════════════════════════════════════════
//  SHARED UI
// ══════════════════════════════════════════════════════════════
function Card({ children, style = {} }) {
  return (
    <div style={{ background:C.surface, borderRadius:12, border:`1px solid ${C.border}`, padding:20, ...style }}>
      {children}
    </div>
  );
}

function Badge({ children, color = "default" }) {
  const m = { default:{bg:C.primaryPale,tx:C.primaryMid}, success:{bg:C.successPale,tx:C.success}, danger:{bg:C.dangerPale,tx:C.danger}, warning:{bg:C.warningPale,tx:C.warning}, info:{bg:C.infoPale,tx:C.info}, muted:{bg:"#F1F5F9",tx:C.muted} };
  const s = m[color] || m.default;
  return <span style={{ background:s.bg, color:s.tx, padding:"3px 10px", borderRadius:20, fontSize:12, fontWeight:500, whiteSpace:"nowrap" }}>{children}</span>;
}

function Btn({ children, onClick, variant="primary", size="md", disabled=false, icon, style={} }) {
  const sz = { sm:{padding:"5px 12px",fontSize:13}, md:{padding:"9px 18px",fontSize:14}, lg:{padding:"12px 24px",fontSize:15} };
  const vr = { primary:{background:C.primary,color:"#fff",border:`1px solid ${C.primary}`}, secondary:{background:"transparent",color:C.primary,border:`1px solid ${C.primary}`}, danger:{background:C.danger,color:"#fff",border:`1px solid ${C.danger}`}, ghost:{background:"transparent",color:C.muted,border:`1px solid ${C.border}`} };
  return (
    <button onClick={onClick} disabled={disabled}
      style={{ ...sz[size], ...vr[variant], borderRadius:8, cursor:disabled?"not-allowed":"pointer", fontFamily:FF, fontWeight:500, display:"inline-flex", alignItems:"center", gap:6, opacity:disabled?0.6:1, transition:"opacity 0.15s", ...style }}>
      {icon}{children}
    </button>
  );
}

function Input({ label, value, onChange, type="text", placeholder, required, min, step, style={} }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:5, ...style }}>
      {label && <label style={{ fontSize:13, fontWeight:500, color:C.text }}>{label}{required&&<span style={{color:C.danger}}>*</span>}</label>}
      <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} min={min} step={step}
        style={{ padding:"9px 12px", border:`1px solid ${C.border}`, borderRadius:8, fontFamily:FF, fontSize:14, color:C.text, background:"#fff", outline:"none", boxSizing:"border-box", width:"100%" }} />
    </div>
  );
}

function Select({ label, value, onChange, options, style={} }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:5, ...style }}>
      {label && <label style={{ fontSize:13, fontWeight:500, color:C.text }}>{label}</label>}
      <select value={value} onChange={e=>onChange(e.target.value)}
        style={{ padding:"9px 12px", border:`1px solid ${C.border}`, borderRadius:8, fontFamily:FF, fontSize:14, color:C.text, background:"#fff", outline:"none", width:"100%", cursor:"pointer" }}>
        {options.map(o => <option key={o.value||o} value={o.value||o}>{o.label||o}</option>)}
      </select>
    </div>
  );
}

function Modal({ title, onClose, children, width=580 }) {
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.35)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:9000, padding:16 }} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={{ background:C.surface, borderRadius:16, width:"100%", maxWidth:width, maxHeight:"90vh", overflowY:"auto", boxShadow:"0 24px 64px rgba(0,0,0,0.18)" }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"18px 24px", borderBottom:`1px solid ${C.border}`, position:"sticky", top:0, background:C.surface, zIndex:1 }}>
          <h3 style={{ margin:0, fontSize:17, fontWeight:700, color:C.text }}>{title}</h3>
          <button onClick={onClose} style={{ background:"none", border:"none", cursor:"pointer", color:C.muted, display:"flex", padding:6, borderRadius:8 }}><X size={18}/></button>
        </div>
        <div style={{ padding:24 }}>{children}</div>
      </div>
    </div>
  );
}

function KPI({ label, value, icon:Icon, color=C.primary, sub, trend }) {
  return (
    <Card>
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:12 }}>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:12, color:C.muted, fontWeight:400, marginBottom:4, textTransform:"uppercase", letterSpacing:"0.5px" }}>{label}</div>
          <div style={{ fontSize:26, fontWeight:700, color:C.text, lineHeight:1 }}>{value}</div>
          {sub && <div style={{ fontSize:12, color:C.muted, marginTop:5 }}>{sub}</div>}
        </div>
        <div style={{ width:42, height:42, borderRadius:10, background:`${color}1a`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
          <Icon size={19} color={color}/>
        </div>
      </div>
      {trend !== undefined && (
        <div style={{ display:"flex", alignItems:"center", gap:4, fontSize:12, color:trend>=0?C.success:C.danger }}>
          {trend>=0 ? <ArrowUp size={13}/> : <ArrowDown size={13}/>}
          <span>{Math.abs(trend).toFixed(1)}% vs last month</span>
        </div>
      )}
    </Card>
  );
}

// ══════════════════════════════════════════════════════════════
//  AUTH PAGE
// ══════════════════════════════════════════════════════════════
function AuthPage({ onLogin }) {
  const [tab, setTab] = useState("login");
  const [f, setF] = useState({ username:"", password:"", name:"", confirm:"" });
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k,v) => setF(p=>({...p,[k]:v}));

  useEffect(() => {
    (async () => {
      const users = await getUsers();
      if (!users["demo"]) {
        users["demo"] = { name:"Demo Chef", password:"demo123", role:"Head Chef", createdAt:Date.now() };
        await saveUsers(users);
        await saveData("demo", makeSeed());
      }
    })();
  }, []);

  const handleLogin = async () => {
    setErr(""); setBusy(true);
    const users = await getUsers();
    const key = f.username.toLowerCase().trim();
    const u = users[key];
    if (!u || u.password !== f.password) { setErr("Invalid username or password."); setBusy(false); return; }
    let d = await getData(key);
    if (!d) { d = makeSeed(); await saveData(key, d); }
    onLogin({ username:key, name:u.name, role:u.role });
    setBusy(false);
  };

  const handleRegister = async () => {
    setErr("");
    const key = f.username.toLowerCase().trim();
    if (!key || !f.password || !f.name) { setErr("All fields are required."); return; }
    if (f.password !== f.confirm)        { setErr("Passwords do not match."); return; }
    if (f.password.length < 6)           { setErr("Password must be at least 6 characters."); return; }
    setBusy(true);
    const users = await getUsers();
    if (users[key]) { setErr("Username already taken."); setBusy(false); return; }
    users[key] = { name:f.name, password:f.password, role:"Manager", createdAt:Date.now() };
    await saveUsers(users);
    await saveData(key, makeSeed());
    onLogin({ username:key, name:f.name, role:"Manager" });
    setBusy(false);
  };

  const isFld = { padding:"10px 14px", border:`1.5px solid ${C.border}`, borderRadius:10, fontFamily:FF, fontSize:14, color:C.text, background:"#fff", outline:"none", width:"100%", boxSizing:"border-box" };

  return (
    <div style={{ minHeight:"100vh", background:`linear-gradient(145deg, ${C.primaryPale} 0%, #fff 55%, #EFF7F2 100%)`, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:FF, padding:20 }}>
      <div style={{ background:C.surface, borderRadius:22, boxShadow:"0 32px 80px rgba(27,94,59,0.13)", padding:44, width:"100%", maxWidth:420 }}>
        {/* Brand */}
        <div style={{ textAlign:"center", marginBottom:32 }}>
          <div style={{ width:62, height:62, borderRadius:18, background:C.primary, display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 16px", fontSize:30 }}>🍽️</div>
          <h1 style={{ fontSize:25, fontWeight:800, color:C.primary, margin:0, letterSpacing:"-0.5px" }}>FoodCost Pro</h1>
          <p style={{ color:C.muted, fontSize:14, margin:"6px 0 0" }}>Dynamic Food Costing & Management Platform</p>
        </div>
        {/* Tabs */}
        <div style={{ display:"flex", background:C.bg, borderRadius:12, padding:4, marginBottom:24, gap:4 }}>
          {[["login","Sign In"],["register","Register"]].map(([k,l]) => (
            <button key={k} onClick={() => { setTab(k); setErr(""); }}
              style={{ flex:1, padding:"10px 0", border:"none", borderRadius:10, cursor:"pointer", fontFamily:FF, fontSize:14, fontWeight:tab===k?700:400, background:tab===k?C.surface:"transparent", color:tab===k?C.primary:C.muted, boxShadow:tab===k?"0 2px 8px rgba(0,0,0,0.08)":"none", transition:"all 0.15s" }}>
              {l}
            </button>
          ))}
        </div>
        {/* Form */}
        <div style={{ display:"flex", flexDirection:"column", gap:13 }}>
          {tab==="register" && (
            <div><label style={{ fontSize:13, fontWeight:500, color:C.text, display:"block", marginBottom:4 }}>Full Name<span style={{color:C.danger}}>*</span></label>
            <input value={f.name} onChange={e=>set("name",e.target.value)} placeholder="Your full name" style={isFld}/></div>
          )}
          <div><label style={{ fontSize:13, fontWeight:500, color:C.text, display:"block", marginBottom:4 }}>Username<span style={{color:C.danger}}>*</span></label>
          <input value={f.username} onChange={e=>set("username",e.target.value)} placeholder="Enter username" style={isFld}/></div>
          <div>
            <label style={{ fontSize:13, fontWeight:500, color:C.text, display:"block", marginBottom:4 }}>Password<span style={{color:C.danger}}>*</span></label>
            <div style={{ position:"relative" }}>
              <input type={showPw?"text":"password"} value={f.password} onChange={e=>set("password",e.target.value)} placeholder="Enter password" onKeyDown={e=>e.key==="Enter"&&tab==="login"&&handleLogin()}
                style={{ ...isFld, paddingRight:42 }}/>
              <button onClick={()=>setShowPw(s=>!s)} style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:C.muted, display:"flex" }}>
                {showPw ? <EyeOff size={16}/> : <Eye size={16}/>}
              </button>
            </div>
          </div>
          {tab==="register" && (
            <div><label style={{ fontSize:13, fontWeight:500, color:C.text, display:"block", marginBottom:4 }}>Confirm Password<span style={{color:C.danger}}>*</span></label>
            <input type="password" value={f.confirm} onChange={e=>set("confirm",e.target.value)} placeholder="Repeat password" style={isFld}/></div>
          )}
          {err && <div style={{ background:C.dangerPale, color:C.danger, padding:"10px 14px", borderRadius:10, fontSize:13, border:`1px solid #FECACA` }}>{err}</div>}
          <button onClick={tab==="login"?handleLogin:handleRegister} disabled={busy}
            style={{ padding:"13px", background:C.primary, color:"#fff", border:"none", borderRadius:12, cursor:busy?"not-allowed":"pointer", fontFamily:FF, fontSize:15, fontWeight:700, opacity:busy?0.7:1, marginTop:4 }}>
            {busy ? "Please wait…" : tab==="login" ? "Sign In" : "Create Account"}
          </button>
        </div>
        <p style={{ textAlign:"center", color:C.muted, fontSize:13, marginTop:20, marginBottom:0 }}>
          Demo account: <strong style={{color:C.text}}>demo</strong> / <strong style={{color:C.text}}>demo123</strong>
        </p>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  SIDEBAR
// ══════════════════════════════════════════════════════════════
const NAV = [
  { key:"dashboard",    label:"Dashboard",      icon:LayoutDashboard },
  { key:"ingredients",  label:"Ingredients",    icon:Package },
  { key:"recipes",      label:"Recipes",        icon:ChefHat },
  { key:"pricing",      label:"Price Tracking", icon:TrendingUp },
  { key:"reports",      label:"Reports",        icon:FileBarChart },
];

function Sidebar({ user, view, setView, onLogout, collapsed }) {
  return (
    <div style={{ width:collapsed?66:220, background:C.primary, display:"flex", flexDirection:"column", flexShrink:0, transition:"width 0.2s", overflow:"hidden" }}>
      <div style={{ padding:collapsed?"18px 0":"18px 18px", borderBottom:"1px solid rgba(255,255,255,0.08)", display:"flex", alignItems:"center", gap:10, justifyContent:collapsed?"center":"flex-start", flexShrink:0 }}>
        <span style={{ fontSize:22, flexShrink:0 }}>🍽️</span>
        {!collapsed && <div style={{ minWidth:0 }}>
          <div style={{ color:"#fff", fontWeight:800, fontSize:14, letterSpacing:"-0.3px", whiteSpace:"nowrap" }}>FoodCost Pro</div>
          <div style={{ color:"rgba(255,255,255,0.45)", fontSize:10, whiteSpace:"nowrap" }}>Management Platform</div>
        </div>}
      </div>
      <nav style={{ flex:1, padding:"10px 6px", display:"flex", flexDirection:"column", gap:2 }}>
        {NAV.map(({ key, label, icon:Icon }) => {
          const active = view === key;
          return (
            <button key={key} onClick={() => setView(key)} title={label}
              style={{ display:"flex", alignItems:"center", gap:10, padding:collapsed?"10px 0":"10px 12px", borderRadius:8, border:"none", cursor:"pointer", fontFamily:FF, fontSize:13, fontWeight:active?600:400, background:active?"rgba(255,255,255,0.15)":"transparent", color:active?"#fff":"rgba(255,255,255,0.6)", justifyContent:collapsed?"center":"flex-start", transition:"background 0.15s, color 0.15s", whiteSpace:"nowrap" }}>
              <Icon size={17} style={{ flexShrink:0 }}/>{!collapsed && label}
            </button>
          );
        })}
      </nav>
      <div style={{ padding:"10px 6px", borderTop:"1px solid rgba(255,255,255,0.08)" }}>
        {!collapsed && <div style={{ padding:"8px 12px", marginBottom:4 }}>
          <div style={{ color:"#fff", fontSize:12, fontWeight:600, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{user.name}</div>
          <div style={{ color:"rgba(255,255,255,0.45)", fontSize:10 }}>{user.role}</div>
        </div>}
        <button onClick={onLogout} title="Sign out"
          style={{ display:"flex", alignItems:"center", gap:8, padding:collapsed?"10px 0":"10px 12px", borderRadius:8, border:"none", cursor:"pointer", fontFamily:FF, fontSize:12, background:"transparent", color:"rgba(255,255,255,0.5)", justifyContent:collapsed?"center":"flex-start", width:"100%", whiteSpace:"nowrap" }}>
          <LogOut size={15}/>{!collapsed && "Sign Out"}
        </button>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  DASHBOARD
// ══════════════════════════════════════════════════════════════
function Dashboard({ data }) {
  const { ingredients, recipes } = data;

  const stats = useMemo(() => {
    const costs = recipes.map(r => { const c = calcCost(r, ingredients); return { recipe:r, cost:c, fc:pct(c,r.sellingPrice) }; });
    const avgFc = costs.length ? costs.reduce((a,c)=>a+c.fc,0)/costs.length : 0;
    const lowStock = ingredients.filter(i => i.stock <= i.minStock);
    const priceChanges = ingredients.reduce((a,i) => a + ((i.priceHistory?.length||0) > 1 ? i.priceHistory.length - 1 : 0), 0);
    return { costs, avgFc, lowStock, priceChanges };
  }, [data]);

  const catData = useMemo(() => {
    const m = {};
    recipes.forEach(r => { const c = calcCost(r, ingredients); m[r.category] = (m[r.category]||0)+c; });
    return Object.entries(m).map(([name,value]) => ({ name, value:parseFloat(value.toFixed(2)) }));
  }, [data]);

  const trendData = [
    { m:"Jan", fc:29.4, tgt:30 }, { m:"Feb", fc:28.8, tgt:30 }, { m:"Mar", fc:30.1, tgt:30 },
    { m:"Apr", fc:31.2, tgt:30 }, { m:"May", fc:29.9, tgt:30 }, { m:"Jun", fc:28.5, tgt:30 },
  ];

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:18 }}>
      {/* KPIs */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(190px, 1fr))", gap:14 }}>
        <KPI label="Active Recipes"   value={recipes.length}              icon={ChefHat}      color={C.primary} />
        <KPI label="Avg. Food Cost %" value={fPct(stats.avgFc)}           icon={Percent}      color={stats.avgFc>35?C.danger:C.success} trend={-1.4} />
        <KPI label="Ingredients"      value={ingredients.length}          icon={Package}      color={C.info} />
        <KPI label="Price Changes"    value={stats.priceChanges}          icon={TrendingUp}   color={C.warning} sub="total recorded" />
        <KPI label="Low Stock Alerts" value={stats.lowStock.length}       icon={AlertTriangle} color={stats.lowStock.length>0?C.warning:C.success} />
      </div>

      {/* Charts */}
      <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr", gap:14 }}>
        <Card>
          <h3 style={{ margin:"0 0 16px", fontSize:14, fontWeight:600, color:C.text }}>Food Cost % Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border}/>
              <XAxis dataKey="m" tick={{ fontSize:11, fill:C.muted }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fontSize:11, fill:C.muted }} axisLine={false} tickLine={false} unit="%" domain={[24,36]}/>
              <Tooltip formatter={v=>[`${v}%`]} contentStyle={{ borderRadius:8, border:`1px solid ${C.border}`, fontSize:12 }}/>
              <Line type="monotone" dataKey="fc"  stroke={C.primary} strokeWidth={2.5} dot={{ r:4, fill:C.primary }} name="Food Cost %"/>
              <Line type="monotone" dataKey="tgt" stroke={C.danger}  strokeWidth={1.5} strokeDasharray="5 5" dot={false} name="Target 30%"/>
            </LineChart>
          </ResponsiveContainer>
          <div style={{ display:"flex", gap:16, marginTop:8, fontSize:11, color:C.muted }}>
            <span style={{display:"flex",alignItems:"center",gap:4}}><span style={{width:16,height:2,background:C.primary,display:"inline-block"}}/>Actual FC%</span>
            <span style={{display:"flex",alignItems:"center",gap:4}}><span style={{width:16,height:2,background:C.danger,display:"inline-block"}}/>Target (30%)</span>
          </div>
        </Card>
        <Card>
          <h3 style={{ margin:"0 0 12px", fontSize:14, fontWeight:600, color:C.text }}>Cost by Category</h3>
          <ResponsiveContainer width="100%" height={150}>
            <PieChart>
              <Pie data={catData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" paddingAngle={3}>
                {catData.map((_,i) => <Cell key={i} fill={PIE[i%PIE.length]}/>)}
              </Pie>
              <Tooltip formatter={v=>[`$${Number(v).toFixed(2)}`]} contentStyle={{ borderRadius:8, fontSize:12 }}/>
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display:"flex", flexDirection:"column", gap:5, marginTop:8 }}>
            {catData.map((d,i) => (
              <div key={d.name} style={{ display:"flex", alignItems:"center", gap:6, fontSize:12 }}>
                <div style={{ width:9, height:9, borderRadius:2, background:PIE[i%PIE.length], flexShrink:0 }}/>
                <span style={{ color:C.muted, flex:1 }}>{d.name}</span>
                <span style={{ color:C.text, fontWeight:600 }}>${d.value.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Profitability table + Low Stock */}
      <div style={{ display:"grid", gridTemplateColumns:"3fr 2fr", gap:14 }}>
        <Card style={{ padding:0 }}>
          <div style={{ padding:"14px 18px", borderBottom:`1px solid ${C.border}`, fontSize:14, fontWeight:600 }}>Recipe Profitability</div>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
              <thead>
                <tr style={{ background:C.bg }}>
                  {["Recipe","Cost","Sell","FC%","Profit"].map(h=>(
                    <th key={h} style={{ textAlign:"left", padding:"9px 14px", color:C.muted, fontWeight:500, fontSize:11, textTransform:"uppercase", letterSpacing:"0.4px", whiteSpace:"nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stats.costs.map(({ recipe, cost, fc }) => {
                  const gp = recipe.sellingPrice - cost;
                  const fcC = fc>35?C.danger:fc>30?C.warning:C.success;
                  return (
                    <tr key={recipe.id} style={{ borderTop:`1px solid ${C.border}` }}>
                      <td style={{ padding:"10px 14px", fontWeight:600, color:C.text, maxWidth:160, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{recipe.name}</td>
                      <td style={{ padding:"10px 14px", color:C.muted }}>{fmt(cost)}</td>
                      <td style={{ padding:"10px 14px" }}>{fmt(recipe.sellingPrice)}</td>
                      <td style={{ padding:"10px 14px" }}><span style={{ color:fcC, fontWeight:700 }}>{fPct(fc)}</span></td>
                      <td style={{ padding:"10px 14px", color:C.success, fontWeight:600 }}>{fmt(gp)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
        <Card>
          <h3 style={{ margin:"0 0 14px", fontSize:14, fontWeight:600, color:C.text }}>⚠ Low Stock Alerts</h3>
          {stats.lowStock.length === 0 ? (
            <div style={{ textAlign:"center", padding:"20px 10px" }}>
              <CheckCircle size={28} color={C.success}/>
              <div style={{ color:C.success, fontSize:13, marginTop:8, fontWeight:500 }}>All stock levels OK</div>
            </div>
          ) : (
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {stats.lowStock.map(ing => (
                <div key={ing.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 12px", background:C.warningPale, borderRadius:9, border:`1px solid #FDE68A` }}>
                  <div>
                    <div style={{ fontSize:13, fontWeight:600, color:C.text }}>{ing.name}</div>
                    <div style={{ fontSize:11, color:C.muted }}>Min: {ing.minStock} {ing.unit}</div>
                  </div>
                  <Badge color="warning">{ing.stock} {ing.unit}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  INGREDIENTS
// ══════════════════════════════════════════════════════════════
const ING_CATS = ["Proteins","Grains","Produce","Dairy","Oils","Herbs & Spices","Beverages","Other"];
const UNITS = ["kg","g","L","ml","unit","dozen","bunch","case","pack"];

function IngModal({ ingredient, onSave, onClose }) {
  const isEdit = !!ingredient?.id;
  const [f, setF] = useState(ingredient || { name:"", category:"Produce", unit:"kg", price:"", supplier:"", stock:"", minStock:"", priceHistory:[] });
  const set = (k,v) => setF(p=>({...p,[k]:v}));

  const handleSave = () => {
    if (!f.name.trim() || !f.price) return;
    const np = parseFloat(f.price);
    let hist = f.priceHistory || [];
    if (!isEdit || (ingredient && parseFloat(ingredient.price) !== np)) {
      hist = [...hist, { price:np, date:Date.now(), note:isEdit?"Price updated":"Initial price" }];
    }
    onSave({ ...f, id:f.id||`i${Date.now()}`, price:np, stock:parseFloat(f.stock)||0, minStock:parseFloat(f.minStock)||0, priceHistory:hist });
  };

  return (
    <Modal title={isEdit?"Edit Ingredient":"Add New Ingredient"} onClose={onClose}>
      <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
        <Input label="Ingredient Name" value={f.name} onChange={v=>set("name",v)} placeholder="e.g. Chicken Breast" required/>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <Select label="Category" value={f.category} onChange={v=>set("category",v)} options={ING_CATS}/>
          <Select label="Unit" value={f.unit} onChange={v=>set("unit",v)} options={UNITS}/>
          <Input label="Price per Unit ($)" type="number" value={f.price} onChange={v=>set("price",v)} placeholder="0.00" min="0" step="0.01" required/>
          <Input label="Supplier" value={f.supplier} onChange={v=>set("supplier",v)} placeholder="Supplier name"/>
          <Input label="Current Stock" type="number" value={f.stock} onChange={v=>set("stock",v)} placeholder="0" min="0"/>
          <Input label="Min. Stock Level" type="number" value={f.minStock} onChange={v=>set("minStock",v)} placeholder="0" min="0"/>
        </div>
        {isEdit && f.priceHistory?.length > 0 && (
          <div style={{ background:C.bg, borderRadius:9, padding:12 }}>
            <div style={{ fontSize:12, fontWeight:500, color:C.muted, marginBottom:8 }}>Price History</div>
            {f.priceHistory.slice(-4).reverse().map((h,i) => (
              <div key={i} style={{ display:"flex", justifyContent:"space-between", fontSize:12, color:C.text, padding:"4px 0", borderBottom:i<Math.min(3,f.priceHistory.length-1)?`1px solid ${C.border}`:"none" }}>
                <span style={{ color:C.muted }}>{fDate(h.date)} — {h.note}</span>
                <strong>{fmt(h.price)}</strong>
              </div>
            ))}
          </div>
        )}
        <div style={{ display:"flex", gap:10, justifyContent:"flex-end", paddingTop:4 }}>
          <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
          <Btn onClick={handleSave} icon={<Save size={15}/>}>Save Ingredient</Btn>
        </div>
      </div>
    </Modal>
  );
}

function IngredientsPage({ data, setData, username }) {
  const [search, setSearch] = useState("");
  const [catF, setCatF] = useState("All");
  const [modal, setModal] = useState(null);

  const cats = useMemo(() => ["All",...new Set(data.ingredients.map(i=>i.category))], [data.ingredients]);
  const filtered = useMemo(() => {
    let list = data.ingredients;
    if (search) list = list.filter(i => i.name.toLowerCase().includes(search.toLowerCase()) || (i.supplier||"").toLowerCase().includes(search.toLowerCase()));
    if (catF !== "All") list = list.filter(i => i.category === catF);
    return list;
  }, [data.ingredients, search, catF]);

  const persist = async (newData) => { setData(newData); await saveData(username, newData); };

  const handleSave = async (ing) => {
    const list = modal === "add" ? [...data.ingredients, ing] : data.ingredients.map(i=>i.id===ing.id?ing:i);
    await persist({ ...data, ingredients:list });
    setModal(null);
  };
  const handleDelete = async (id) => { await persist({ ...data, ingredients:data.ingredients.filter(i=>i.id!==id) }); };

  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
        <div>
          <h2 style={{ margin:0, fontSize:19, fontWeight:700, color:C.text }}>Ingredient Management</h2>
          <p style={{ margin:"4px 0 0", color:C.muted, fontSize:13 }}>{data.ingredients.length} ingredients · Central price database</p>
        </div>
        <Btn onClick={()=>setModal("add")} icon={<Plus size={15}/>}>Add Ingredient</Btn>
      </div>
      {/* Filters */}
      <div style={{ display:"flex", gap:10, marginBottom:14, flexWrap:"wrap", alignItems:"center" }}>
        <div style={{ position:"relative", flex:1, minWidth:200 }}>
          <Search size={14} style={{ position:"absolute", left:10, top:"50%", transform:"translateY(-50%)", color:C.muted }}/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search ingredients or supplier…"
            style={{ padding:"9px 12px 9px 30px", border:`1px solid ${C.border}`, borderRadius:8, fontFamily:FF, fontSize:13, color:C.text, background:"#fff", outline:"none", width:"100%", boxSizing:"border-box" }}/>
        </div>
        <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
          {cats.map(c=>(
            <button key={c} onClick={()=>setCatF(c)}
              style={{ padding:"7px 13px", borderRadius:8, border:`1px solid ${catF===c?C.primary:C.border}`, background:catF===c?C.primaryPale:"#fff", color:catF===c?C.primary:C.muted, fontFamily:FF, fontSize:12, fontWeight:catF===c?600:400, cursor:"pointer" }}>
              {c}
            </button>
          ))}
        </div>
      </div>
      {/* Table */}
      <Card style={{ padding:0, overflow:"hidden" }}>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13, minWidth:700 }}>
            <thead style={{ background:C.bg }}>
              <tr>
                {["Ingredient","Category","Price / Unit","Supplier","Stock","Status","Actions"].map(h=>(
                  <th key={h} style={{ textAlign:"left", padding:"11px 14px", color:C.muted, fontWeight:500, fontSize:11, textTransform:"uppercase", letterSpacing:"0.4px", whiteSpace:"nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(ing => {
                const low = ing.stock <= ing.minStock;
                const hist = ing.priceHistory || [];
                const priceUp = hist.length > 1 && hist.at(-1).price > hist.at(-2).price;
                return (
                  <tr key={ing.id} style={{ borderTop:`1px solid ${C.border}` }}>
                    <td style={{ padding:"11px 14px" }}>
                      <div style={{ fontWeight:700, color:C.text }}>{ing.name}</div>
                      <div style={{ fontSize:11, color:C.muted }}>{hist.length} price record{hist.length!==1?"s":""}</div>
                    </td>
                    <td style={{ padding:"11px 14px" }}><Badge color="muted">{ing.category}</Badge></td>
                    <td style={{ padding:"11px 14px" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:5 }}>
                        <span style={{ fontWeight:700, color:C.text }}>{fmt(ing.price)}</span>
                        <span style={{ color:C.muted }}>/{ing.unit}</span>
                        {priceUp && <ArrowUp size={12} color={C.danger}/>}
                      </div>
                    </td>
                    <td style={{ padding:"11px 14px", color:C.muted }}>{ing.supplier||"—"}</td>
                    <td style={{ padding:"11px 14px" }}>
                      <span style={{ fontWeight:600, color:low?C.danger:C.text }}>{ing.stock} {ing.unit}</span>
                      {low && <div style={{ fontSize:10, color:C.danger }}>min: {ing.minStock}</div>}
                    </td>
                    <td style={{ padding:"11px 14px" }}><Badge color={low?"danger":"success"}>{low?"Low Stock":"In Stock"}</Badge></td>
                    <td style={{ padding:"11px 14px" }}>
                      <div style={{ display:"flex", gap:5 }}>
                        <button onClick={()=>setModal(ing)} style={{ background:C.infoPale, border:"none", borderRadius:6, padding:"5px 10px", cursor:"pointer", color:C.info, display:"flex", alignItems:"center", gap:4, fontSize:12, fontWeight:500 }}><Edit2 size={12}/>Edit</button>
                        <button onClick={()=>handleDelete(ing.id)} style={{ background:C.dangerPale, border:"none", borderRadius:6, padding:"5px 10px", cursor:"pointer", color:C.danger, display:"flex", alignItems:"center", gap:4, fontSize:12, fontWeight:500 }}><Trash2 size={12}/>Delete</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length===0 && <tr><td colSpan={7} style={{ padding:32, textAlign:"center", color:C.muted, fontSize:13 }}>No ingredients found matching your filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
      {modal && <IngModal ingredient={modal==="add"?null:modal} onSave={handleSave} onClose={()=>setModal(null)}/>}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  RECIPES
// ══════════════════════════════════════════════════════════════
const REC_CATS = ["Starters","Mains","Desserts","Beverages","Sides","Sauces","Other"];

function RecipeModal({ recipe, ingredients, onSave, onClose }) {
  const isEdit = !!recipe?.id;
  const blank = { name:"", category:"Mains", sellingPrice:"", servings:"1", ingredients:[] };
  const [f, setF] = useState(recipe ? { ...recipe, sellingPrice:String(recipe.sellingPrice), servings:String(recipe.servings||1) } : blank);
  const set = (k,v) => setF(p=>({...p,[k]:v}));

  const cost = useMemo(() => calcCost(f, ingredients), [f.ingredients, ingredients]);
  const sp   = parseFloat(f.sellingPrice) || 0;
  const fc   = pct(cost, sp);
  const gp   = sp - cost;
  const fcC  = fc===0?C.muted:fc>35?C.danger:fc>30?C.warning:C.success;

  const addRI  = () => setF(p=>({...p, ingredients:[...p.ingredients,{ingredientId:"",quantity:""}]}));
  const setRI  = (i,k,v) => setF(p=>{ const l=[...p.ingredients]; l[i]={...l[i],[k]:v}; return {...p,ingredients:l}; });
  const delRI  = i => setF(p=>({...p, ingredients:p.ingredients.filter((_,j)=>j!==i)}));

  const handleSave = () => {
    if (!f.name.trim() || !f.sellingPrice) return;
    onSave({ ...f, id:f.id||`r${Date.now()}`, sellingPrice:sp, servings:parseInt(f.servings)||1, ingredients:f.ingredients.filter(r=>r.ingredientId&&r.quantity).map(r=>({...r,quantity:parseFloat(r.quantity)})) });
  };

  const ingMap = {};
  ingredients.forEach(i=>ingMap[i.id]=i);

  return (
    <Modal title={isEdit?"Edit Recipe":"New Recipe"} onClose={onClose} width={700}>
      <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
        <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr 1fr", gap:12 }}>
          <Input label="Recipe Name" value={f.name} onChange={v=>set("name",v)} placeholder="Dish name" required/>
          <Select label="Category" value={f.category} onChange={v=>set("category",v)} options={REC_CATS}/>
          <Input label="Servings" type="number" value={f.servings} onChange={v=>set("servings",v)} placeholder="1" min="1"/>
        </div>
        <Input label="Selling Price ($)" type="number" value={f.sellingPrice} onChange={v=>set("sellingPrice",v)} placeholder="0.00" min="0" step="0.01" required/>
        {/* Live cost summary */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10, background:C.bg, padding:14, borderRadius:10 }}>
          {[
            { label:"Ingredient Cost", value:fmt(cost), c:C.text },
            { label:"Food Cost %",     value:fPct(fc),  c:fcC },
            { label:"Gross Profit",    value:fmt(gp),   c:gp>=0?C.success:C.danger },
          ].map(({ label, value, c }) => (
            <div key={label} style={{ textAlign:"center" }}>
              <div style={{ fontSize:11, color:C.muted, textTransform:"uppercase", letterSpacing:"0.5px", marginBottom:4 }}>{label}</div>
              <div style={{ fontSize:22, fontWeight:800, color:c }}>{value}</div>
            </div>
          ))}
        </div>
        {/* Ingredient list */}
        <div>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:10 }}>
            <label style={{ fontSize:13, fontWeight:600, color:C.text }}>Recipe Ingredients</label>
            <button onClick={addRI} style={{ display:"flex", alignItems:"center", gap:4, background:C.primaryPale, border:"none", borderRadius:7, padding:"5px 11px", cursor:"pointer", color:C.primary, fontSize:13, fontWeight:500 }}>
              <Plus size={13}/>Add Row
            </button>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:7 }}>
            {f.ingredients.map((ri,i) => {
              const ing = ingMap[ri.ingredientId];
              const lineCost = ing ? ing.price*(parseFloat(ri.quantity)||0) : 0;
              return (
                <div key={i} style={{ display:"grid", gridTemplateColumns:"2fr 1fr auto auto", gap:8, alignItems:"center" }}>
                  <select value={ri.ingredientId} onChange={e=>setRI(i,"ingredientId",e.target.value)}
                    style={{ padding:"8px 10px", border:`1px solid ${C.border}`, borderRadius:8, fontFamily:FF, fontSize:13, color:C.text, background:"#fff", outline:"none" }}>
                    <option value="">— Select ingredient —</option>
                    {ingredients.map(x=><option key={x.id} value={x.id}>{x.name} ({x.unit}) — {fmt(x.price)}/{x.unit}</option>)}
                  </select>
                  <input type="number" value={ri.quantity} onChange={e=>setRI(i,"quantity",e.target.value)} placeholder="Qty" min="0" step="0.001"
                    style={{ padding:"8px 10px", border:`1px solid ${C.border}`, borderRadius:8, fontFamily:FF, fontSize:13, color:C.text, background:"#fff", outline:"none" }}/>
                  <span style={{ fontSize:12, color:C.muted, whiteSpace:"nowrap" }}>{ing?`${ing.unit}`:""}</span>
                  <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                    <span style={{ fontSize:12, color:C.primaryMid, fontWeight:600, minWidth:56 }}>{fmt(lineCost)}</span>
                    <button onClick={()=>delRI(i)} style={{ background:C.dangerPale, border:"none", borderRadius:6, padding:"6px", cursor:"pointer", color:C.danger, display:"flex" }}><X size={13}/></button>
                  </div>
                </div>
              );
            })}
            {f.ingredients.length===0 && <div style={{ textAlign:"center", padding:"18px", color:C.muted, fontSize:13, background:C.bg, borderRadius:9 }}>No ingredients added. Click "Add Row" to start.</div>}
          </div>
        </div>
        <div style={{ display:"flex", gap:10, justifyContent:"flex-end", paddingTop:4 }}>
          <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
          <Btn onClick={handleSave} icon={<Save size={15}/>}>Save Recipe</Btn>
        </div>
      </div>
    </Modal>
  );
}

function RecipesPage({ data, setData, username }) {
  const [search, setSearch] = useState("");
  const [catF, setCatF] = useState("All");
  const [modal, setModal] = useState(null);

  const cats = useMemo(() => ["All",...new Set(data.recipes.map(r=>r.category))], [data.recipes]);
  const filtered = useMemo(() => {
    let list = data.recipes;
    if (search) list = list.filter(r=>r.name.toLowerCase().includes(search.toLowerCase()));
    if (catF !== "All") list = list.filter(r=>r.category===catF);
    return list;
  }, [data.recipes, search, catF]);

  const persist = async (newData) => { setData(newData); await saveData(username, newData); };
  const handleSave = async (rec) => {
    const list = modal==="add" ? [...data.recipes,rec] : data.recipes.map(r=>r.id===rec.id?rec:r);
    await persist({ ...data, recipes:list });
    setModal(null);
  };
  const handleDelete = async (id) => { await persist({ ...data, recipes:data.recipes.filter(r=>r.id!==id) }); };

  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
        <div>
          <h2 style={{ margin:0, fontSize:19, fontWeight:700, color:C.text }}>Recipe Costing</h2>
          <p style={{ margin:"4px 0 0", color:C.muted, fontSize:13 }}>{data.recipes.length} recipes · Costs update automatically with ingredient prices</p>
        </div>
        <Btn onClick={()=>setModal("add")} icon={<Plus size={15}/>}>New Recipe</Btn>
      </div>
      <div style={{ display:"flex", gap:10, marginBottom:14, flexWrap:"wrap", alignItems:"center" }}>
        <div style={{ position:"relative", flex:1, minWidth:200 }}>
          <Search size={14} style={{ position:"absolute", left:10, top:"50%", transform:"translateY(-50%)", color:C.muted }}/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search recipes…"
            style={{ padding:"9px 12px 9px 30px", border:`1px solid ${C.border}`, borderRadius:8, fontFamily:FF, fontSize:13, color:C.text, background:"#fff", outline:"none", width:"100%", boxSizing:"border-box" }}/>
        </div>
        <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
          {cats.map(c=>(
            <button key={c} onClick={()=>setCatF(c)}
              style={{ padding:"7px 13px", borderRadius:8, border:`1px solid ${catF===c?C.primary:C.border}`, background:catF===c?C.primaryPale:"#fff", color:catF===c?C.primary:C.muted, fontFamily:FF, fontSize:12, fontWeight:catF===c?600:400, cursor:"pointer" }}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(280px, 1fr))", gap:14 }}>
        {filtered.map(recipe => {
          const cost = calcCost(recipe, data.ingredients);
          const fc = pct(cost, recipe.sellingPrice);
          const gp = recipe.sellingPrice - cost;
          const fcC = fc>35?C.danger:fc>30?C.warning:C.success;
          const fcBg = fc>35?C.dangerPale:fc>30?C.warningPale:C.successPale;
          return (
            <Card key={recipe.id} style={{ display:"flex", flexDirection:"column", gap:14 }}>
              <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:8 }}>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontWeight:700, fontSize:14, color:C.text, marginBottom:5, lineHeight:1.3 }}>{recipe.name}</div>
                  <Badge color="muted">{recipe.category}</Badge>
                </div>
                <div style={{ display:"flex", gap:4, flexShrink:0 }}>
                  <button onClick={()=>setModal(recipe)} style={{ background:C.bg, border:"none", borderRadius:6, padding:"5px 7px", cursor:"pointer", color:C.muted, display:"flex" }}><Edit2 size={13}/></button>
                  <button onClick={()=>handleDelete(recipe.id)} style={{ background:C.bg, border:"none", borderRadius:6, padding:"5px 7px", cursor:"pointer", color:C.danger, display:"flex" }}><Trash2 size={13}/></button>
                </div>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8 }}>
                {[
                  { label:"Cost",   value:fmt(cost), bg:C.bg, c:C.text },
                  { label:"FC%",    value:fPct(fc),  bg:fcBg, c:fcC },
                  { label:"Profit", value:fmt(gp),   bg:C.successPale, c:C.success },
                ].map(({ label, value, bg, c }) => (
                  <div key={label} style={{ textAlign:"center", background:bg, padding:"10px 6px", borderRadius:8 }}>
                    <div style={{ fontSize:10, color:c, marginBottom:3, textTransform:"uppercase", letterSpacing:"0.5px" }}>{label}</div>
                    <div style={{ fontSize:15, fontWeight:800, color:c }}>{value}</div>
                  </div>
                ))}
              </div>
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, color:C.muted, borderTop:`1px solid ${C.border}`, paddingTop:10 }}>
                <span>Selling: <strong style={{color:C.text}}>{fmt(recipe.sellingPrice)}</strong></span>
                <span>{recipe.ingredients?.length||0} ingredient{(recipe.ingredients?.length||0)!==1?"s":""}</span>
              </div>
            </Card>
          );
        })}
        {filtered.length===0 && <div style={{ gridColumn:"1/-1", textAlign:"center", padding:40, color:C.muted }}>No recipes found.</div>}
      </div>
      {modal && <RecipeModal recipe={modal==="add"?null:modal} ingredients={data.ingredients} onSave={handleSave} onClose={()=>setModal(null)}/>}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  PRICE TRACKING
// ══════════════════════════════════════════════════════════════
function PriceTrackingPage({ data }) {
  const [selId, setSelId] = useState(null);

  const allChanges = useMemo(() => {
    const out = [];
    data.ingredients.forEach(ing => {
      const hist = ing.priceHistory || [];
      for (let i=1; i<hist.length; i++) {
        const prev = hist[i-1], curr = hist[i];
        const chg = ((curr.price-prev.price)/prev.price)*100;
        out.push({ id:ing.id, name:ing.name, category:ing.category, unit:ing.unit, from:prev.price, to:curr.price, chg, date:curr.date, note:curr.note });
      }
    });
    return out.sort((a,b)=>b.date-a.date);
  }, [data.ingredients]);

  const selIng = selId ? data.ingredients.find(i=>i.id===selId) : null;
  const selChanges = allChanges.filter(c=>c.id===selId);
  const histData = selIng ? (selIng.priceHistory||[]).map(h=>({ date:fDateShort(h.date), price:h.price })) : [];

  const affectedRecipes = selId ? data.recipes.filter(r=>r.ingredients?.some(ri=>ri.ingredientId===selId)) : [];

  return (
    <div>
      <div style={{ marginBottom:20 }}>
        <h2 style={{ margin:0, fontSize:19, fontWeight:700, color:C.text }}>Price Tracking</h2>
        <p style={{ margin:"4px 0 0", color:C.muted, fontSize:13 }}>{allChanges.length} price change{allChanges.length!==1?"s":""} recorded · Click a change to view impact</p>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"2fr 3fr", gap:14 }}>
        {/* Log */}
        <Card style={{ padding:0 }}>
          <div style={{ padding:"14px 18px", borderBottom:`1px solid ${C.border}`, fontSize:14, fontWeight:600 }}>Change Log</div>
          <div style={{ maxHeight:520, overflowY:"auto" }}>
            {allChanges.length===0 && <div style={{ padding:24, textAlign:"center", color:C.muted, fontSize:13 }}>Update ingredient prices to see change history here.</div>}
            {allChanges.map((ch,i) => (
              <div key={i} onClick={()=>setSelId(selId===ch.id?null:ch.id)} style={{ padding:"12px 18px", borderBottom:`1px solid ${C.border}`, cursor:"pointer", background:selId===ch.id?C.primaryPale:"transparent", transition:"background 0.1s" }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                  <span style={{ fontWeight:700, fontSize:13, color:C.text }}>{ch.name}</span>
                  <div style={{ display:"flex", alignItems:"center", gap:3, fontSize:13, fontWeight:700, color:ch.chg>0?C.danger:C.success }}>
                    {ch.chg>0?<ArrowUp size={13}/>:<ArrowDown size={13}/>}{Math.abs(ch.chg).toFixed(1)}%
                  </div>
                </div>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, color:C.muted }}>
                  <span>{fmt(ch.from)} → <strong style={{color:C.text}}>{fmt(ch.to)}</strong>/{ch.unit}</span>
                  <span>{fDate(ch.date)}</span>
                </div>
                {ch.note && <div style={{ fontSize:11, color:C.muted, marginTop:3, fontStyle:"italic" }}>{ch.note}</div>}
              </div>
            ))}
          </div>
        </Card>
        {/* Detail */}
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          {selIng ? (
            <>
              <Card>
                <h3 style={{ margin:"0 0 14px", fontSize:14, fontWeight:700, color:C.text }}>{selIng.name} — Price History</h3>
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={histData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={C.border}/>
                    <XAxis dataKey="date" tick={{ fontSize:11, fill:C.muted }}/>
                    <YAxis tick={{ fontSize:11, fill:C.muted }} domain={['auto','auto']}/>
                    <Tooltip formatter={v=>[fmt(v),"Price"]} contentStyle={{ borderRadius:8, fontSize:12 }}/>
                    <Line type="monotone" dataKey="price" stroke={C.primary} strokeWidth={2.5} dot={{ r:5, fill:C.primary }}/>
                  </LineChart>
                </ResponsiveContainer>
              </Card>
              <Card>
                <h3 style={{ margin:"0 0 12px", fontSize:14, fontWeight:700, color:C.text }}>Impact on Recipes ({affectedRecipes.length})</h3>
                {affectedRecipes.length===0 ? (
                  <div style={{ color:C.muted, fontSize:13 }}>This ingredient is not used in any recipes.</div>
                ) : (
                  <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                    {affectedRecipes.map(r => {
                      const cost = calcCost(r, data.ingredients);
                      const fc = pct(cost, r.sellingPrice);
                      const gp = r.sellingPrice - cost;
                      const fcC = fc>35?C.danger:fc>30?C.warning:C.success;
                      return (
                        <div key={r.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 12px", background:C.bg, borderRadius:9 }}>
                          <div>
                            <div style={{ fontSize:13, fontWeight:600, color:C.text }}>{r.name}</div>
                            <div style={{ fontSize:11, color:C.muted }}>Total cost: {fmt(cost)}</div>
                          </div>
                          <div style={{ textAlign:"right" }}>
                            <div style={{ fontSize:13, fontWeight:700, color:fcC }}>FC: {fPct(fc)}</div>
                            <div style={{ fontSize:11, color:C.success }}>GP: {fmt(gp)}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            </>
          ) : (
            <Card style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:280 }}>
              <TrendingUp size={36} color={C.border}/>
              <p style={{ color:C.muted, fontSize:14, marginTop:14, textAlign:"center" }}>Select a price change from the log to view the ingredient's price history and its impact on recipe profitability.</p>
            </Card>
          )}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:12 }}>
            {[
              { label:"Total Changes", value:allChanges.length, c:C.text },
              { label:"Price Rises", value:allChanges.filter(c=>c.chg>0).length, c:C.danger },
              { label:"Price Falls", value:allChanges.filter(c=>c.chg<0).length, c:C.success },
            ].map(({ label, value, c }) => (
              <Card key={label} style={{ textAlign:"center", padding:14 }}>
                <div style={{ fontSize:10, color:C.muted, textTransform:"uppercase", letterSpacing:"0.5px" }}>{label}</div>
                <div style={{ fontSize:24, fontWeight:800, color:c, marginTop:4 }}>{value}</div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  REPORTS
// ══════════════════════════════════════════════════════════════
const classMap = {
  Star:       { bg:"#FFFBEB", tx:"#B45309", desc:"High profit, high popularity" },
  Plowhorse:  { bg:C.infoPale, tx:C.info,   desc:"Low profit, high popularity" },
  Puzzle:     { bg:C.primaryPale, tx:C.primaryMid, desc:"High profit, low popularity" },
  Dog:        { bg:C.dangerPale, tx:C.danger, desc:"Low profit, low popularity" },
};

function ReportsPage({ data }) {
  const rows = useMemo(() => data.recipes.map(r => {
    const cost = calcCost(r, data.ingredients);
    const fc = pct(cost, r.sellingPrice);
    const gp = r.sellingPrice - cost;
    const gpm = pct(gp, r.sellingPrice);
    let cls = "Dog";
    if (fc<=30 && r.sellingPrice>=15) cls = "Star";
    else if (fc<=35 && gp>=8) cls = "Plowhorse";
    else if (fc<=30) cls = "Puzzle";
    return { ...r, cost, fc, gp, gpm, cls };
  }), [data]);

  const barData = useMemo(() => rows.map(r => ({
    name: r.name.length>15 ? r.name.slice(0,13)+"…" : r.name,
    "FC%": parseFloat(r.fc.toFixed(1)),
    "GP%": parseFloat(r.gpm.toFixed(1)),
  })), [rows]);

  const totalCost = rows.reduce((a,r)=>a+r.cost,0);
  const totalRev  = rows.reduce((a,r)=>a+r.sellingPrice,0);
  const avgFc     = rows.length ? rows.reduce((a,r)=>a+r.fc,0)/rows.length : 0;
  const avgGpm    = rows.length ? rows.reduce((a,r)=>a+r.gpm,0)/rows.length : 0;

  return (
    <div>
      <div style={{ marginBottom:20 }}>
        <h2 style={{ margin:0, fontSize:19, fontWeight:700, color:C.text }}>Reports & Analysis</h2>
        <p style={{ margin:"4px 0 0", color:C.muted, fontSize:13 }}>Menu engineering matrix · Profitability analysis</p>
      </div>
      {/* Summary KPIs */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(170px, 1fr))", gap:14, marginBottom:18 }}>
        {[
          { label:"Avg. Food Cost %", value:fPct(avgFc),     c:avgFc>35?C.danger:C.success },
          { label:"Avg. GP Margin",   value:fPct(avgGpm),    c:C.primary },
          { label:"Total Recipes",    value:rows.length,      c:C.text },
          { label:"Stars ⭐",          value:rows.filter(r=>r.cls==="Star").length, c:"#B45309" },
        ].map(({ label, value, c }) => (
          <Card key={label} style={{ textAlign:"center", padding:16 }}>
            <div style={{ fontSize:11, color:C.muted, textTransform:"uppercase", letterSpacing:"0.5px", marginBottom:4 }}>{label}</div>
            <div style={{ fontSize:26, fontWeight:800, color:c }}>{value}</div>
          </Card>
        ))}
      </div>
      {/* Bar chart */}
      <Card style={{ marginBottom:18 }}>
        <h3 style={{ margin:"0 0 16px", fontSize:14, fontWeight:600 }}>Food Cost % vs. Gross Profit % per Recipe</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={barData} margin={{ left:-10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border}/>
            <XAxis dataKey="name" tick={{ fontSize:11, fill:C.muted }}/>
            <YAxis tick={{ fontSize:11, fill:C.muted }} unit="%"/>
            <Tooltip contentStyle={{ borderRadius:8, fontSize:12 }} formatter={v=>[`${v}%`]}/>
            <Bar dataKey="FC%" fill="#EF4444" radius={[4,4,0,0]}/>
            <Bar dataKey="GP%" fill={C.primary} radius={[4,4,0,0]}/>
          </BarChart>
        </ResponsiveContainer>
        <div style={{ display:"flex", gap:16, marginTop:8, fontSize:11, color:C.muted }}>
          <span style={{ display:"flex", alignItems:"center", gap:4 }}><span style={{ width:10,height:10,background:"#EF4444",borderRadius:2,display:"inline-block" }}/>Food Cost %</span>
          <span style={{ display:"flex", alignItems:"center", gap:4 }}><span style={{ width:10,height:10,background:C.primary,borderRadius:2,display:"inline-block" }}/>Gross Profit %</span>
        </div>
      </Card>
      {/* Menu Engineering Table */}
      <Card style={{ padding:0 }}>
        <div style={{ padding:"14px 18px", borderBottom:`1px solid ${C.border}`, display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:8 }}>
          <span style={{ fontSize:14, fontWeight:700 }}>Menu Engineering Matrix</span>
          <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
            {Object.entries(classMap).map(([k,v])=>(
              <span key={k} style={{ background:v.bg, color:v.tx, padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:600 }}>{k}</span>
            ))}
          </div>
        </div>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13, minWidth:720 }}>
            <thead style={{ background:C.bg }}>
              <tr>
                {["Recipe","Category","Selling Price","Ingredient Cost","Food Cost %","Gross Profit","GP Margin","Classification"].map(h=>(
                  <th key={h} style={{ textAlign:"left", padding:"10px 14px", color:C.muted, fontWeight:500, fontSize:11, textTransform:"uppercase", letterSpacing:"0.4px", whiteSpace:"nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(r => {
                const cc = classMap[r.cls];
                const fcC = r.fc>35?C.danger:r.fc>30?C.warning:C.success;
                return (
                  <tr key={r.id} style={{ borderTop:`1px solid ${C.border}` }}>
                    <td style={{ padding:"11px 14px", fontWeight:700, color:C.text }}>{r.name}</td>
                    <td style={{ padding:"11px 14px" }}><Badge color="muted">{r.category}</Badge></td>
                    <td style={{ padding:"11px 14px", fontWeight:600 }}>{fmt(r.sellingPrice)}</td>
                    <td style={{ padding:"11px 14px", color:C.muted }}>{fmt(r.cost)}</td>
                    <td style={{ padding:"11px 14px" }}><span style={{ color:fcC, fontWeight:700 }}>{fPct(r.fc)}</span></td>
                    <td style={{ padding:"11px 14px", color:C.success, fontWeight:600 }}>{fmt(r.gp)}</td>
                    <td style={{ padding:"11px 14px" }}><span style={{ color:C.primary, fontWeight:600 }}>{fPct(r.gpm)}</span></td>
                    <td style={{ padding:"11px 14px" }}><span style={{ background:cc.bg, color:cc.tx, padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700 }}>{r.cls}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  MAIN APP
// ══════════════════════════════════════════════════════════════
function MainApp({ user, onLogout }) {
  const [view, setView] = useState("dashboard");
  const [data, setData] = useState(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    (async () => {
      let d = await getData(user.username);
      if (!d) { d = makeSeed(); await saveData(user.username, d); }
      setData(d);
    })();
  }, [user.username]);

  if (!data) return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:FF, color:C.muted, background:C.bg, flexDirection:"column", gap:12 }}>
      <div style={{ fontSize:28 }}>🍽️</div>
      <div>Loading your workspace…</div>
    </div>
  );

  const titles = { dashboard:"Dashboard", ingredients:"Ingredient Management", recipes:"Recipe Costing", pricing:"Price Tracking", reports:"Reports & Analysis" };

  return (
    <div style={{ display:"flex", height:"100vh", fontFamily:FF, background:C.bg, overflow:"hidden" }}>
      <Sidebar user={user} view={view} setView={setView} onLogout={onLogout} collapsed={collapsed}/>
      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden", minWidth:0 }}>
        {/* Topbar */}
        <div style={{ background:C.surface, borderBottom:`1px solid ${C.border}`, padding:"0 22px", height:54, display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <button onClick={()=>setCollapsed(c=>!c)} style={{ background:"none", border:"none", cursor:"pointer", color:C.muted, display:"flex", padding:6, borderRadius:7 }}>
              <Menu size={17}/>
            </button>
            <span style={{ fontSize:15, fontWeight:700, color:C.text }}>{titles[view]}</span>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:12, fontSize:13, color:C.muted }}>
            <Bell size={15}/>
            <div style={{ width:1, height:18, background:C.border }}/>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <div style={{ width:30, height:30, borderRadius:"50%", background:C.primaryPale, display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:700, color:C.primary }}>
                {user.name[0].toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize:13, fontWeight:600, color:C.text, lineHeight:1.2 }}>{user.name}</div>
                <div style={{ fontSize:11, color:C.muted }}>{user.role}</div>
              </div>
            </div>
          </div>
        </div>
        {/* Content */}
        <div style={{ flex:1, overflowY:"auto", padding:22 }}>
          {view==="dashboard"   && <Dashboard          data={data} user={user}/>}
          {view==="ingredients" && <IngredientsPage    data={data} setData={setData} username={user.username}/>}
          {view==="recipes"     && <RecipesPage        data={data} setData={setData} username={user.username}/>}
          {view==="pricing"     && <PriceTrackingPage  data={data}/>}
          {view==="reports"     && <ReportsPage        data={data}/>}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  ROOT
// ══════════════════════════════════════════════════════════════
export default function App() {
  const [user, setUser] = useState(null);
  return user
    ? <MainApp user={user} onLogout={() => setUser(null)}/>
    : <AuthPage onLogin={setUser}/>;
}
