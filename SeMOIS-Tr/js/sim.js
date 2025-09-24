
// Specific heat
function initSpecificHeat(){const m=document.getElementById('c_m'),c=document.getElementById('c_c'),t1=document.getElementById('c_t1'),t2=document.getElementById('c_t2'),o=document.getElementById('c_out');function u(){const M=+m.value||0,C=+c.value||0,DT=(+t2.value||0)-(+t1.value||0),Q=M*C*DT;o.textContent=(isFinite(Q)?Q.toLocaleString():"—")+" J"} [m,c,t1,t2].forEach(e=>e.addEventListener('input',u));u();}
// Linear expansion
function initExpansion(){const L0=document.getElementById('e_L0'),a=document.getElementById('e_alpha'),t0=document.getElementById('e_t0'),t=document.getElementById('e_t'),o=document.getElementById('e_out'),bar=document.getElementById('e_bar');function u(){const l0=+L0.value||0,A=+a.value||0,DT=(+t.value||0)-(+t0.value||0),dL=l0*A*DT,L=l0+dL;o.textContent=`ΔL = ${dL.toFixed(6)} m ; L = ${L.toFixed(6)} m`;bar.style.setProperty('--w',Math.max(30,240*L)+'px');bar.querySelector('.val').textContent=L.toFixed(4)+' m'} [L0,a,t0,t].forEach(e=>e.addEventListener('input',u));u();}
// Heating curve
function initHeatingCurve(){const m=document.getElementById('h_m'),q=document.getElementById('h_q'),cvs=document.getElementById('h_canvas'),out=document.getElementById('h_out'),ctx=cvs.getContext('2d');function sim(){const M=+m.value||0.2,P=+q.value||300,dt=1,tot=600,c_ice=2100,c_w=4186,c_s=2010,Lf=334000,Lv=2260000;let T=-20,ph='ice',E=0,pts=[];for(let t=0;t<tot;t+=dt){E+=P*dt;if(ph==='ice'){const need=M*c_ice*(0-T);if(E<need) T+=P*dt/(M*c_ice); else{E-=need;T=0;ph='melt'}} else if(ph==='melt'){const need=M*Lf;if(E<need) T=0; else{E-=need;ph='water'}} else if(ph==='water'){const need=M*c_w*(100-T); if(E<need) T+=P*dt/(M*c_w); else{E-=need;T=100;ph='boil'}} else if(ph==='boil'){const need=M*Lv; if(E<need) T=100; else{E-=need;ph='steam'}} else {T = 100 + P*dt/(M*c_s)} pts.push({t,temp:T});} cvs.width=cvs.clientWidth; cvs.height=cvs.clientHeight; const W=cvs.width,H=cvs.height; ctx.clearRect(0,0,W,H); ctx.strokeStyle="#334"; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(40,10); ctx.lineTo(40,H-30); ctx.lineTo(W-10,H-30); ctx.stroke(); ctx.strokeStyle="#8fd"; ctx.lineWidth=2.4; ctx.beginPath(); for(let i=0;i<pts.length;i++){const x=40+i/pts.length*(W-60), y=(H-30)-((pts[i].temp+20)/160)*(H-60); if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);} ctx.stroke(); out.textContent='Simulated 10-minute heating curve from −20°C; flat segments = phase change.';} [m,q].forEach(e=>e.addEventListener('input',sim)); sim();}
// Conduction (two layers)
function initConduction(){const k1=document.getElementById('k_k1'),k2=document.getElementById('k_k2'),Th=document.getElementById('k_hot'),Tc=document.getElementById('k_cold'),frac=document.getElementById('k_frac'),cvs=document.getElementById('k_canvas'),out=document.getElementById('k_out'),ctx=cvs.getContext('2d');function draw(){const K1=+k1.value||205,K2=+k2.value||50,Hot=+Th.value||100,Cold=+Tc.value||20,f=+frac.value||.5,L1=f,L2=1-f,R1=L1/K1,R2=L2/K2,q=(Hot-Cold)/(R1+R2),Ti=Hot-q*R1; cvs.width=cvs.clientWidth;cvs.height=cvs.clientHeight; const W=cvs.width,H=cvs.height; ctx.clearRect(0,0,W,H); const t2c=(T)=>{const t=Math.max(0,Math.min(1,(T-Cold)/(Hot-Cold+1e-6))); const r=Math.floor(255*t), b=Math.floor(255*(1-t)), g=Math.floor(80+120*t*(1-t)); return `rgb(${r},${g},${b})`}; for(let x=0;x<W*f;x++){const T=Hot-(Hot-Ti)*(x/(W*f)); ctx.fillStyle=t2c(T); ctx.fillRect(x,0,1,H);} for(let x=W*f;x<W;x++){const T=Ti-(Ti-Cold)*((x-W*f)/(W*(1-f))); ctx.fillStyle=t2c(T); ctx.fillRect(x,0,1,H);} ctx.fillStyle='rgba(0,0,0,.4)'; ctx.fillRect(0,H-22,W,22); ctx.fillStyle='#e6ebff'; ctx.font='12px ui-monospace'; ctx.fillText(`q≈${q.toFixed(3)} ; T_interface≈${Ti.toFixed(2)}°C`,10,H-7); out.textContent='Relative heat flux q and interface temperature shown.';} [k1,k2,Th,Tc,frac].forEach(e=>e.addEventListener('input',draw)); draw();}
document.addEventListener('DOMContentLoaded',()=>{ if (document.getElementById('c_m')) initSpecificHeat(); if (document.getElementById('e_L0')) initExpansion(); if (document.getElementById('h_canvas')) initHeatingCurve(); if (document.getElementById('k_canvas')) initConduction(); });


// Conduction (four layers in series)
function initConduction4(){
  const ids = ['k4_k1','k4_k2','k4_k3','k4_k4','k4_f1','k4_f2','k4_f3','k4_f4','k4_hot','k4_cold'];
  const el = Object.fromEntries(ids.map(id=>[id, document.getElementById(id)]));
  const cvs = document.getElementById('k4_canvas');
  if (!cvs) return;
  const ctx = cvs.getContext('2d');
  function normFractions(){
    // Auto-normalize fractions to sum to 1 (if user-sum != 1)
    let f1=+el.k4_f1.value||0, f2=+el.k4_f2.value||0, f3=+el.k4_f3.value||0, f4=+el.k4_f4.value||0;
    let s = f1+f2+f3+f4; if (s<=0) s=1, f1=1, f2=f3=f4=0;
    return [f1/s, f2/s, f3/s, f4/s];
  }
  function draw(){
    const K = [ +el.k4_k1.value||200, +el.k4_k2.value||100, +el.k4_k3.value||50, +el.k4_k4.value||20 ];
    const F = normFractions();
    const Th = +el.k4_hot.value||100;
    const Tc = +el.k4_cold.value||20;

    // Series resistances: R_i = L_i / (k_i)
    const R = F.map((Li,i)=> Li / (K[i]));
    const Rtot = R.reduce((a,b)=>a+b,0);
    const q = (Th - Tc) / Rtot;
    // interface temps
    const Ti = [Th];
    let acc = 0;
    for (let i=0;i<4;i++){
      const drop = q * R[i];
      Ti.push(Ti[i] - drop);
      acc += F[i];
    }
    // Ti now length 5: T0..T4
    cvs.width = cvs.clientWidth; cvs.height = cvs.clientHeight;
    const W=cvs.width, H=cvs.height; ctx.clearRect(0,0,W,H);

    // helper color
    const t2c = (T)=>{const t=Math.max(0,Math.min(1,(T - Tc)/(Th - Tc + 1e-6))); const r=Math.floor(255*t), b=Math.floor(255*(1-t)), g=Math.floor(80+120*t*(1-t)); return `rgb(${r},${g},${b})`;};

    // draw four segments
    let x0 = 0;
    for (let i=0;i<4;i++){
      let w = Math.max(1, Math.round(W * F[i]));
      for (let x=0; x<w; x++){
        // linear interpolation of temperature across segment i
        const T = Ti[i] - (Ti[i]-Ti[i+1])*(x/w);
        ctx.fillStyle = t2c(T);
        ctx.fillRect(x0+x, 0, 1, H);
      }
      // interface marker
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fillRect(x0+w-1, 0, 2, H);
      x0 += w;
    }

    // annotations
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(0, H-28, W, 28);
    ctx.fillStyle = "#e6ebff";
    ctx.font = "12px ui-monospace";
    ctx.fillText(`q≈${q.toFixed(3)}  T: ${Ti.map(t=>t.toFixed(1)+'°C').join(' → ')}`, 10, H-8);
  }
  Object.values(el).forEach(inp=> inp && inp.addEventListener('input', draw));
  draw();
}

document.addEventListener('DOMContentLoaded',()=>{
  if (document.getElementById('k4_canvas')) initConduction4();
});
