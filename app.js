// GossApp PWA — React 18, localStorage persistence
const { useState, useEffect, useRef, useCallback } = React;

// ─── Storage ─────────────────────────────────────────────────────────────────
const store = {
  get: (k, fb = null) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

// ─── Constants ───────────────────────────────────────────────────────────────
const COLORS = {
  comidas:'#FF8C42', ejercicio:'#39FF6A', aseo:'#47C8FF',
  lectura:'#D47AFF', trabajo:'#E8FF47', beisbol:'#FF3D5A',
  entrenamientos:'#39FF6A', estudio:'#FFD447',
};
const EVENT_COLORS = { partido:'#FF3D5A', concierto:'#D47AFF', reunion:'#E8FF47', viaje:'#47C8FF', social:'#FF8C42', medico:'#39FF6A', otro:'#8888AA' };
const DAYS = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
const MONTHS = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
const CATS = ['comidas','ejercicio','aseo','lectura','trabajo','beisbol','entrenamientos','estudio'];
const EMOJIS = ['🌅','🍽️','🌙','💪','🏃','🚿','📚','💼','🎓','⚾','🏋️','🧘','🎯','🎸','🥗','☕','🎵','🏥'];
const DEFAULT_HABITS = [
  { id:'1', name:'Primera comida', category:'comidas', time:'13:00', emoji:'🌅', days:[0,1,2,3,4,5,6] },
  { id:'2', name:'Comida fuerte',  category:'comidas', time:'16:00', emoji:'🍽️', days:[0,1,2,3,4,5,6] },
  { id:'3', name:'Última comida',  category:'comidas', time:'20:00', emoji:'🌙', days:[0,1,2,3,4,5,6] },
  { id:'4', name:'Entrenamiento',  category:'entrenamientos', time:'07:00', emoji:'🏋️', days:[1,3,5] },
  { id:'5', name:'Cardio',         category:'ejercicio', time:'07:30', emoji:'🏃', days:[1,2,3,4,5] },
  { id:'6', name:'Aseo matutino',  category:'aseo', time:'08:00', emoji:'🚿', days:[0,1,2,3,4,5,6] },
  { id:'7', name:'Lectura',        category:'lectura', time:'21:30', emoji:'📚', days:[0,1,2,3,4,5,6] },
  { id:'8', name:'Trabajo',        category:'trabajo', time:'09:00', emoji:'💼', days:[1,2,3,4,5] },
  { id:'9', name:'Estudio',        category:'estudio', time:'19:00', emoji:'🎓', days:[1,2,3,4,5] },
  { id:'10',name:'Béisbol',        category:'beisbol', time:'10:00', emoji:'⚾', days:[0,6] },
];
const FOOD_TYPES = [
  { key:'primera', label:'Primera comida', emoji:'🌅', kcal:500 },
  { key:'colacion', label:'Colación', emoji:'🍎', kcal:150 },
  { key:'comida', label:'Comida fuerte', emoji:'🍽️', kcal:600 },
  { key:'ultima', label:'Última comida', emoji:'🌙', kcal:400 },
  { key:'snack', label:'Snack', emoji:'🍿', kcal:200 },
];
const EX_GROUPS = [
  { key:'pecho', label:'Pecho', emoji:'💪', exs:[{n:'Press banca',s:4,r:10},{n:'Press inclinado',s:3,r:12},{n:'Fondos',s:3,r:15}] },
  { key:'espalda', label:'Espalda', emoji:'🏋️', exs:[{n:'Dominadas',s:4,r:8},{n:'Remo barra',s:4,r:10},{n:'Jalón',s:3,r:12}] },
  { key:'piernas', label:'Piernas', emoji:'🦵', exs:[{n:'Sentadilla',s:4,r:12},{n:'Prensa',s:3,r:15},{n:'Extensión',s:3,r:15}] },
  { key:'hombros', label:'Hombros', emoji:'🤸', exs:[{n:'Press militar',s:4,r:10},{n:'Laterales',s:3,r:15},{n:'Pájaros',s:3,r:15}] },
  { key:'brazos', label:'Brazos', emoji:'💪', exs:[{n:'Curl bíceps',s:3,r:12},{n:'Martillo',s:3,r:12},{n:'Tríceps',s:3,r:15}] },
  { key:'core', label:'Core', emoji:'🧘', exs:[{n:'Plancha',s:3,r:'60s'},{n:'Abdominales',s:3,r:20},{n:'Bicicleta',s:3,r:20}] },
  { key:'cardio', label:'Cardio', emoji:'🏃', exs:[{n:'Trote',s:1,r:'20min'},{n:'Cuerda',s:5,r:'3min'},{n:'Burpees',s:4,r:15}] },
  { key:'beisbol', label:'Béisbol', emoji:'⚾', exs:[{n:'Tiros cajón',s:5,r:10},{n:'Bateo tee',s:4,r:20},{n:'Recepción',s:3,r:15}] },
];
const EVENT_CATS = [
  { key:'partido', label:'Partido', emoji:'⚾' }, { key:'concierto', label:'Concierto', emoji:'🎸' },
  { key:'reunion', label:'Reunión', emoji:'💼' }, { key:'viaje', label:'Viaje', emoji:'✈️' },
  { key:'social', label:'Social', emoji:'🍻' }, { key:'medico', label:'Médico', emoji:'🏥' },
  { key:'otro', label:'Otro', emoji:'📌' },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────
const todayStr = () => new Date().toISOString().split('T')[0];
const fmt = n => new Intl.NumberFormat('es-MX', { style:'currency', currency:'MXN', maximumFractionDigits:0 }).format(n||0);
const isValidTime = t => { if (!t?.match(/^\d{1,2}:\d{2}$/)) return false; const [h,m]=t.split(':').map(Number); return h>=0&&h<=23&&m>=0&&m<=59; };
const parseDate = iso => { if (!iso) return ''; const d = new Date(iso); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
const daysUntil = dateStr => { if (!dateStr) return 0; const [y,m,d]=dateStr.split('-').map(Number); const t=new Date(y,m-1,d); const now=new Date(); now.setHours(0,0,0,0); return Math.round((t-now)/86400000); };

const getFastState = () => {
  const now = new Date(); const h = now.getHours(); const m = now.getMinutes();
  const mins = h * 60 + m;
  const winStart = 13 * 60; // 1 PM
  const winEnd = 21 * 60;   // 9 PM
  const inWin = mins >= winStart && mins < winEnd;
  if (inWin) {
    const left = winEnd - mins; const hh = Math.floor(left/60); const mm = left%60;
    return { fasting:false, label:'VENTANA ABIERTA', timeLeft:`${hh}h ${mm}m restantes`, next:'Última comida a las 9:00 PM', progress:(mins-winStart)/(8*60), color:'#39FF6A' };
  } else {
    let left = mins >= winEnd ? (24*60-mins)+winStart : winStart-mins;
    const hh = Math.floor(left/60); const mm = left%60;
    const elapsed = (16*60)-left;
    return { fasting:true, label:'EN AYUNO', timeLeft:`${hh}h ${mm}m para comer`, next:'Primera comida a la 1:00 PM', progress:Math.max(0,elapsed/(16*60)), color:'#FF8C42' };
  }
};

// ─── App ──────────────────────────────────────────────────────────────────────
function App() {
  const [tab, setTab] = useState('inicio');
  const TABS = [
    { id:'inicio', label:'Inicio', icon:'⬡' }, { id:'habitos', label:'Hábitos', icon:'✓' },
    { id:'agenda', label:'Agenda', icon:'◉' }, { id:'finanzas', label:'Finanzas', icon:'$' },
    { id:'peso', label:'Peso', icon:'◈' },
  ];
  return (
    <div id="root-inner" style={{display:'flex',flexDirection:'column',height:'100%'}}>
      <div className="screen">
        {tab==='inicio' && <HomeScreen goTo={setTab} />}
        {tab==='habitos' && <HabitsScreen />}
        {tab==='agenda' && <AgendaScreen />}
        {tab==='finanzas' && <FinanzasScreen />}
        {tab==='peso' && <PesoScreen />}
      </div>
      <nav className="tabbar">
        {TABS.map(t => (
          <button key={t.id} className={`tab-btn ${tab===t.id?'active':''}`} onClick={() => setTab(t.id)}>
            <span className="tab-icon">{t.icon}</span>
            <span className="tab-label">{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

// ─── HOME ─────────────────────────────────────────────────────────────────────
function HomeScreen({ goTo }) {
  const [habits] = useState(() => store.get('habits', DEFAULT_HABITS));
  const [comps] = useState(() => store.get('completions', {}));
  const [balance] = useState(() => store.get('balance', 0));
  const [weight] = useState(() => store.get('weight_logs', []));
  const [goal] = useState(() => store.get('weight_goal', null));
  const [fast] = useState(getFastState);
  const now = new Date();
  const dow = now.getDay();
  const todayComps = comps[todayStr()] || {};
  const todayHabits = habits.filter(h => h.days.includes(dow));
  const done = todayHabits.filter(h => todayComps[h.id]).length;
  const pct = todayHabits.length > 0 ? done / todayHabits.length : 0;
  const curW = weight.length > 0 ? weight[weight.length-1].kg : null;
  const MOTIVATIONS = ['El que se prepara, no improvisa. ⚾','Disciplina hoy, victoria mañana.','Un día a la vez, un hábito a la vez.','Los campeones hacen lo que otros no quieren.','Pequeñas victorias diarias = grandes resultados.'];
  const mot = MOTIVATIONS[now.getDate() % MOTIVATIONS.length];
  const dateLabel = now.toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long'});

  return (
    <div className="fade-up">
      <div className="page-header">
        <div className="row-between">
          <div><div className="page-sub">{dateLabel}</div><div className="page-title" style={{fontSize:22}}>Buenos días, Goss</div></div>
          <div style={{width:44,height:44,borderRadius:8,background:'var(--accent)',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'Oswald',fontSize:26,color:'var(--text-inv)',fontWeight:700}}>G</div>
        </div>
        <div style={{marginTop:12,background:'var(--accent-bg)',borderLeft:'3px solid var(--accent)',padding:'8px 12px',borderRadius:4,fontStyle:'italic',fontSize:13,color:'var(--accent)'}}>"{mot}"</div>
      </div>

      <div className="section">
        {/* Habits card */}
        <div className="card accent" style={{cursor:'pointer'}} onClick={() => goTo('habitos')}>
          <div className="row-between" style={{marginBottom:12}}>
            <div><div className="label" style={{marginTop:0}}>HÁBITOS HOY</div><div style={{fontFamily:'Oswald',fontSize:48,color:'var(--accent)',lineHeight:1}}>{done}<span style={{fontSize:28,color:'var(--text3)'}}>/{todayHabits.length}</span></div></div>
            <div style={{width:56,height:56,borderRadius:'50%',border:'3px solid var(--accent)',display:'flex',alignItems:'center',justifyContent:'center',background:'var(--accent-bg)',fontFamily:'Oswald',fontSize:14,color:'var(--accent)'}}>{Math.round(pct*100)}%</div>
          </div>
          <div className="progress-track"><div className="progress-fill" style={{width:`${pct*100}%`}} /></div>
          {done===todayHabits.length && todayHabits.length > 0 && (
            <div style={{marginTop:10,padding:8,background:'rgba(57,255,106,0.1)',borderRadius:6,textAlign:'center',fontSize:13,color:'var(--success)',fontWeight:600}}>🏆 ¡Todos completados!</div>
          )}
        </div>

        {/* Fasting mini */}
        <div className="card" style={{borderColor:fast.color+'50',marginBottom:10}}>
          <div className="row-between">
            <div className="row">
              <div style={{width:10,height:10,borderRadius:'50%',background:fast.color}} />
              <div><div style={{fontFamily:'Oswald',fontSize:13,letterSpacing:1,color:fast.color}}>{fast.label}</div><div style={{fontSize:10,color:'var(--text3)',marginTop:1}}>16:8 · {fast.next}</div></div>
            </div>
            <div style={{fontFamily:'Oswald',fontSize:15,color:fast.color}}>{fast.timeLeft}</div>
          </div>
        </div>

        {/* Finance + Weight */}
        <div className="summary-row">
          <div className="summary-card" style={{cursor:'pointer'}} onClick={() => goTo('finanzas')}>
            <div className="summary-label">SALDO</div>
            <div className="summary-val" style={{color:balance>=0?'var(--accent)':'var(--danger)'}}>{fmt(balance)}</div>
          </div>
          <div className="summary-card" style={{cursor:'pointer'}} onClick={() => goTo('peso')}>
            <div className="summary-label">PESO</div>
            <div className="summary-val" style={{color:'var(--info)'}}>{curW ? `${curW} kg` : '—'}</div>
            {goal && <div style={{fontSize:10,color:'var(--text3)',marginTop:2}}>Meta: {goal.target} kg</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── HABITS ───────────────────────────────────────────────────────────────────
function HabitsScreen() {
  const [habits, setHabits] = useState(() => { const h = store.get('habits', DEFAULT_HABITS); return h.length ? h : DEFAULT_HABITS; });
  const [comps, setComps] = useState(() => store.get('completions', {}));
  const [tab, setTab] = useState('hoy');
  const [fast, setFast] = useState(getFastState);
  const [showCheckin, setShowCheckin] = useState(false);
  const [showExercise, setShowExercise] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [checkinH, setCheckinH] = useState(null);
  const [foodType, setFoodType] = useState(FOOD_TYPES[0]);
  const [foodKcal, setFoodKcal] = useState('');
  const [checkinNote, setCheckinNote] = useState('');
  const [exGroup, setExGroup] = useState(EX_GROUPS[0]);
  const [exSets, setExSets] = useState([]);
  const [form, setForm] = useState({ name:'', category:'ejercicio', time:'07:00', emoji:'💪', days:[1,2,3,4,5] });
  const [timeErr, setTimeErr] = useState('');

  useEffect(() => { const t = setInterval(() => setFast(getFastState()), 60000); return () => clearInterval(t); }, []);

  const dow = new Date().getDay();
  const today = todayStr();
  const todayComps = comps[today] || {};
  const todayH = habits.filter(h => h.days.includes(dow)).sort((a,b) => a.time.localeCompare(b.time));
  const done = todayH.filter(h => todayComps[h.id]).length;
  const pct = todayH.length > 0 ? done / todayH.length : 0;
  const todayKcal = Object.values(todayComps).filter(c=>c?.note?.includes('kcal')).reduce((s,c)=>{const m=c.note.match(/(\d+)\s*kcal/);return s+(m?parseInt(m[1]):0);},0);

  const saveHabits = h => { setHabits(h); store.set('habits', h); };
  const saveComps = c => { setComps({...c}); store.set('completions', c); };

  const toggle = (hid) => {
    const c = store.get('completions', {});
    if (!c[today]) c[today] = {};
    if (c[today][hid]) delete c[today][hid];
    else c[today][hid] = { completedAt: new Date().toISOString(), note:'' };
    saveComps(c);
  };

  const openCheckin = (h) => {
    if (todayComps[h.id]) { toggle(h.id); return; }
    setCheckinH(h); setCheckinNote(''); setFoodKcal('');
    if (h.category === 'comidas') {
      if (fast.fasting) {
        if (!confirm('⚠️ Estás en ayuno. Tu ventana abre a la 1:00 PM.\n¿Registrar de todos modos?')) return;
      }
      setFoodType(FOOD_TYPES[0]);
      setShowCheckin(true);
    } else if (h.category === 'ejercicio' || h.category === 'entrenamientos') {
      setExGroup(EX_GROUPS[0]);
      setExSets(EX_GROUPS[0].exs.map(e => ({ ...e, done: false })));
      setShowExercise(true);
    } else {
      setShowCheckin(true);
    }
  };

  const confirmCheckin = () => {
    const c = store.get('completions', {});
    if (!c[today]) c[today] = {};
    let note = checkinNote;
    if (checkinH.category === 'comidas') note = `${foodType.emoji} ${foodType.label} · ${foodKcal||foodType.kcal} kcal`;
    c[today][checkinH.id] = { completedAt: new Date().toISOString(), note };
    saveComps(c);
    setShowCheckin(false);
  };

  const confirmExercise = () => {
    const c = store.get('completions', {});
    if (!c[today]) c[today] = {};
    const doneEx = exSets.filter(e=>e.done).length;
    c[today][checkinH.id] = { completedAt: new Date().toISOString(), note: `${exGroup.emoji} ${exGroup.label} · ${doneEx}/${exSets.length} ejercicios` };
    saveComps(c);
    setShowExercise(false);
  };

  const openAdd = () => { setEditing(null); setForm({ name:'', category:'ejercicio', time:'07:00', emoji:'💪', days:[1,2,3,4,5] }); setTimeErr(''); setShowForm(true); };
  const openEdit = (h) => { setEditing(h); setForm({...h}); setTimeErr(''); setShowForm(true); };

  const handleSave = () => {
    if (!form.name.trim()) { alert('Escribe el nombre'); return; }
    if (!isValidTime(form.time)) { alert('Hora inválida. Usa HH:MM (ej: 13:00)'); return; }
    if (!form.days.length) { alert('Selecciona al menos un día'); return; }
    let updated;
    if (editing) updated = habits.map(h => h.id===editing.id ? {...form,id:editing.id} : h);
    else updated = [...habits, {...form, id: Date.now().toString()}];
    saveHabits(updated);
    setShowForm(false);
  };

  const handleDelete = (h) => { if (!confirm(`¿Eliminar "${h.name}"?`)) return; saveHabits(habits.filter(x=>x.id!==h.id)); };
  const toggleDay = d => setForm(f => ({ ...f, days: f.days.includes(d) ? f.days.filter(x=>x!==d) : [...f.days,d] }));

  const dateLabel = new Date().toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long'});

  return (
    <div className="fade-up">
      <div className="page-header">
        <div className="page-sub">{dateLabel}</div>
        <div className="page-title">HÁBITOS</div>
        <div className="row-between" style={{marginTop:8,marginBottom:6}}>
          <span style={{fontSize:13,color:'var(--text2)'}}>{done}/{todayH.length} completados</span>
          <span style={{fontFamily:'Oswald',fontSize:14,color:'var(--accent)',letterSpacing:1}}>{Math.round(pct*100)}%</span>
        </div>
        <div className="progress-track" style={{height:8}}><div className="progress-fill" style={{width:`${pct*100}%`,height:8}} /></div>
      </div>

      {/* Fasting */}
      <div className="fast-card" style={{borderColor:fast.color}}>
        <div>
          <div className="fast-label" style={{color:fast.color}}>{fast.label}</div>
          <div style={{fontSize:10,color:'var(--text3)',marginTop:2}}>16:8 · {fast.next}</div>
        </div>
        <div style={{textAlign:'right'}}>
          <div className="fast-time" style={{color:fast.color}}>{fast.timeLeft}</div>
        </div>
      </div>
      <div className="fast-bar-wrap">
        <div className="fast-bar"><div className="fast-bar-fill" style={{width:`${fast.progress*100}%`,background:fast.color}} /></div>
        <div className="fast-bar-labels"><span>9 PM</span><span style={{color:'var(--success)'}}>1 PM–9 PM</span><span>9 PM</span></div>
      </div>
      {todayKcal > 0 && <div className="kcal-bar">🔥 Calorías hoy: <strong style={{color:'var(--accent)'}}>{todayKcal} kcal</strong></div>}

      {/* Tabs */}
      <div className="tab-filters">
        <button className={`filter-btn ${tab==='hoy'?'active':''}`} onClick={() => setTab('hoy')}>HOY</button>
        <button className={`filter-btn ${tab==='todos'?'active':''}`} onClick={() => setTab('todos')}>TODOS</button>
        <button className="add-fab" onClick={openAdd}>+ NUEVO</button>
      </div>

      <div className="section">
        {tab === 'hoy' && (
          todayH.length === 0
            ? <div className="empty"><span className="empty-icon">📋</span><span className="empty-text">No hay hábitos para hoy</span></div>
            : todayH.map(h => {
                const isDone = !!todayComps[h.id];
                const meta = todayComps[h.id];
                const cc = COLORS[h.category] || '#E8FF47';
                return (
                  <div key={h.id} className={`habit-row ${isDone?'done':''}`} onClick={() => openCheckin(h)} onContextMenu={e=>{e.preventDefault();openEdit(h);}}>
                    <div className="habit-check" style={isDone?{background:cc,borderColor:cc}:{}}>{isDone?'✓':''}</div>
                    <span style={{fontSize:22}}>{h.emoji}</span>
                    <div className="habit-info">
                      <div className={`habit-name ${isDone?'done':''}`}>{h.name}</div>
                      <div className="habit-meta">
                        <span className="habit-time">{h.time}</span>
                        <span className={`pill cat-${h.category}`} style={{fontSize:9}}>{h.category}</span>
                      </div>
                      {isDone && meta?.note && <div className="habit-note">💬 {meta.note}</div>}
                      {isDone && meta?.completedAt && <div className="habit-done-time">✓ {new Date(meta.completedAt).toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'})}</div>}
                    </div>
                    {!isDone && <span style={{fontSize:22,color:'var(--text3)'}}>›</span>}
                  </div>
                );
              })
        )}
        {tab === 'todos' && (
          habits.length === 0
            ? <div className="empty"><span className="empty-icon">📋</span><span className="empty-text">Sin hábitos configurados</span></div>
            : habits.map(h => {
                const cc = COLORS[h.category] || '#E8FF47';
                return (
                  <div key={h.id} style={{display:'flex',alignItems:'center',gap:10,padding:'10px 0',borderBottom:'1px solid var(--border)'}}>
                    <span style={{fontSize:20}}>{h.emoji}</span>
                    <div style={{flex:1}}>
                      <div style={{fontSize:14,fontWeight:600,color:'var(--text)'}}>{h.name}</div>
                      <div style={{fontSize:12,color:'var(--text3)',marginTop:2}}>{h.time} · {h.category}</div>
                      <div style={{display:'flex',flexWrap:'wrap',gap:3,marginTop:4}}>
                        {DAYS.map((d,i) => <span key={i} style={{fontSize:9,padding:'2px 5px',borderRadius:'999px',border:'1px solid',borderColor:h.days.includes(i)?cc:'var(--border)',color:h.days.includes(i)?cc:'var(--text3)',background:h.days.includes(i)?cc+'20':'none'}}>{d}</span>)}
                      </div>
                    </div>
                    <button onClick={()=>openEdit(h)} style={{background:'none',border:'none',fontSize:16,cursor:'pointer'}}>✏️</button>
                    <button onClick={()=>handleDelete(h)} style={{background:'none',border:'none',fontSize:16,cursor:'pointer'}}>🗑️</button>
                  </div>
                );
              })
        )}
      </div>

      {/* Check-in modal */}
      {showCheckin && (
        <div className="modal-overlay" onClick={e=>{if(e.target===e.currentTarget)setShowCheckin(false)}}>
          <div className="modal-sheet">
            <div style={{textAlign:'center',fontSize:44,marginBottom:8}}>{checkinH?.emoji}</div>
            <div style={{textAlign:'center',fontFamily:'Oswald',fontSize:22,letterSpacing:1,color:'var(--text)',marginBottom:4}}>{checkinH?.name}</div>
            <div style={{textAlign:'center',fontSize:12,color:'var(--text3)',marginBottom:16}}>{new Date().toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'})}</div>
            {checkinH?.category === 'comidas' ? (
              <>
                <div className="label">Tipo de comida</div>
                <div className="chips" style={{marginBottom:8}}>
                  {FOOD_TYPES.map(ft => (
                    <button key={ft.key} className={`chip ${foodType.key===ft.key?'active':''}`} onClick={()=>{setFoodType(ft);setFoodKcal(String(ft.kcal))}}>
                      <span className="chip-emoji">{ft.emoji}</span><span className="chip-label">{ft.label}</span>
                    </button>
                  ))}
                </div>
                <div className="label">Calorías</div>
                <input className="input" type="number" value={foodKcal} onChange={e=>setFoodKcal(e.target.value)} placeholder={String(foodType.kcal)} />
                <div style={{fontSize:11,color:'var(--text3)',marginTop:4,marginBottom:8}}>Sugerido: {foodType.kcal} kcal · Total hoy: {todayKcal+parseInt(foodKcal||0)} kcal</div>
              </>
            ) : (
              <>
                <div className="label">Nota (opcional)</div>
                <textarea className="input" style={{height:70,resize:'none'}} value={checkinNote} onChange={e=>setCheckinNote(e.target.value)} placeholder="¿Cómo te fue?" />
              </>
            )}
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={()=>setShowCheckin(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={confirmCheckin}>✓ Completado</button>
            </div>
          </div>
        </div>
      )}

      {/* Exercise modal */}
      {showExercise && (
        <div className="modal-page">
          <div style={{fontFamily:'Oswald',fontSize:22,letterSpacing:2,textTransform:'uppercase',color:'var(--text)',marginBottom:16}}>💪 EJERCICIO HOY</div>
          <div className="label">Grupo muscular</div>
          <div className="chips" style={{marginBottom:12}}>
            {EX_GROUPS.map(eg => (
              <button key={eg.key} className={`chip ${exGroup.key===eg.key?'active':''}`} onClick={()=>{setExGroup(eg);setExSets(eg.exs.map(e=>({...e,done:false})))}}>
                <span className="chip-emoji">{eg.emoji}</span><span className="chip-label">{eg.label}</span>
              </button>
            ))}
          </div>
          <div className="label">Toca para completar</div>
          {exSets.map((ex,i) => (
            <div key={i} className={`habit-row ${ex.done?'done':''}`} onClick={()=>{const u=[...exSets];u[i]={...u[i],done:!u[i].done};setExSets(u);}}>
              <div className="habit-check" style={ex.done?{background:'var(--success)',borderColor:'var(--success)'}:{}}>{ex.done?'✓':''}</div>
              <div className="habit-info">
                <div className={`habit-name ${ex.done?'done':''}`}>{ex.n}</div>
                <div className="habit-time">{ex.s} series × {ex.r}</div>
              </div>
            </div>
          ))}
          <div style={{textAlign:'center',color:'var(--accent)',fontWeight:600,fontSize:13,margin:'12px 0'}}>{exSets.filter(e=>e.done).length}/{exSets.length} ejercicios</div>
          <div className="modal-actions">
            <button className="btn btn-outline" onClick={()=>setShowExercise(false)}>Cancelar</button>
            <button className="btn btn-primary" onClick={confirmExercise}>✓ Guardar sesión</button>
          </div>
        </div>
      )}

      {/* Add/Edit form */}
      {showForm && (
        <div className="modal-page">
          <div className="modal-title">{editing ? 'EDITAR HÁBITO' : 'NUEVO HÁBITO'}</div>
          <div className="label">Nombre</div>
          <input className="input" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="Ej: Primera comida" />
          <div className="label">Emoji</div>
          <div className="chips" style={{marginBottom:4}}>
            {EMOJIS.map(e => <button key={e} className={`chip ${form.emoji===e?'active':''}`} onClick={()=>setForm(f=>({...f,emoji:e}))} style={{minWidth:48,padding:'6px'}}><span style={{fontSize:22}}>{e}</span></button>)}
          </div>
          <div className="label">Categoría</div>
          <div className="chips" style={{marginBottom:4}}>
            {CATS.map(c => <button key={c} className={`chip ${form.category===c?'active':''}`} onClick={()=>setForm(f=>({...f,category:c}))} style={{minWidth:80}}><span className="chip-label" style={{fontSize:11}}>{c}</span></button>)}
          </div>
          <div className="label">Hora (HH:MM)</div>
          <input className={`input ${timeErr?'error':''}`} value={form.time} onChange={e=>{setForm(f=>({...f,time:e.target.value}));setTimeErr(isValidTime(e.target.value)||e.target.value.length<4?'':'Hora inválida. Ej: 13:00');}} placeholder="13:00" maxLength={5} />
          {timeErr && <div className="error-msg">{timeErr}</div>}
          <div style={{fontSize:11,color:'var(--text3)',marginTop:4}}>Formato 24h · 0-23 horas · 0-59 minutos</div>
          <div className="label">Días</div>
          <div className="days-grid">
            {DAYS.map((d,i) => <button key={i} className={`day-btn ${form.days.includes(i)?'active':''}`} onClick={()=>toggleDay(i)}>{d}</button>)}
          </div>
          <div className="modal-actions">
            <button className="btn btn-outline" onClick={()=>setShowForm(false)}>Cancelar</button>
            <button className="btn btn-primary" onClick={handleSave}>Guardar</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── AGENDA ───────────────────────────────────────────────────────────────────
function AgendaScreen() {
  const [events, setEvents] = useState(() => store.get('events', []));
  const [filter, setFilter] = useState('proximos');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title:'', category:'partido', emoji:'⚾', date:todayStr(), time:'', note:'' });

  const saveEvents = e => { setEvents([...e]); store.set('events', e); };
  const today = todayStr();
  const todayEvents = events.filter(e => e.date === today);
  const filtered = events.filter(e => filter==='proximos' ? e.date>=today : filter==='pasados' ? e.date<today : true).sort((a,b) => filter==='pasados' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date));

  const openAdd = () => { setEditing(null); setForm({ title:'', category:'partido', emoji:'⚾', date:todayStr(), time:'', note:'' }); setShowForm(true); };
  const openEdit = ev => { setEditing(ev); setForm({...ev}); setShowForm(true); };
  const handleSave = () => {
    if (!form.title.trim()) { alert('Escribe el nombre del evento'); return; }
    if (!form.date.match(/^\d{4}-\d{2}-\d{2}$/)) { alert('Formato de fecha: AAAA-MM-DD'); return; }
    let updated;
    if (editing) updated = events.map(e => e.id===editing.id ? {...form,id:editing.id} : e);
    else updated = [...events, {...form, id:Date.now().toString(), createdAt:new Date().toISOString()}];
    saveEvents(updated);
    setShowForm(false);
  };
  const handleDelete = ev => { if (!confirm(`¿Eliminar "${ev.title}"?`)) return; saveEvents(events.filter(e=>e.id!==ev.id)); };

  return (
    <div className="fade-up">
      <div className="page-header">
        <div className="page-title">AGENDA</div>
        {todayEvents.length > 0 && (
          <div style={{marginTop:10,background:'rgba(255,61,90,0.1)',borderLeft:'3px solid #FF3D5A',padding:'8px 12px',borderRadius:4}}>
            <div style={{fontSize:10,letterSpacing:2,color:'#FF3D5A',fontWeight:700,marginBottom:3}}>HOY</div>
            {todayEvents.map(ev => <div key={ev.id} style={{fontSize:14,fontWeight:600,color:'var(--text)'}}>{ev.emoji} {ev.title}{ev.time?` · ${ev.time}`:''}</div>)}
          </div>
        )}
      </div>

      <div className="tab-filters">
        {['proximos','pasados','todos'].map(f => <button key={f} className={`filter-btn ${filter===f?'active':''}`} onClick={()=>setFilter(f)}>{f==='proximos'?'PRÓXIMOS':f==='pasados'?'PASADOS':'TODOS'}</button>)}
        <button className="add-fab" onClick={openAdd}>+ EVENTO</button>
      </div>

      <div className="section">
        {filtered.length === 0
          ? <div className="empty"><span className="empty-icon">📅</span><span className="empty-text">Sin eventos{filter==='proximos'?' próximos':filter==='pasados'?' pasados':''}</span></div>
          : filtered.map(ev => {
              const du = daysUntil(ev.date);
              const color = EVENT_COLORS[ev.category] || '#8888AA';
              const isPast = ev.date < today;
              return (
                <div key={ev.id} className="event-card" style={{borderLeftColor:color,opacity:isPast?0.6:1}} onClick={()=>openEdit(ev)} onContextMenu={e=>{e.preventDefault();handleDelete(ev);}}>
                  <span style={{fontSize:28}}>{ev.emoji}</span>
                  <div className="event-info">
                    <div className="event-title">{ev.title}</div>
                    <div className="event-date" style={{textTransform:'capitalize'}}>{parseDate(ev.date)}{ev.time?` · ${ev.time}`:''}</div>
                    {ev.note && <div style={{fontSize:11,color:'var(--text3)',marginTop:2}}>{ev.note}</div>}
                  </div>
                  <div style={{textAlign:'right',flexShrink:0}}>
                    {ev.date===today ? <span className="days-badge" style={{background:color}}>HOY</span>
                    : isPast ? <span style={{fontSize:10,color:'var(--text3)'}}>pasado</span>
                    : <span className="days-badge" style={{background:color+'20',border:`1px solid ${color}`,color}}>{du===1?'mañana':`${du}d`}</span>}
                  </div>
                </div>
              );
            })
        }
      </div>

      {showForm && (
        <div className="modal-page">
          <div className="modal-title">{editing ? 'EDITAR EVENTO' : 'NUEVO EVENTO'}</div>
          <div className="label">Nombre</div>
          <input className="input" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} placeholder="Ej: Partido vs Diablos" />
          <div className="label">Tipo</div>
          <div className="chips" style={{marginBottom:4}}>
            {EVENT_CATS.map(c => <button key={c.key} className={`chip ${form.category===c.key?'active':''}`} onClick={()=>setForm(f=>({...f,category:c.key,emoji:c.emoji}))} style={{minWidth:72}}><span className="chip-emoji">{c.emoji}</span><span className="chip-label">{c.label}</span></button>)}
          </div>
          <div className="label">Fecha (AAAA-MM-DD)</div>
          <input className="input" value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))} placeholder="2026-06-15" />
          <div className="label">Hora (opcional)</div>
          <input className="input" value={form.time} onChange={e=>setForm(f=>({...f,time:e.target.value}))} placeholder="19:00" />
          <div className="label">Notas (opcional)</div>
          <textarea className="input" style={{height:70,resize:'none'}} value={form.note} onChange={e=>setForm(f=>({...f,note:e.target.value}))} placeholder="Detalles del evento..." />
          <div className="modal-actions">
            <button className="btn btn-outline" onClick={()=>setShowForm(false)}>Cancelar</button>
            <button className="btn btn-primary" onClick={handleSave}>Guardar</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── FINANZAS ─────────────────────────────────────────────────────────────────
function FinanzasScreen() {
  const [balance, setBalanceS] = useState(() => store.get('balance', 0));
  const [expenses, setExpenses] = useState(() => store.get('expenses', []));
  const [debts, setDebts] = useState(() => store.get('debts', []));
  const [incomes, setIncomes] = useState(() => store.get('incomes', []));
  const [tabF, setTabF] = useState('gastos');
  const [viewP, setViewP] = useState('semanal');
  const [showBalModal, setShowBalModal] = useState(false);
  const [showExpModal, setShowExpModal] = useState(false);
  const [showDebtModal, setShowDebtModal] = useState(false);
  const [showIncModal, setShowIncModal] = useState(false);
  const [balInput, setBalInput] = useState('');
  const [expForm, setExpForm] = useState({ amount:'', category:'💰 Otro', note:'' });
  const [debtForm, setDebtForm] = useState({ name:'', amount:'', dueDate:'', note:'' });
  const [incForm, setIncForm] = useState({ amount:'', note:'' });

  const EXP_CATS = ['🍔 Comida','🚗 Transporte','🏠 Hogar','💊 Salud','📱 Suscripciones','⚾ Deporte','📚 Educación','🎮 Entretenimiento','👕 Ropa','💡 Servicios','💰 Otro'];

  const saveBal = v => { setBalanceS(v); store.set('balance', v); };
  const saveExp = e => { setExpenses([...e]); store.set('expenses', e); };
  const saveDebts = d => { setDebts([...d]); store.set('debts', d); };
  const saveInc = i => { setIncomes([...i]); store.set('incomes', i); };

  const now = new Date();
  const startOfWeek = new Date(now); startOfWeek.setDate(now.getDate()-now.getDay()); startOfWeek.setHours(0,0,0,0);
  const filtered = expenses.filter(e => {
    const d = new Date(e.createdAt);
    if (viewP==='semanal') return d >= startOfWeek;
    return d.getMonth()===now.getMonth() && d.getFullYear()===now.getFullYear();
  });
  const totalSpent = filtered.reduce((s,e)=>s+parseFloat(e.amount||0),0);
  const pendingDebts = debts.filter(d=>!d.paid);
  const totalDebt = pendingDebts.reduce((s,d)=>s+parseFloat(d.amount||0),0);

  const handleSaveBal = () => { const v=parseFloat(balInput); if(isNaN(v)){alert('Número inválido');return;} saveBal(v); setShowBalModal(false); };
  const handleAddExp = () => {
    if(!expForm.amount||isNaN(parseFloat(expForm.amount))){alert('Monto inválido');return;}
    const updated = [{...expForm,id:Date.now().toString(),createdAt:new Date().toISOString()},...expenses];
    saveExp(updated); saveBal(balance-parseFloat(expForm.amount));
    setExpForm({amount:'',category:'💰 Otro',note:''}); setShowExpModal(false);
  };
  const handleDelExp = exp => { if(!confirm('¿Eliminar gasto?'))return; saveExp(expenses.filter(e=>e.id!==exp.id)); saveBal(balance+parseFloat(exp.amount)); };
  const handleAddDebt = () => {
    if(!debtForm.name||!debtForm.amount){alert('Llena nombre y monto');return;}
    const updated=[{...debtForm,id:Date.now().toString(),createdAt:new Date().toISOString(),paid:false},...debts];
    saveDebts(updated); setDebtForm({name:'',amount:'',dueDate:'',note:''}); setShowDebtModal(false);
  };
  const handleToggleDebt = d => saveDebts(debts.map(x=>x.id===d.id?{...x,paid:!x.paid}:x));
  const handleDelDebt = d => { if(!confirm(`¿Eliminar "${d.name}"?`))return; saveDebts(debts.filter(x=>x.id!==d.id)); };
  const handleAddInc = () => {
    if(!incForm.amount||isNaN(parseFloat(incForm.amount))){alert('Monto inválido');return;}
    const updated=[{...incForm,id:Date.now().toString(),createdAt:new Date().toISOString()},...incomes];
    saveInc(updated); saveBal(balance+parseFloat(incForm.amount));
    setIncForm({amount:'',note:''}); setShowIncModal(false);
  };
  const handleDelInc = inc => { if(!confirm('¿Eliminar ingreso?'))return; saveInc(incomes.filter(i=>i.id!==inc.id)); saveBal(balance-parseFloat(inc.amount)); };

  return (
    <div className="fade-up">
      <div className="page-header">
        <div className="page-title">FINANZAS</div>
        <div className="balance-card" style={{marginTop:12}}>
          <div className="balance-label">SALDO DISPONIBLE</div>
          <div className="balance-amount" style={{color:balance>=0?'var(--accent)':'var(--danger)'}}>{fmt(balance)}</div>
          <button className="btn btn-ghost btn-sm" onClick={()=>{setBalInput(String(balance));setShowBalModal(true);}}>ACTUALIZAR SALDO</button>
        </div>
        <div className="summary-row">
          <div className="summary-card"><div className="summary-label">GASTADO</div><div className="summary-val" style={{color:'var(--danger)'}}>{fmt(totalSpent)}</div></div>
          <div className="summary-card"><div className="summary-label">POR PAGAR</div><div className="summary-val" style={{color:'var(--warning)'}}>{fmt(totalDebt)}</div></div>
        </div>
      </div>

      <div style={{display:'flex',gap:0,margin:'8px 16px 0',background:'var(--surface)',borderRadius:'var(--r-md)',border:'1px solid var(--border)',overflow:'hidden'}}>
        {['semanal','mensual'].map(v=><button key={v} onClick={()=>setViewP(v)} style={{flex:1,padding:'8px',background:viewP===v?'var(--accent-bg)':'none',border:'none',fontFamily:'Oswald',fontSize:12,letterSpacing:1,color:viewP===v?'var(--accent)':'var(--text3)',cursor:'pointer',textTransform:'uppercase'}}>{v}</button>)}
      </div>

      <div className="tab-filters">
        {['gastos','deudas','ingresos'].map(t=><button key={t} className={`filter-btn ${tabF===t?'active':''}`} onClick={()=>setTabF(t)}>{t.toUpperCase()}{t==='deudas'&&pendingDebts.length>0?` (${pendingDebts.length})`:''}</button>)}
        <button className="add-fab" onClick={()=>tabF==='gastos'?setShowExpModal(true):tabF==='deudas'?setShowDebtModal(true):setShowIncModal(true)}>
          +{tabF==='gastos'?' GASTO':tabF==='deudas'?' DEUDA':' INGRESO'}
        </button>
      </div>

      <div className="section">
        {tabF==='gastos' && (
          filtered.length===0
            ? <div className="empty"><span className="empty-icon">💸</span><span className="empty-text">Sin gastos en este período</span></div>
            : filtered.map(exp=>(
                <div key={exp.id} className="exp-row" onContextMenu={e=>{e.preventDefault();handleDelExp(exp);}}>
                  <span className="exp-emoji">{exp.category.split(' ')[0]}</span>
                  <div className="exp-info">
                    <div className="exp-name">{exp.category.split(' ').slice(1).join(' ')}</div>
                    {exp.note&&<div style={{fontSize:11,color:'var(--text2)'}}>{exp.note}</div>}
                    <div className="exp-date">{parseDate(exp.createdAt)}</div>
                  </div>
                  <div className="exp-amount" style={{color:'var(--danger)'}}>-{fmt(exp.amount)}</div>
                </div>
              ))
        )}
        {tabF==='deudas' && (
          debts.length===0
            ? <div className="empty"><span className="empty-icon">🤝</span><span className="empty-text">Sin deudas registradas</span></div>
            : debts.map(d=>(
                <div key={d.id} className="debt-row" style={{opacity:d.paid?0.5:1}}>
                  <div className={`debt-check ${d.paid?'paid':''}`} onClick={()=>handleToggleDebt(d)}>{d.paid?'✓':''}</div>
                  <div className="exp-info">
                    <div className="exp-name" style={d.paid?{textDecoration:'line-through',color:'var(--text3)'}:{}}>{d.name}</div>
                    {d.dueDate&&<div className="exp-date">Vence: {d.dueDate}</div>}
                    {d.note&&<div style={{fontSize:11,color:'var(--text2)'}}>{d.note}</div>}
                  </div>
                  <div style={{display:'flex',flexDirection:'column',alignItems:'flex-end',gap:4}}>
                    <div className="exp-amount" style={{color:'var(--warning)'}}>{fmt(d.amount)}</div>
                    <button onClick={()=>handleDelDebt(d)} style={{background:'none',border:'none',fontSize:12,color:'var(--text3)',cursor:'pointer'}}>✕</button>
                  </div>
                </div>
              ))
        )}
        {tabF==='ingresos' && (
          incomes.length===0
            ? <div className="empty"><span className="empty-icon">💵</span><span className="empty-text">Sin ingresos registrados</span></div>
            : incomes.map(inc=>(
                <div key={inc.id} className="exp-row" onContextMenu={e=>{e.preventDefault();handleDelInc(inc);}}>
                  <span className="exp-emoji">💵</span>
                  <div className="exp-info">
                    <div className="exp-name">{inc.note||'Ingreso'}</div>
                    <div className="exp-date">{parseDate(inc.createdAt)}</div>
                  </div>
                  <div className="exp-amount" style={{color:'var(--success)'}}>+{fmt(inc.amount)}</div>
                </div>
              ))
        )}
      </div>

      {/* Modals */}
      {showBalModal&&<div className="modal-overlay" onClick={e=>{if(e.target===e.currentTarget)setShowBalModal(false)}}><div className="modal-sheet"><div className="modal-title">ACTUALIZAR SALDO</div><div className="label">Saldo (MXN)</div><input className="input" type="number" value={balInput} onChange={e=>setBalInput(e.target.value)} placeholder="0" autoFocus /><div className="modal-actions"><button className="btn btn-outline" onClick={()=>setShowBalModal(false)}>Cancelar</button><button className="btn btn-primary" onClick={handleSaveBal}>Guardar</button></div></div></div>}

      {showExpModal&&<div className="modal-overlay" onClick={e=>{if(e.target===e.currentTarget)setShowExpModal(false)}}><div className="modal-sheet"><div className="modal-title">NUEVO GASTO</div><div className="label">Monto (MXN)</div><input className="input" type="number" value={expForm.amount} onChange={e=>setExpForm(f=>({...f,amount:e.target.value}))} placeholder="0" autoFocus /><div className="label">Categoría</div><div style={{maxHeight:160,overflowY:'auto',margin:'4px 0'}}>{EXP_CATS.map(c=><div key={c} onClick={()=>setExpForm(f=>({...f,category:c}))} style={{padding:'8px 12px',borderRadius:'var(--r-sm)',background:expForm.category===c?'var(--accent-bg)':'none',cursor:'pointer',fontSize:14,color:expForm.category===c?'var(--accent)':'var(--text2)'}}>{c}</div>)}</div><div className="label">Nota (opcional)</div><input className="input" value={expForm.note} onChange={e=>setExpForm(f=>({...f,note:e.target.value}))} placeholder="Ej: Tacos" /><div className="modal-actions"><button className="btn btn-outline" onClick={()=>setShowExpModal(false)}>Cancelar</button><button className="btn btn-primary" onClick={handleAddExp}>Registrar</button></div></div></div>}

      {showDebtModal&&<div className="modal-overlay" onClick={e=>{if(e.target===e.currentTarget)setShowDebtModal(false)}}><div className="modal-sheet"><div className="modal-title">NUEVA DEUDA</div><div className="label">¿A quién / Concepto?</div><input className="input" value={debtForm.name} onChange={e=>setDebtForm(f=>({...f,name:e.target.value}))} placeholder="Ej: Renta, tarjeta..." autoFocus /><div className="label">Monto (MXN)</div><input className="input" type="number" value={debtForm.amount} onChange={e=>setDebtForm(f=>({...f,amount:e.target.value}))} placeholder="0" /><div className="label">Fecha de pago (DD/MM/AAAA)</div><input className="input" value={debtForm.dueDate} onChange={e=>setDebtForm(f=>({...f,dueDate:e.target.value}))} placeholder="15/06/2026" /><div className="label">Nota (opcional)</div><input className="input" value={debtForm.note} onChange={e=>setDebtForm(f=>({...f,note:e.target.value}))} placeholder="Detalles..." /><div className="modal-actions"><button className="btn btn-outline" onClick={()=>setShowDebtModal(false)}>Cancelar</button><button className="btn btn-primary" onClick={handleAddDebt}>Agregar</button></div></div></div>}

      {showIncModal&&<div className="modal-overlay" onClick={e=>{if(e.target===e.currentTarget)setShowIncModal(false)}}><div className="modal-sheet"><div className="modal-title">REGISTRAR INGRESO</div><div className="label">Monto (MXN)</div><input className="input" type="number" value={incForm.amount} onChange={e=>setIncForm(f=>({...f,amount:e.target.value}))} placeholder="0" autoFocus /><div className="label">Concepto (opcional)</div><input className="input" value={incForm.note} onChange={e=>setIncForm(f=>({...f,note:e.target.value}))} placeholder="Ej: Pago del día, propina..." /><div className="modal-actions"><button className="btn btn-outline" onClick={()=>setShowIncModal(false)}>Cancelar</button><button className="btn btn-primary" onClick={handleAddInc}>Guardar</button></div></div></div>}
    </div>
  );
}

// ─── PESO ─────────────────────────────────────────────────────────────────────
function PesoScreen() {
  const [logs, setLogs] = useState(() => store.get('weight_logs', []));
  const [goal, setGoal] = useState(() => store.get('weight_goal', null));
  const [showLog, setShowLog] = useState(false);
  const [showGoal, setShowGoal] = useState(false);
  const [weightIn, setWeightIn] = useState('');
  const [goalIn, setGoalIn] = useState('');
  const [initIn, setInitIn] = useState('');

  const saveLogs = l => { setLogs([...l]); store.set('weight_logs', l); };
  const saveGoal = g => { setGoal(g); store.set('weight_goal', g); };

  const handleLog = () => {
    const v = parseFloat(weightIn);
    if (isNaN(v)||v<20||v>300) { alert('Peso inválido'); return; }
    const updated = [...logs, { id:Date.now().toString(), kg:v, date:new Date().toISOString() }];
    saveLogs(updated); setWeightIn(''); setShowLog(false);
  };
  const handleGoal = () => {
    const cur = parseFloat(initIn), tgt = parseFloat(goalIn);
    if (isNaN(cur)||isNaN(tgt)) { alert('Valores inválidos'); return; }
    saveGoal({ initial:cur, target:tgt, setAt:new Date().toISOString() });
    if (!logs.length) saveLogs([{ id:Date.now().toString(), kg:cur, date:new Date().toISOString() }]);
    setShowGoal(false);
  };
  const handleDelLog = l => { if (!confirm('¿Eliminar este registro?')) return; saveLogs(logs.filter(x=>x.id!==l.id)); };

  const cur = logs.length ? logs[logs.length-1].kg : null;
  const tgt = goal?.target || null;
  const init = goal?.initial || (logs.length ? logs[0].kg : null);
  const diff = cur && init ? (cur-init).toFixed(1) : null;
  const remaining = cur && tgt ? (tgt-cur).toFixed(1) : null;
  const progress = cur && init && tgt ? Math.min(1, Math.max(0, Math.abs(cur-init)/Math.abs(tgt-init))) : 0;
  const bmi = cur ? (cur/2.89).toFixed(1) : null;
  const bmiLabel = bmi ? (bmi<18.5?'Bajo peso':bmi<25?'Normal':bmi<30?'Sobrepeso':'Obesidad') : null;
  const bmiColor = bmi ? (bmi<18.5?'var(--info)':bmi<25?'var(--success)':bmi<30?'var(--warning)':'var(--danger)') : 'var(--text3)';

  return (
    <div className="fade-up">
      <div className="page-header">
        <div className="page-title">PESO Y CUERPO</div>
        {cur && (
          <div className="stat-grid" style={{marginTop:12}}>
            <div className="stat-card"><div className="stat-label">ACTUAL</div><div className="stat-val" style={{color:'var(--accent)'}}>{cur} kg</div></div>
            {tgt&&<div className="stat-card"><div className="stat-label">META</div><div className="stat-val" style={{color:'var(--success)'}}>{tgt} kg</div></div>}
            {diff&&<div className="stat-card"><div className="stat-label">CAMBIO</div><div className="stat-val" style={{color:parseFloat(diff)<0?'var(--success)':'var(--warning)'}}>{parseFloat(diff)>0?'+':''}{diff}</div></div>}
            {bmi&&<div className="stat-card"><div className="stat-label">IMC</div><div className="stat-val" style={{color:bmiColor}}>{bmi}</div><div style={{fontSize:9,color:bmiColor}}>{bmiLabel}</div></div>}
          </div>
        )}
        {tgt && cur && (
          <div style={{marginTop:12}}>
            <div className="row-between" style={{marginBottom:4}}><span style={{fontSize:12,color:'var(--text2)'}}>Progreso hacia la meta</span><span style={{fontFamily:'Oswald',fontSize:13,color:'var(--accent)'}}>{Math.round(progress*100)}%</span></div>
            <div className="progress-track" style={{height:8}}><div className="progress-fill" style={{width:`${progress*100}%`,height:8,background:'var(--info)'}} /></div>
            {remaining && <div style={{fontSize:11,color:'var(--text3)',marginTop:4}}>{parseFloat(remaining)>0?`Faltan ${remaining} kg`:parseFloat(remaining)<0?`Superaste tu meta 🎉`:'¡Meta alcanzada! 🏆'}</div>}
          </div>
        )}
        <div style={{display:'flex',gap:8,marginTop:12}}>
          <button className="btn btn-primary" style={{flex:1}} onClick={()=>setShowLog(true)}>+ Registrar peso</button>
          <button className="btn btn-outline" style={{flex:1}} onClick={()=>{setGoalIn(goal?String(goal.target):'');setInitIn(cur?String(cur):'');setShowGoal(true);}}>{goal?'⚙ Meta':'Fijar meta'}</button>
        </div>
      </div>

      <div className="section">
        <div className="section-header"><div><div className="section-title">HISTORIAL</div><div className="section-sub">{logs.length} registros</div></div></div>
        {logs.length === 0
          ? <div className="empty"><span className="empty-icon">⚖️</span><span className="empty-text">Sin registros aún</span></div>
          : [...logs].reverse().map((l,i) => {
              const prev = logs[logs.indexOf(l)-1];
              const delta = prev ? (l.kg-prev.kg).toFixed(1) : null;
              return (
                <div key={l.id} className="log-row" onContextMenu={e=>{e.preventDefault();handleDelLog(l);}}>
                  <div className={`log-dot ${i===0?'latest':''}`} />
                  <div style={{flex:1}}>
                    <div style={{fontSize:13,color:'var(--text)',textTransform:'capitalize'}}>{new Date(l.date).toLocaleDateString('es-MX',{weekday:'short',day:'numeric',month:'short',year:'numeric'})}</div>
                    {i===0&&<div style={{fontSize:9,color:'var(--accent)',letterSpacing:1,fontWeight:700,marginTop:1}}>ÚLTIMO REGISTRO</div>}
                  </div>
                  <div style={{textAlign:'right'}}>
                    <div style={{fontFamily:'Oswald',fontSize:18,color:'var(--text)'}}>{l.kg} kg</div>
                    {delta&&<div style={{fontSize:11,color:parseFloat(delta)<0?'var(--success)':parseFloat(delta)>0?'var(--warning)':'var(--text3)',marginTop:1}}>{parseFloat(delta)>0?'+':''}{delta}</div>}
                  </div>
                </div>
              );
            })
        }
      </div>

      {showLog&&<div className="modal-overlay" onClick={e=>{if(e.target===e.currentTarget)setShowLog(false)}}><div className="modal-sheet"><div style={{textAlign:'center',fontSize:14,color:'var(--text3)',marginBottom:4}}>{new Date().toLocaleDateString('es-MX',{day:'numeric',month:'long'})}</div><div className="modal-title" style={{textAlign:'center'}}>REGISTRAR PESO</div><input className="input" type="number" step="0.1" value={weightIn} onChange={e=>setWeightIn(e.target.value)} placeholder={cur?String(cur):'70.0'} autoFocus style={{textAlign:'center',fontSize:32,fontFamily:'Oswald',letterSpacing:2,color:'var(--accent)',borderColor:'var(--accent)'}} /><div style={{textAlign:'center',fontSize:12,color:'var(--text3)',marginTop:4}}>kilogramos</div><div className="modal-actions"><button className="btn btn-outline" onClick={()=>setShowLog(false)}>Cancelar</button><button className="btn btn-primary" onClick={handleLog}>Guardar</button></div></div></div>}

      {showGoal&&<div className="modal-overlay" onClick={e=>{if(e.target===e.currentTarget)setShowGoal(false)}}><div className="modal-sheet"><div className="modal-title">FIJAR META DE PESO</div><div className="label">Peso actual (kg)</div><input className="input" type="number" step="0.1" value={initIn} onChange={e=>setInitIn(e.target.value)} placeholder="80.0" /><div className="label">Peso meta (kg)</div><input className="input" type="number" step="0.1" value={goalIn} onChange={e=>setGoalIn(e.target.value)} placeholder="72.0" /><div style={{fontSize:11,color:'var(--text3)',marginTop:8}}>IMC calculado con estatura 1.70m</div><div className="modal-actions"><button className="btn btn-outline" onClick={()=>setShowGoal(false)}>Cancelar</button><button className="btn btn-primary" onClick={handleGoal}>Guardar meta</button></div></div></div>}
    </div>
  );
}

// ─── Render ───────────────────────────────────────────────────────────────────
ReactDOM.createRoot(document.getElementById('root')).render(<App />);
