import { useState } from "react";
import { useApp } from "../../App";

const C = { accent:"#4f6ef7", border:"#e5e7eb", bg:"#f9fafb", text:"#1f2937", sub:"#6b7280" };
const inp = { width:"100%", padding:"9px 12px", borderRadius:8, border:`1px solid ${C.border}`, background:"#fff", color:C.text, fontSize:13, boxSizing:"border-box", outline:"none", fontFamily:"'Noto Sans Bengali',sans-serif" };
const card = { background:"#fff", borderRadius:12, padding:"1.25rem", border:`1px solid ${C.border}`, marginBottom:"1rem" };

export function BazarTracker() {
  const { data, updateData } = useApp();
  const [item,setItem]=useState(""); const [amount,setAmount]=useState(""); const [category,setCategory]=useState("বাজার");
  const total=(data.bazarCosts||[]).reduce((s,b)=>s+b.amount,0);
  const today=new Date().toISOString().split("T")[0];
  const todayTotal=(data.bazarCosts||[]).filter(b=>b.date===today).reduce((s,b)=>s+b.amount,0);
  function add() {
    if(!item||!amount) return;
    const e={id:Date.now(),date:today,item,amount:parseInt(amount),addedBy:"Forhad",category};
    updateData({...data,bazarCosts:[...(data.bazarCosts||[]),e]});
    setItem(""); setAmount("");
  }
  return (
    <div style={{ fontFamily:"'Noto Sans Bengali',sans-serif" }}>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:"1rem" }}>
        {[["মোট বাজার খরচ",`৳${total.toLocaleString()}`,"#4f6ef7"],["আজকের বাজার",`৳${todayTotal.toLocaleString()}`,"#f59e0b"]].map(([l,v,c])=>(
          <div key={l} style={{ background:"#fff",borderRadius:10,padding:"1rem",border:`1px solid ${C.border}`,borderTop:`3px solid ${c}` }}>
            <p style={{ margin:0,fontSize:22,fontWeight:700,color:C.text }}>{v}</p>
            <p style={{ margin:"3px 0 0",fontSize:12,color:C.sub }}>{l}</p>
          </div>
        ))}
      </div>
      <div style={card}>
        <h3 style={{ margin:"0 0 12px",fontSize:14,color:C.text }}>নতুন বাজার খরচ</h3>
        <div style={{ display:"flex",gap:8,flexWrap:"wrap" }}>
          <input value={item} onChange={e=>setItem(e.target.value)} placeholder="item (যেমন: মুরগি ২ কেজি)" style={{ ...inp,flex:2 }} />
          <input type="number" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="৳" style={{ ...inp,width:90 }} />
          <select value={category} onChange={e=>setCategory(e.target.value)} style={{ ...inp,width:120 }}>
            <option>বাজার</option><option>মসলা</option><option>তেল</option><option>অন্যান্য</option>
          </select>
          <button onClick={add} style={{ padding:"9px 18px",borderRadius:8,border:"none",background:C.accent,color:"#fff",fontSize:13,cursor:"pointer" }}>Add</button>
        </div>
      </div>
      <div style={{ background:"#fff",borderRadius:12,border:`1px solid ${C.border}`,overflow:"hidden" }}>
        <table style={{ width:"100%",borderCollapse:"collapse",fontSize:13 }}>
          <thead><tr style={{ background:C.bg }}>
            {["তারিখ","Item","Category","পরিমাণ"].map(h=><th key={h} style={{ padding:"10px 14px",textAlign:"left",color:C.sub,fontWeight:500,borderBottom:`1px solid ${C.border}` }}>{h}</th>)}
          </tr></thead>
          <tbody>
            {[...(data.bazarCosts||[])].reverse().map(b=>(
              <tr key={b.id} style={{ borderBottom:`1px solid ${C.border}` }}>
                <td style={{ padding:"9px 14px",color:C.sub }}>{b.date}</td>
                <td style={{ padding:"9px 14px",color:C.text }}>{b.item}</td>
                <td style={{ padding:"9px 14px" }}><span style={{ fontSize:11,background:"#eff6ff",color:"#1d4ed8",padding:"2px 6px",borderRadius:4 }}>{b.category||"বাজার"}</span></td>
                <td style={{ padding:"9px 14px",color:"#dc2626",fontWeight:600 }}>৳{b.amount.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function NoticeBoard({ isAdmin }) {
  const { data, updateData } = useApp();
  const [form,setForm]=useState({title:"",body:"",category:"সাধারণ",pinned:false,expiryDate:"",targetAll:true,targetMembers:[]});
  const [search,setSearch]=useState("");
  const members=(data.members||[]).filter(m=>m.role==="member");

  function add() {
    if(!form.title||!form.body) return;
    const n={id:Date.now(),...form,date:new Date().toISOString().split("T")[0],author:"Forhad",status:"active"};
    updateData({...data,notices:[...(data.notices||[]),n]});
    setForm({title:"",body:"",category:"সাধারণ",pinned:false,expiryDate:"",targetAll:true,targetMembers:[]});
  }
  function del(id) { updateData({...data,notices:(data.notices||[]).filter(n=>n.id!==id)}); }
  function expire(id) { updateData({...data,notices:(data.notices||[]).map(n=>n.id===id?{...n,status:"expired"}:n)}); }

  const filtered=[...(data.notices||[])].filter(n=>!search||n.title.includes(search)).sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0));

  return (
    <div style={{ fontFamily:"'Noto Sans Bengali',sans-serif" }}>
      {isAdmin&&(
        <div style={card}>
          <h3 style={{ margin:"0 0 12px",fontSize:14,color:C.text }}>নতুন নোটিশ</h3>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10 }}>
            <div><label style={{ display:"block",color:C.sub,fontSize:12,marginBottom:4 }}>শিরোনাম</label><input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="নোটিশের শিরোনাম" style={inp} /></div>
            <div><label style={{ display:"block",color:C.sub,fontSize:12,marginBottom:4 }}>Category</label>
              <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} style={inp}>
                <option>সাধারণ</option><option>জরুরি</option><option>বিল সংক্রান্ত</option><option>মিল সংক্রান্ত</option>
              </select>
            </div>
          </div>
          <textarea value={form.body} onChange={e=>setForm({...form,body:e.target.value})} placeholder="বিস্তারিত..." rows={3} style={{ ...inp,resize:"vertical",marginBottom:10 }} />
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10 }}>
            <div><label style={{ display:"block",color:C.sub,fontSize:12,marginBottom:4 }}>Expiry Date</label><input type="date" value={form.expiryDate} onChange={e=>setForm({...form,expiryDate:e.target.value})} style={inp} /></div>
            <div style={{ display:"flex",alignItems:"center",gap:12,paddingTop:20 }}>
              <label style={{ display:"flex",alignItems:"center",gap:6,cursor:"pointer",fontSize:13,color:C.text }}><input type="checkbox" checked={form.pinned} onChange={e=>setForm({...form,pinned:e.target.checked})} /> 📌 Pin</label>
              <label style={{ display:"flex",alignItems:"center",gap:6,cursor:"pointer",fontSize:13,color:C.text }}><input type="checkbox" checked={form.targetAll} onChange={e=>setForm({...form,targetAll:e.target.checked})} /> সবাইকে</label>
            </div>
          </div>
          {!form.targetAll&&(
            <div style={{ marginBottom:10 }}>
              <label style={{ display:"block",color:C.sub,fontSize:12,marginBottom:4 }}>নির্দিষ্ট মেম্বার বেছে নিন</label>
              <div style={{ display:"flex",flexWrap:"wrap",gap:6 }}>
                {members.map(m=>(
                  <label key={m.id} style={{ display:"flex",alignItems:"center",gap:4,cursor:"pointer",fontSize:12,color:C.text,background:"#f9fafb",padding:"4px 8px",borderRadius:6,border:`1px solid ${C.border}` }}>
                    <input type="checkbox" checked={form.targetMembers.includes(m.id)} onChange={e=>setForm({...form,targetMembers:e.target.checked?[...form.targetMembers,m.id]:form.targetMembers.filter(id=>id!==m.id)})} />
                    {m.name}
                  </label>
                ))}
              </div>
            </div>
          )}
          <button onClick={add} style={{ padding:"8px 20px",borderRadius:8,border:"none",background:C.accent,color:"#fff",fontSize:13,fontWeight:600,cursor:"pointer" }}>পোস্ট করুন</button>
        </div>
      )}
      <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 নোটিশ খুঁজুন..." style={{ ...inp,marginBottom:12 }} />
      <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
        {filtered.map(n=>(
          <div key={n.id} style={{ background:"#fff",borderRadius:12,padding:"1rem",border:`1px solid ${C.border}`,borderLeft:`4px solid ${n.category==="জরুরি"?"#dc2626":n.category==="বিল সংক্রান্ত"?"#f59e0b":"#4f6ef7}`,opacity:n.status==="expired"?0.6:1 }}>
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start" }}>
              <div style={{ flex:1 }}>
                <div style={{ display:"flex",gap:5,marginBottom:5,flexWrap:"wrap" }}>
                  {n.pinned&&<span style={{ fontSize:10,background:"#fef3c7",color:"#92400e",padding:"2px 6px",borderRadius:4 }}>📌 পিন</span>}
                  <span style={{ fontSize:10,background:n.category==="জরুরি"?"#fef2f2":"#eff6ff",color:n.category==="জরুরি"?"#dc2626":"#1d4ed8",padding:"2px 6px",borderRadius:4 }}>{n.category}</span>
                  <span style={{ fontSize:10,background:n.status==="active"?"#dcfce7":"#f3f4f6",color:n.status==="active"?"#166534":"#6b7280",padding:"2px 6px",borderRadius:4 }}>{n.status==="active"?"Active":"Expired"}</span>
                  {!n.targetAll&&<span style={{ fontSize:10,background:"#f0fdf4",color:"#166534",padding:"2px 6px",borderRadius:4 }}>নির্দিষ্ট মেম্বার</span>}
                </div>
                <h3 style={{ margin:"0 0 5px",fontSize:14,color:C.text }}>{n.title}</h3>
                <p style={{ margin:"0 0 6px",fontSize:13,color:C.sub,lineHeight:1.6 }}>{n.body}</p>
                <p style={{ margin:0,fontSize:11,color:"#9ca3af" }}>{n.date} · {n.author} {n.expiryDate&&`· Expires: ${n.expiryDate}`}</p>
              </div>
              {isAdmin&&<div style={{ display:"flex",gap:6,marginLeft:10 }}>
                {n.status==="active"&&<button onClick={()=>expire(n.id)} style={{ padding:"4px 8px",borderRadius:6,border:`1px solid ${C.border}`,background:"transparent",color:C.sub,fontSize:11,cursor:"pointer" }}>Expire</button>}
                <button onClick={()=>del(n.id)} style={{ background:"none",border:"none",color:"#dc2626",cursor:"pointer",fontSize:18 }}>×</button>
              </div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function WeeklyMenuAdmin() {
  const { data, updateData } = useApp();
  const [menu,setMenu]=useState(data.weeklyMenu||[]);
  function update(idx,field,val) { const nm=menu.map((m,i)=>i===idx?{...m,[field]:val}:m); setMenu(nm); updateData({...data,weeklyMenu:nm}); }
  return (
    <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,fontFamily:"'Noto Sans Bengali',sans-serif" }}>
      {menu.map((m,i)=>(
        <div key={i} style={{ background:"#fff",borderRadius:12,padding:"1rem",border:`1px solid ${C.border}` }}>
          <p style={{ margin:"0 0 10px",fontSize:14,fontWeight:600,color:C.text }}>{m.day}</p>
          <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
            <div><label style={{ display:"block",color:C.sub,fontSize:11,marginBottom:3 }}>☀️ দুপুর</label><input value={m.lunch} onChange={e=>update(i,"lunch",e.target.value)} style={inp} /></div>
            <div><label style={{ display:"block",color:C.sub,fontSize:11,marginBottom:3 }}>🌙 রাত</label><input value={m.dinner} onChange={e=>update(i,"dinner",e.target.value)} style={inp} /></div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ReportPanel() {
  const { data } = useApp();
  const members=(data.members||[]).filter(m=>m.role==="member");
  const monthStr=new Date().toISOString().slice(0,7);
  const monthTx=(data.transactions||[]).filter(t=>t.date?.startsWith(monthStr));
  const totalIncome=monthTx.filter(t=>t.type==="deposit"&&t.status==="approved").reduce((s,t)=>s+t.amount,0);
  const totalMeals=(data.mealOrders||[]).filter(o=>o.date?.startsWith(monthStr)).length;
  const totalExpense=(data.expenses||[]).filter(e=>e.date?.startsWith(monthStr)).reduce((s,e)=>s+e.amount,0);
  const profit=totalIncome-totalExpense;

  return (
    <div style={{ fontFamily:"'Noto Sans Bengali',sans-serif" }}>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12,marginBottom:"1.5rem" }}>
        {[["এই মাসে Income",`৳${totalIncome.toLocaleString()}`,"#10b981"],["মোট Meal",`${totalMeals}টি`,"#4f6ef7"],["মোট Expense",`৳${totalExpense.toLocaleString()}`,"#ef4444"],["Net Profit",`৳${profit.toLocaleString()}`,profit>=0?"#059669":"#dc2626"],["মোট মেম্বার",`${members.length} জন`,"#8b5cf6"],["মোট ব্যালেন্স",`৳${members.reduce((s,m)=>s+m.balance,0).toLocaleString()}`,"#f59e0b"]].map(([l,v,c])=>(
          <div key={l} style={{ background:"#fff",borderRadius:10,padding:"1rem",border:`1px solid ${C.border}`,borderTop:`3px solid ${c}` }}>
            <p style={{ margin:0,fontSize:20,fontWeight:700,color:c }}>{v}</p>
            <p style={{ margin:"3px 0 0",fontSize:11,color:C.sub }}>{l}</p>
          </div>
        ))}
      </div>
      <div style={{ background:"#fff",borderRadius:12,border:`1px solid ${C.border}`,overflow:"hidden" }}>
        <div style={{ padding:"1rem",borderBottom:`1px solid ${C.border}` }}><h3 style={{ margin:0,fontSize:14,fontWeight:600,color:C.text }}>মেম্বার রিপোর্ট</h3></div>
        <table style={{ width:"100%",borderCollapse:"collapse",fontSize:13 }}>
          <thead><tr style={{ background:C.bg }}>
            {["নাম","ব্যালেন্স","Status","রুম","যোগদান"].map(h=><th key={h} style={{ padding:"10px 14px",textAlign:"left",color:C.sub,fontWeight:500,borderBottom:`1px solid ${C.border}` }}>{h}</th>)}
          </tr></thead>
          <tbody>
            {members.map(m=>(
              <tr key={m.id} style={{ borderBottom:`1px solid ${C.border}` }}>
                <td style={{ padding:"10px 14px" }}><div style={{ display:"flex",alignItems:"center",gap:8 }}><div style={{ width:28,height:28,borderRadius:6,background:C.accent,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:700,fontSize:12 }}>{m.name[0]}</div><span style={{ color:C.text }}>{m.name}</span></div></td>
                <td style={{ padding:"10px 14px",fontWeight:600,color:m.balance<500?"#dc2626":"#059669" }}>৳{m.balance?.toLocaleString()}</td>
                <td style={{ padding:"10px 14px" }}><span style={{ fontSize:11,padding:"2px 8px",borderRadius:10,background:m.mealActive?"#dcfce7":"#fee2e2",color:m.mealActive?"#166534":"#dc2626" }}>{m.mealActive?"চালু":"বন্ধ"}</span></td>
                <td style={{ padding:"10px 14px",color:C.sub }}>{m.room}</td>
                <td style={{ padding:"10px 14px",color:C.sub }}>{m.joinDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function SettingsPanel() {
  const { data, updateData } = useApp();
  const [settings,setSettings]=useState(data.settings);
  const [saved,setSaved]=useState(false);
  function save() { updateData({...data,settings}); setSaved(true); setTimeout(()=>setSaved(false),2000); }
  const fields=[
    ["মেসের নাম","messName","text"],["প্রতি Meal দাম (৳)","mealPrice","number"],
    ["মাসিক Charge (৳)","monthlyCharge","number"],["Deposit Required (৳)","depositRequired","number"],
    ["দুপুর Deadline","lunchDeadline","time"],["রাত Deadline","dinnerDeadline","time"],
    ["bKash নম্বর","bkashNumber","text"],["Nagad নম্বর","nagadNumber","text"],
    ["Low Balance Alert (৳)","lowBalanceAlert","number"],["Critical Balance (৳)","criticalBalanceAlert","number"],
    ["বাসা ভাড়া (৳)","seatRent","number"],["WiFi বিল (৳)","wifiBill","number"],
    ["Location","location","text"],["Admin Phone","adminPhone","text"],
  ];
  return (
    <div style={{ fontFamily:"'Noto Sans Bengali',sans-serif" }}>
      <div style={{ background:"#fff",borderRadius:12,padding:"1.5rem",border:`1px solid ${C.border}`,maxWidth:700 }}>
        <h3 style={{ margin:"0 0 1.25rem",fontSize:15,color:C.text }}>মেস সেটিংস</h3>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
          {fields.map(([label,key,type])=>(
            <div key={key}>
              <label style={{ display:"block",color:C.sub,fontSize:12,marginBottom:5 }}>{label}</label>
              <input type={type} value={settings[key]||""} onChange={e=>setSettings({...settings,[key]:type==="number"?parseInt(e.target.value):e.target.value})} style={inp} />
            </div>
          ))}
        </div>
        <button onClick={save} style={{ marginTop:"1.25rem",padding:"10px 28px",borderRadius:8,border:"none",background:saved?"#10b981":C.accent,color:"#fff",fontSize:14,fontWeight:600,cursor:"pointer",transition:"background 0.2s",fontFamily:"'Noto Sans Bengali',sans-serif" }}>
          {saved?"✓ সেভ হয়েছে!":"সেভ করুন"}
        </button>
      </div>
    </div>
  );
}

export function ComplaintManager() {
  const { data, updateData } = useApp();
  const [reply,setReply]=useState({});
  const [filter,setFilter]=useState("pending");
  const [selectedIds,setSelectedIds]=useState([]);
  const [bulkReply,setBulkReply]=useState("");

  const complaints=(data.complaints||[]).filter(c=>filter==="all"||c.status===filter);

  function resolve(id) {
    updateData({...data,complaints:(data.complaints||[]).map(c=>c.id===id?{...c,status:"resolved",reply:reply[id]||""}:c)});
  }

  function sendBulkReply() {
    if(!bulkReply||selectedIds.length===0) return;
    updateData({...data,complaints:(data.complaints||[]).map(c=>selectedIds.includes(c.id)?{...c,status:"resolved",reply:bulkReply}:c)});
    setSelectedIds([]); setBulkReply("");
  }

  return (
    <div style={{ fontFamily:"'Noto Sans Bengali',sans-serif" }}>
      <div style={{ display:"flex",gap:8,marginBottom:"1rem",flexWrap:"wrap",alignItems:"center" }}>
        {[["pending","Pending"],["resolved","Resolved"],["all","সব"]].map(([v,l])=>(
          <button key={v} onClick={()=>setFilter(v)} style={{ padding:"7px 14px",borderRadius:8,border:`1px solid ${filter===v?C.accent:C.border}`,background:filter===v?"#eff6ff":"#fff",color:filter===v?C.accent:C.sub,fontSize:12,cursor:"pointer" }}>{l}</button>
        ))}
        {selectedIds.length>0&&(
          <div style={{ display:"flex",gap:8,marginLeft:"auto" }}>
            <input value={bulkReply} onChange={e=>setBulkReply(e.target.value)} placeholder={`${selectedIds.length}টি অভিযোগে reply...`} style={{ ...inp,width:250 }} />
            <button onClick={sendBulkReply} style={{ padding:"7px 14px",borderRadius:8,border:"none",background:"#10b981",color:"#fff",fontSize:12,cursor:"pointer" }}>Send</button>
          </div>
        )}
      </div>
      <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
        {complaints.map(c=>{
          const m=(data.members||[]).find(mb=>mb.id===c.memberId);
          return (
            <div key={c.id} style={{ background:"#fff",borderRadius:12,padding:"1rem",border:`1px solid ${C.border}`,borderLeft:`4px solid ${c.status==="pending"?"#f59e0b":"#10b981"}` }}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start" }}>
                <div style={{ display:"flex",gap:8,alignItems:"flex-start" }}>
                  {c.status==="pending"&&<input type="checkbox" checked={selectedIds.includes(c.id)} onChange={e=>setSelectedIds(e.target.checked?[...selectedIds,c.id]:selectedIds.filter(id=>id!==c.id))} style={{ marginTop:3 }} />}
                  <div style={{ flex:1 }}>
                    <h3 style={{ margin:"0 0 4px",fontSize:14,color:C.text }}>{c.title}</h3>
                    <p style={{ margin:"0 0 5px",fontSize:13,color:C.sub }}>{c.body}</p>
                    <p style={{ margin:0,fontSize:11,color:"#9ca3af" }}>{m?.name} · {c.date}</p>
                  </div>
                </div>
                <span style={{ fontSize:11,padding:"3px 8px",borderRadius:6,background:c.status==="pending"?"#fef3c7":"#dcfce7",color:c.status==="pending"?"#92400e":"#166534",flexShrink:0 }}>
                  {c.status==="pending"?"Pending":"Resolved"}
                </span>
              </div>
              {c.reply&&<div style={{ marginTop:8,padding:"8px 10px",background:"#f0fdf4",borderRadius:8,fontSize:13,color:"#166534" }}>Reply: {c.reply}</div>}
              {c.status==="pending"&&(
                <div style={{ marginTop:"0.75rem",paddingTop:"0.75rem",borderTop:`1px solid ${C.border}`,display:"flex",gap:8 }}>
                  <input value={reply[c.id]||""} onChange={e=>setReply({...reply,[c.id]:e.target.value})} placeholder="Reply লিখুন..." style={{ ...inp,flex:1 }} />
                  <button onClick={()=>resolve(c.id)} style={{ padding:"7px 14px",borderRadius:8,border:"none",background:"#10b981",color:"#fff",fontSize:12,cursor:"pointer" }}>Resolve</button>
                </div>
              )}
            </div>
          );
        })}
        {complaints.length===0&&<p style={{ textAlign:"center",padding:"2rem",color:C.sub }}>কোনো অভিযোগ নেই</p>}
      </div>
    </div>
  );
}

export function ExpenseTracker() {
  const { data, updateData } = useApp();
  const [form,setForm]=useState({category:"বাসা ভাড়া",amount:"",note:"",date:new Date().toISOString().split("T")[0]});
  const categories=["বাসা ভাড়া","কারেন্ট বিল","পানি বিল","ওয়াইফাই বিল","গ্যাস বিল","ক্লিনিং বিল","ময়লা বিল","এমপ্লয়ী বিল","উন্নয়ন বিল","অন্যান্য"];
  const total=(data.expenses||[]).reduce((s,e)=>s+e.amount,0);
  const monthStr=new Date().toISOString().slice(0,7);
  const monthTotal=(data.expenses||[]).filter(e=>e.date?.startsWith(monthStr)).reduce((s,e)=>s+e.amount,0);
  function add() {
    if(!form.amount) return;
    const e={id:Date.now(),...form,amount:parseInt(form.amount)};
    updateData({...data,expenses:[...(data.expenses||[]),e]});
    setForm({category:"বাসা ভাড়া",amount:"",note:"",date:new Date().toISOString().split("T")[0]});
  }
  function del(id) { updateData({...data,expenses:(data.expenses||[]).filter(e=>e.id!==id)}); }
  return (
    <div style={{ fontFamily:"'Noto Sans Bengali',sans-serif" }}>
      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:"1rem" }}>
        {[["মোট খরচ",`৳${total.toLocaleString()}`,"#ef4444"],["এই মাসে",`৳${monthTotal.toLocaleString()}`,"#f59e0b"]].map(([l,v,c])=>(
          <div key={l} style={{ background:"#fff",borderRadius:10,padding:"1rem",border:`1px solid ${C.border}`,borderTop:`3px solid ${c}` }}>
            <p style={{ margin:0,fontSize:22,fontWeight:700,color:c }}>{v}</p>
            <p style={{ margin:"3px 0 0",fontSize:12,color:C.sub }}>{l}</p>
          </div>
        ))}
      </div>
      <div style={card}>
        <h3 style={{ margin:"0 0 12px",fontSize:14,color:C.text }}>নতুন খরচ যোগ করুন</h3>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:8 }}>
          <div><label style={{ display:"block",color:C.sub,fontSize:12,marginBottom:4 }}>Category</label>
            <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} style={inp}>
              {categories.map(c=><option key={c}>{c}</option>)}
            </select>
          </div>
          <div><label style={{ display:"block",color:C.sub,fontSize:12,marginBottom:4 }}>পরিমাণ (৳)</label><input type="number" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} placeholder="৳" style={inp} /></div>
          <div><label style={{ display:"block",color:C.sub,fontSize:12,marginBottom:4 }}>তারিখ</label><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} style={inp} /></div>
          <div><label style={{ display:"block",color:C.sub,fontSize:12,marginBottom:4 }}>নোট</label><input value={form.note} onChange={e=>setForm({...form,note:e.target.value})} placeholder="বিস্তারিত" style={inp} /></div>
        </div>
        <button onClick={add} style={{ marginTop:10,padding:"8px 20px",borderRadius:8,border:"none",background:C.accent,color:"#fff",fontSize:13,cursor:"pointer" }}>Add</button>
      </div>
      <div style={{ background:"#fff",borderRadius:12,border:`1px solid ${C.border}`,overflow:"hidden" }}>
        <table style={{ width:"100%",borderCollapse:"collapse",fontSize:13 }}>
          <thead><tr style={{ background:C.bg }}>
            {["তারিখ","Category","নোট","পরিমাণ",""].map(h=><th key={h} style={{ padding:"10px 14px",textAlign:"left",color:C.sub,fontWeight:500,borderBottom:`1px solid ${C.border}` }}>{h}</th>)}
          </tr></thead>
          <tbody>
            {[...(data.expenses||[])].reverse().map(e=>(
              <tr key={e.id} style={{ borderBottom:`1px solid ${C.border}` }}>
                <td style={{ padding:"9px 14px",color:C.sub }}>{e.date}</td>
                <td style={{ padding:"9px 14px" }}><span style={{ fontSize:11,background:"#fef2f2",color:"#dc2626",padding:"2px 6px",borderRadius:4 }}>{e.category}</span></td>
                <td style={{ padding:"9px 14px",color:C.text }}>{e.note}</td>
                <td style={{ padding:"9px 14px",color:"#dc2626",fontWeight:600 }}>৳{e.amount.toLocaleString()}</td>
                <td style={{ padding:"9px 14px" }}><button onClick={()=>del(e.id)} style={{ background:"none",border:"none",color:"#dc2626",cursor:"pointer" }}>×</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function MessRules({ isAdmin }) {
  const { data, updateData } = useApp();
  const [newRule,setNewRule]=useState("");
  const [editing,setEditing]=useState(null);
  const rules=data.messRules||[];
  function addRule() { if(!newRule) return; updateData({...data,messRules:[...rules,newRule]}); setNewRule(""); }
  function delRule(i) { updateData({...data,messRules:rules.filter((_,idx)=>idx!==i)}); }
  function updateRule(i,val) { const nr=[...rules]; nr[i]=val; updateData({...data,messRules:nr}); setEditing(null); }
  return (
    <div style={{ fontFamily:"'Noto Sans Bengali',sans-serif" }}>
      {isAdmin&&(
        <div style={{ ...card,display:"flex",gap:10 }}>
          <input value={newRule} onChange={e=>setNewRule(e.target.value)} placeholder="নতুন নিয়ম লিখুন..." style={{ ...inp,flex:1 }} />
          <button onClick={addRule} style={{ padding:"9px 18px",borderRadius:8,border:"none",background:C.accent,color:"#fff",fontSize:13,cursor:"pointer" }}>Add</button>
        </div>
      )}
      <div style={{ background:"#fff",borderRadius:12,border:`1px solid ${C.border}`,overflow:"hidden" }}>
        <div style={{ padding:"1rem",borderBottom:`1px solid ${C.border}`,background:C.bg }}><h3 style={{ margin:0,fontSize:14,fontWeight:600,color:C.text }}>📜 মেসের নিয়মকানুন</h3></div>
        {rules.map((rule,i)=>(
          <div key={i} style={{ display:"flex",alignItems:"center",gap:10,padding:"12px 1rem",borderBottom:`1px solid ${C.border}` }}>
            <span style={{ width:24,height:24,borderRadius:6,background:"#eff6ff",color:"#1d4ed8",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:600,flexShrink:0 }}>{i+1}</span>
            {editing===i ? (
              <input defaultValue={rule} onBlur={e=>updateRule(i,e.target.value)} autoFocus style={{ ...inp,flex:1 }} />
            ) : (
              <span style={{ flex:1,fontSize:13,color:C.text }}>{rule}</span>
            )}
            {isAdmin&&<div style={{ display:"flex",gap:6 }}>
              <button onClick={()=>setEditing(i)} style={{ background:"none",border:"none",color:C.sub,cursor:"pointer",fontSize:14 }}>✏️</button>
              <button onClick={()=>delRule(i)} style={{ background:"none",border:"none",color:"#dc2626",cursor:"pointer",fontSize:16 }}>×</button>
            </div>}
          </div>
        ))}
        {rules.length===0&&<p style={{ textAlign:"center",padding:"2rem",color:C.sub }}>কোনো নিয়ম নেই</p>}
      </div>
    </div>
  );
}

export function AnnouncementManager() {
  const { data, updateData } = useApp();
  const [text,setText]=useState("");
  function add() { if(!text) return; const a={id:Date.now(),text,active:true,date:new Date().toISOString().split("T")[0]}; updateData({...data,announcements:[...(data.announcements||[]),a]}); setText(""); }
  function toggle(id) { updateData({...data,announcements:(data.announcements||[]).map(a=>a.id===id?{...a,active:!a.active}:a)}); }
  function del(id) { updateData({...data,announcements:(data.announcements||[]).filter(a=>a.id!==id)}); }
  return (
    <div style={{ fontFamily:"'Noto Sans Bengali',sans-serif" }}>
      <div style={{ ...card,display:"flex",gap:10 }}>
        <input value={text} onChange={e=>setText(e.target.value)} placeholder="ঘোষণার text লিখুন — সবার screen এ দেখাবে..." style={{ ...inp,flex:1 }} />
        <button onClick={add} style={{ padding:"9px 18px",borderRadius:8,border:"none",background:C.accent,color:"#fff",fontSize:13,cursor:"pointer" }}>Add</button>
      </div>
      <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
        {(data.announcements||[]).map(a=>(
          <div key={a.id} style={{ background:"#fff",borderRadius:10,padding:"0.875rem 1rem",border:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center" }}>
            <div>
              <p style={{ margin:"0 0 3px",fontSize:13,color:C.text }}>📣 {a.text}</p>
              <p style={{ margin:0,fontSize:11,color:C.sub }}>{a.date}</p>
            </div>
            <div style={{ display:"flex",gap:8 }}>
              <button onClick={()=>toggle(a.id)} style={{ padding:"5px 12px",borderRadius:6,border:`1px solid ${C.border}`,background:a.active?"#dcfce7":"#f3f4f6",color:a.active?"#166534":C.sub,fontSize:12,cursor:"pointer" }}>{a.active?"Active":"Inactive"}</button>
              <button onClick={()=>del(a.id)} style={{ background:"none",border:"none",color:"#dc2626",cursor:"pointer",fontSize:18 }}>×</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MaintenanceManager() {
  const { data, updateData } = useApp();
  function resolve(id) { updateData({...data,maintenanceRequests:(data.maintenanceRequests||[]).map(r=>r.id===id?{...r,status:"resolved"}:r)}); }
  return (
    <div style={{ fontFamily:"'Noto Sans Bengali',sans-serif" }}>
      {(data.maintenanceRequests||[]).length===0&&<div style={{ ...card,textAlign:"center" }}><p style={{ color:C.sub }}>কোনো মেরামত request নেই</p></div>}
      <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
        {(data.maintenanceRequests||[]).map(r=>{
          const m=(data.members||[]).find(mb=>mb.id===r.memberId);
          return (
            <div key={r.id} style={{ background:"#fff",borderRadius:12,padding:"1rem",border:`1px solid ${C.border}`,borderLeft:`4px solid ${r.status==="pending"?"#f59e0b":"#10b981"}` }}>
              <div style={{ display:"flex",justifyContent:"space-between" }}>
                <div>
                  <h3 style={{ margin:"0 0 4px",fontSize:14,color:C.text }}>{r.title}</h3>
                  <p style={{ margin:"0 0 5px",fontSize:13,color:C.sub }}>{r.description}</p>
                  <p style={{ margin:0,fontSize:11,color:"#9ca3af" }}>{m?.name} · Room {r.room} · {r.date}</p>
                </div>
                <span style={{ fontSize:11,padding:"3px 8px",borderRadius:6,background:r.status==="pending"?"#fef3c7":"#dcfce7",color:r.status==="pending"?"#92400e":"#166534" }}>{r.status==="pending"?"Pending":"Resolved"}</span>
              </div>
              {r.status==="pending"&&<button onClick={()=>resolve(r.id)} style={{ marginTop:8,padding:"6px 16px",borderRadius:8,border:"none",background:"#10b981",color:"#fff",fontSize:12,cursor:"pointer" }}>✓ Resolved</button>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PollManager() {
  const { data, updateData } = useApp();
  const [form,setForm]=useState({question:"",options:["",""]});
  function addOption() { setForm({...form,options:[...form.options,""]}); }
  function updateOption(i,val) { const o=[...form.options]; o[i]=val; setForm({...form,options:o}); }
  function createPoll() {
    if(!form.question||form.options.filter(o=>o).length<2) return;
    const p={id:Date.now(),question:form.question,options:form.options.filter(o=>o).map(o=>({text:o,votes:[]})),active:true,date:new Date().toISOString().split("T")[0]};
    updateData({...data,polls:[...(data.polls||[]),p]});
    setForm({question:"",options:["",""]});
  }
  function togglePoll(id) { updateData({...data,polls:(data.polls||[]).map(p=>p.id===id?{...p,active:!p.active}:p)}); }
  function delPoll(id) { updateData({...data,polls:(data.polls||[]).filter(p=>p.id!==id)}); }
  return (
    <div style={{ fontFamily:"'Noto Sans Bengali',sans-serif" }}>
      <div style={card}>
        <h3 style={{ margin:"0 0 12px",fontSize:14,color:C.text }}>নতুন Poll তৈরি করুন</h3>
        <input value={form.question} onChange={e=>setForm({...form,question:e.target.value})} placeholder="প্রশ্ন লিখুন..." style={{ ...inp,marginBottom:10 }} />
        {form.options.map((o,i)=>(
          <input key={i} value={o} onChange={e=>updateOption(i,e.target.value)} placeholder={`Option ${i+1}`} style={{ ...inp,marginBottom:6 }} />
        ))}
        <div style={{ display:"flex",gap:8,marginTop:8 }}>
          <button onClick={addOption} style={{ padding:"7px 14px",borderRadius:8,border:`1px solid ${C.border}`,background:"transparent",color:C.sub,fontSize:12,cursor:"pointer" }}>+ Option</button>
          <button onClick={createPoll} style={{ padding:"7px 18px",borderRadius:8,border:"none",background:C.accent,color:"#fff",fontSize:13,cursor:"pointer" }}>Create</button>
        </div>
      </div>
      <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
        {(data.polls||[]).map(p=>(
          <div key={p.id} style={{ background:"#fff",borderRadius:12,padding:"1rem",border:`1px solid ${C.border}` }}>
            <div style={{ display:"flex",justifyContent:"space-between",marginBottom:10 }}>
              <h3 style={{ margin:0,fontSize:14,color:C.text }}>{p.question}</h3>
              <div style={{ display:"flex",gap:8 }}>
                <button onClick={()=>togglePoll(p.id)} style={{ padding:"4px 10px",borderRadius:6,border:`1px solid ${C.border}`,background:p.active?"#dcfce7":"#f3f4f6",color:p.active?"#166534":C.sub,fontSize:11,cursor:"pointer" }}>{p.active?"Active":"Closed"}</button>
                <button onClick={()=>delPoll(p.id)} style={{ background:"none",border:"none",color:"#dc2626",cursor:"pointer" }}>×</button>
              </div>
            </div>
            {p.options.map((o,i)=>{
              const totalVotes=p.options.reduce((s,opt)=>s+(opt.votes?.length||0),0);
              const pct=totalVotes>0?Math.round(((o.votes?.length||0)/totalVotes)*100):0;
              return (
                <div key={i} style={{ marginBottom:6 }}>
                  <div style={{ display:"flex",justifyContent:"space-between",marginBottom:3 }}>
                    <span style={{ fontSize:12,color:C.text }}>{o.text}</span>
                    <span style={{ fontSize:12,color:C.sub }}>{o.votes?.length||0} votes ({pct}%)</span>
                  </div>
                  <div style={{ height:6,background:"#f3f4f6",borderRadius:3 }}><div style={{ height:6,background:C.accent,borderRadius:3,width:`${pct}%`,transition:"width 0.3s" }} /></div>
                </div>
              );
            })}
            <p style={{ margin:"8px 0 0",fontSize:11,color:C.sub }}>{p.date}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AttendanceManager() {
  const { data, updateData } = useApp();
  const today=new Date().toISOString().split("T")[0];
  const [date,setDate]=useState(today);
  const members=(data.members||[]).filter(m=>m.role==="member");
  const leaves=data.leaveNotices||[];
  const todayLeaves=leaves.filter(l=>l.startDate<=date&&l.endDate>=date);

  function addLeave(memberId,startDate,endDate,reason) {
    const l={id:Date.now(),memberId,startDate,endDate,reason,date:today};
    updateData({...data,leaveNotices:[...leaves,l]});
  }

  return (
    <div style={{ fontFamily:"'Noto Sans Bengali',sans-serif" }}>
      <div style={{ display:"flex",gap:10,marginBottom:"1rem",alignItems:"center" }}>
        <input type="date" value={date} onChange={e=>setDate(e.target.value)} style={{ ...inp,width:180 }} />
        <span style={{ fontSize:13,color:C.sub }}>{todayLeaves.length} জন ছুটিতে</span>
      </div>
      <div style={{ background:"#fff",borderRadius:12,border:`1px solid ${C.border}`,overflow:"hidden",marginBottom:"1rem" }}>
        <div style={{ padding:"0.875rem 1rem",borderBottom:`1px solid ${C.border}`,background:C.bg }}><h3 style={{ margin:0,fontSize:13,fontWeight:600,color:C.text }}>উপস্থিতি - {date}</h3></div>
        <table style={{ width:"100%",borderCollapse:"collapse",fontSize:13 }}>
          <thead><tr style={{ background:C.bg }}>
            {["মেম্বার","রুম","Status"].map(h=><th key={h} style={{ padding:"9px 14px",textAlign:"left",color:C.sub,fontWeight:500,borderBottom:`1px solid ${C.border}` }}>{h}</th>)}
          </tr></thead>
          <tbody>
            {members.map(m=>{
              const onLeave=todayLeaves.some(l=>l.memberId===m.id);
              return (
                <tr key={m.id} style={{ borderBottom:`1px solid ${C.border}` }}>
                  <td style={{ padding:"10px 14px",color:C.text }}>{m.name}</td>
                  <td style={{ padding:"10px 14px",color:C.sub }}>{m.room}</td>
                  <td style={{ padding:"10px 14px" }}><span style={{ fontSize:11,padding:"2px 8px",borderRadius:10,background:onLeave?"#fef3c7":"#dcfce7",color:onLeave?"#92400e":"#166534" }}>{onLeave?"ছুটিতে":"উপস্থিত"}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div style={{ background:"#fff",borderRadius:12,border:`1px solid ${C.border}`,overflow:"hidden" }}>
        <div style={{ padding:"0.875rem 1rem",borderBottom:`1px solid ${C.border}`,background:C.bg }}><h3 style={{ margin:0,fontSize:13,fontWeight:600,color:C.text }}>ছুটির তালিকা</h3></div>
        {leaves.length===0&&<p style={{ textAlign:"center",padding:"1.5rem",color:C.sub,fontSize:12 }}>কোনো ছুটির নোটিশ নেই</p>}
        {[...leaves].reverse().map(l=>{
          const m=members.find(mb=>mb.id===l.memberId);
          return (
            <div key={l.id} style={{ padding:"10px 1rem",borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between" }}>
              <div>
                <p style={{ margin:0,fontSize:13,fontWeight:500,color:C.text }}>{m?.name}</p>
                <p style={{ margin:0,fontSize:11,color:C.sub }}>{l.startDate} → {l.endDate} · {l.reason}</p>
              </div>
              <span style={{ fontSize:11,padding:"2px 8px",borderRadius:6,background:"#fef3c7",color:"#92400e",height:"fit-content" }}>ছুটি</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function MemberProfile({ member, onBack }) {
  const { data } = useApp();
  const myTx=(data.transactions||[]).filter(t=>t.memberId===member.id);
  const myOrders=(data.mealOrders||[]).filter(o=>o.memberId===member.id);
  const myComplaints=(data.complaints||[]).filter(c=>c.memberId===member.id);
  const totalDeposit=myTx.filter(t=>t.type==="deposit"&&t.status==="approved").reduce((s,t)=>s+t.amount,0);
  const totalMeals=myOrders.length;
  const seat=(data.seats||[]).find(s=>s.memberId===member.id);

  return (
    <div style={{ fontFamily:"'Noto Sans Bengali',sans-serif" }}>
      <button onClick={onBack} style={{ display:"flex",alignItems:"center",gap:6,background:"none",border:"none",color:C.accent,cursor:"pointer",fontSize:13,marginBottom:"1rem",padding:0 }}>← মেম্বার লিস্টে ফিরুন</button>
      <div style={{ background:"#fff",borderRadius:12,padding:"1.5rem",border:`1px solid ${C.border}`,marginBottom:"1rem" }}>
        <div style={{ display:"flex",gap:16,alignItems:"center" }}>
          <div style={{ width:60,height:60,borderRadius:14,background:C.accent,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:700,fontSize:24 }}>{member.name[0]}</div>
          <div>
            <h2 style={{ margin:"0 0 4px",fontSize:18,color:C.text }}>{member.name}</h2>
            <p style={{ margin:0,fontSize:13,color:C.sub }}>@{member.username} · {member.phone}</p>
            <p style={{ margin:"2px 0 0",fontSize:12,color:C.sub }}>Room {member.room} {seat?`(${seat.type})`:""}· যোগদান: {member.joinDate}</p>
          </div>
          <div style={{ marginLeft:"auto",textAlign:"right" }}>
            <p style={{ margin:0,fontSize:24,fontWeight:700,color:member.balance<500?"#dc2626":"#059669" }}>৳{member.balance?.toLocaleString()}</p>
            <span style={{ fontSize:11,padding:"2px 8px",borderRadius:6,background:member.mealActive?"#dcfce7":"#fee2e2",color:member.mealActive?"#166534":"#dc2626" }}>{member.mealActive?"Meal চালু":"Meal বন্ধ"}</span>
          </div>
        </div>
      </div>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:10,marginBottom:"1rem" }}>
        {[["মোট জমা",`৳${totalDeposit.toLocaleString()}`,"#4f6ef7"],["মোট Meal",`${totalMeals}টি`,"#f59e0b"],["অভিযোগ",`${myComplaints.length}টি`,"#8b5cf6"]].map(([l,v,c])=>(
          <div key={l} style={{ background:"#fff",borderRadius:10,padding:"0.875rem",border:`1px solid ${C.border}`,borderTop:`3px solid ${c}` }}>
            <p style={{ margin:0,fontSize:18,fontWeight:700,color:c }}>{v}</p>
            <p style={{ margin:"2px 0 0",fontSize:11,color:C.sub }}>{l}</p>
          </div>
        ))}
      </div>
      <div style={{ background:"#fff",borderRadius:12,border:`1px solid ${C.border}`,overflow:"hidden" }}>
        <div style={{ padding:"0.875rem 1rem",borderBottom:`1px solid ${C.border}`,background:C.bg }}><h3 style={{ margin:0,fontSize:13,fontWeight:600,color:C.text }}>লেনদেনের ইতিহাস</h3></div>
        <table style={{ width:"100%",borderCollapse:"collapse",fontSize:12 }}>
          <thead><tr style={{ background:C.bg }}>
            {["বিবরণ","Category","Method","তারিখ","পরিমাণ"].map(h=><th key={h} style={{ padding:"8px 12px",textAlign:"left",color:C.sub,fontWeight:500,borderBottom:`1px solid ${C.border}` }}>{h}</th>)}
          </tr></thead>
          <tbody>
            {[...myTx].reverse().map(t=>(
              <tr key={t.id} style={{ borderBottom:`1px solid ${C.border}` }}>
                <td style={{ padding:"8px 12px",color:C.text }}>{t.note}</td>
                <td style={{ padding:"8px 12px" }}><span style={{ fontSize:10,background:"#eff6ff",color:"#1d4ed8",padding:"1px 5px",borderRadius:3 }}>{t.category||"-"}</span></td>
                <td style={{ padding:"8px 12px",color:C.sub }}>{t.method}</td>
                <td style={{ padding:"8px 12px",color:C.sub }}>{t.date}</td>
                <td style={{ padding:"8px 12px",fontWeight:600,color:t.amount>0?"#059669":"#dc2626" }}>{t.amount>0?"+":""}৳{Math.abs(t.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function DailySummary() {
  const { data } = useApp();
  const today=new Date().toISOString().split("T")[0];
  const todayOrders=(data.mealOrders||[]).filter(o=>o.date===today);
  const todayTx=(data.transactions||[]).filter(t=>t.date===today);
  const todayIncome=todayTx.filter(t=>t.type==="deposit"&&t.status==="approved").reduce((s,t)=>s+t.amount,0);
  const todayExpense=(data.expenses||[]).filter(e=>e.date===today).reduce((s,e)=>s+e.amount,0);
  const members=(data.members||[]).filter(m=>m.role==="member");

  return (
    <div style={{ fontFamily:"'Noto Sans Bengali',sans-serif" }}>
      <h3 style={{ margin:"0 0 1rem",fontSize:15,color:C.text }}>📋 আজকের সারাংশ — {today}</h3>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12,marginBottom:"1.25rem" }}>
        {[["দুপুর Meal",`${todayOrders.filter(o=>o.meal==="lunch").length} জন`,"#f59e0b"],["রাত Meal",`${todayOrders.filter(o=>o.meal==="dinner").length} জন`,"#8b5cf6"],["আজকের Income",`৳${todayIncome.toLocaleString()}`,"#10b981"],["আজকের Expense",`৳${todayExpense.toLocaleString()}`,"#ef4444"]].map(([l,v,c])=>(
          <div key={l} style={{ background:"#fff",borderRadius:10,padding:"1rem",border:`1px solid ${C.border}`,borderTop:`3px solid ${c}` }}>
            <p style={{ margin:0,fontSize:20,fontWeight:700,color:c }}>{v}</p>
            <p style={{ margin:"3px 0 0",fontSize:11,color:C.sub }}>{l}</p>
          </div>
        ))}
      </div>
      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:14 }}>
        <div style={{ background:"#fff",borderRadius:12,border:`1px solid ${C.border}`,overflow:"hidden" }}>
          <div style={{ padding:"0.875rem 1rem",borderBottom:`1px solid ${C.border}`,background:C.bg }}><h3 style={{ margin:0,fontSize:13,fontWeight:600,color:C.text }}>আজকের Meal List</h3></div>
          {todayOrders.length===0&&<p style={{ textAlign:"center",padding:"1.5rem",color:C.sub,fontSize:12 }}>কোনো order নেই</p>}
          {todayOrders.map(o=>{
            const m=members.find(mb=>mb.id===o.memberId);
            return (
              <div key={o.id} style={{ display:"flex",justifyContent:"space-between",padding:"8px 1rem",borderBottom:`1px solid ${C.border}` }}>
                <span style={{ fontSize:13,color:C.text }}>{m?.name}</span>
                <span style={{ fontSize:11,padding:"2px 8px",borderRadius:6,background:o.meal==="lunch"?"#fef3c7":"#ede9fe",color:o.meal==="lunch"?"#92400e":"#5b21b6" }}>{o.meal==="lunch"?"☀️ দুপুর":"🌙 রাত"}</span>
              </div>
            );
          })}
        </div>
        <div style={{ background:"#fff",borderRadius:12,border:`1px solid ${C.border}`,overflow:"hidden" }}>
          <div style={{ padding:"0.875rem 1rem",borderBottom:`1px solid ${C.border}`,background:C.bg }}><h3 style={{ margin:0,fontSize:13,fontWeight:600,color:C.text }}>আজকের Transaction</h3></div>
          {todayTx.length===0&&<p style={{ textAlign:"center",padding:"1.5rem",color:C.sub,fontSize:12 }}>কোনো লেনদেন নেই</p>}
          {todayTx.map(t=>{
            const m=members.find(mb=>mb.id===t.memberId);
            return (
              <div key={t.id} style={{ display:"flex",justifyContent:"space-between",padding:"8px 1rem",borderBottom:`1px solid ${C.border}` }}>
                <div>
                  <p style={{ margin:0,fontSize:12,color:C.text }}>{m?.name}</p>
                  <p style={{ margin:0,fontSize:10,color:C.sub }}>{t.method}</p>
                </div>
                <span style={{ fontSize:13,fontWeight:600,color:t.amount>0?"#059669":"#dc2626" }}>{t.amount>0?"+":""}৳{Math.abs(t.amount)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default BazarTracker;
