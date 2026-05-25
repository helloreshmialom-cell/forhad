import { useState } from "react";
import { useApp } from "../../App";

const C = { accent:"#4f6ef7", border:"#e5e7eb", bg:"#f9fafb", text:"#1f2937", sub:"#6b7280" };
const inp = { width:"100%", padding:"9px 12px", borderRadius:8, border:`1px solid ${C.border}`, background:"#fff", color:C.text, fontSize:13, boxSizing:"border-box", outline:"none", fontFamily:"'Noto Sans Bengali',sans-serif" };

export default function SeatManager() {
  const { data, updateData } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ number:"", type:"single", floor:"1" });
  const [filter, setFilter] = useState("all");

  const seats = (data.seats||[]).filter(s=>filter==="all"||s.status===filter);

  function addSeat() {
    if(!form.number) return;
    const ns = { id:Date.now(), ...form, status:"available", memberId:null };
    updateData({...data, seats:[...(data.seats||[]), ns]});
    setForm({number:"",type:"single",floor:"1"}); setShowAdd(false);
  }

  function assignSeat(seatId, memberId) {
    updateData({...data, seats:(data.seats||[]).map(s=>s.id===seatId?{...s, memberId:memberId?parseInt(memberId):null, status:memberId?"occupied":"available"}:s)});
  }

  function removeSeat(id) {
    if(!confirm("এই সিট remove করবেন?")) return;
    updateData({...data, seats:(data.seats||[]).filter(s=>s.id!==id)});
  }

  const members = (data.members||[]).filter(m=>m.role==="member");
  const available = (data.seats||[]).filter(s=>s.status==="available").length;
  const occupied = (data.seats||[]).filter(s=>s.status==="occupied").length;

  return (
    <div style={{ fontFamily:"'Noto Sans Bengali',sans-serif" }}>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))", gap:10, marginBottom:"1rem" }}>
        {[["মোট সিট",(data.seats||[]).length+"টি","#4f6ef7"],["দখলকৃত",occupied+"টি","#ef4444"],["খালি",available+"টি","#10b981"]].map(([l,v,c])=>(
          <div key={l} style={{ background:"#fff", borderRadius:10, padding:"0.875rem", border:`1px solid ${C.border}`, borderTop:`3px solid ${c}` }}>
            <p style={{ margin:0, fontSize:20, fontWeight:700, color:c }}>{v}</p>
            <p style={{ margin:"2px 0 0", fontSize:12, color:C.sub }}>{l}</p>
          </div>
        ))}
      </div>

      <div style={{ display:"flex", gap:8, marginBottom:"1rem", flexWrap:"wrap" }}>
        {[["all","সব"],["available","খালি"],["occupied","দখলকৃত"]].map(([v,l])=>(
          <button key={v} onClick={()=>setFilter(v)} style={{ padding:"7px 14px", borderRadius:8, border:`1px solid ${filter===v?C.accent:C.border}`, background:filter===v?"#eff6ff":"#fff", color:filter===v?C.accent:C.sub, fontSize:12, cursor:"pointer" }}>{l}</button>
        ))}
        <button onClick={()=>setShowAdd(!showAdd)} style={{ marginLeft:"auto", padding:"7px 16px", borderRadius:8, border:"none", background:C.accent, color:"#fff", fontSize:12, cursor:"pointer" }}>+ নতুন সিট</button>
      </div>

      {showAdd&&(
        <div style={{ background:"#fff", borderRadius:12, padding:"1rem", marginBottom:"1rem", border:`1px solid ${C.border}` }}>
          <div style={{ display:"flex", gap:10 }}>
            <div style={{ flex:1 }}><label style={{ display:"block", color:C.sub, fontSize:12, marginBottom:4 }}>সিট/রুম নম্বর</label><input value={form.number} onChange={e=>setForm({...form,number:e.target.value})} placeholder="101" style={inp} /></div>
            <div style={{ flex:1 }}><label style={{ display:"block", color:C.sub, fontSize:12, marginBottom:4 }}>ধরন</label>
              <select value={form.type} onChange={e=>setForm({...form,type:e.target.value})} style={inp}>
                <option value="single">Single</option><option value="double">Double</option><option value="triple">Triple</option>
              </select>
            </div>
            <div style={{ flex:1 }}><label style={{ display:"block", color:C.sub, fontSize:12, marginBottom:4 }}>তলা</label><input value={form.floor} onChange={e=>setForm({...form,floor:e.target.value})} placeholder="1" style={inp} /></div>
          </div>
          <button onClick={addSeat} style={{ marginTop:10, padding:"8px 18px", borderRadius:8, border:"none", background:"#10b981", color:"#fff", fontSize:13, cursor:"pointer" }}>যোগ করুন</button>
        </div>
      )}

      {/* Seat Grid */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))", gap:10 }}>
        {seats.map(seat=>{
          const member = members.find(m=>m.id===seat.memberId);
          return (
            <div key={seat.id} style={{ background:"#fff", borderRadius:12, padding:"1rem", border:`1px solid ${C.border}`, borderTop:`3px solid ${seat.status==="occupied"?"#ef4444":"#10b981"}` }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                <div>
                  <p style={{ margin:0, fontSize:15, fontWeight:700, color:C.text }}>Room {seat.number}</p>
                  <p style={{ margin:0, fontSize:11, color:C.sub }}>{seat.type} · {seat.floor} তলা</p>
                </div>
                <span style={{ fontSize:11, padding:"2px 8px", borderRadius:6, background:seat.status==="occupied"?"#fee2e2":"#dcfce7", color:seat.status==="occupied"?"#dc2626":"#166534" }}>
                  {seat.status==="occupied"?"দখলকৃত":"খালি"}
                </span>
              </div>
              {member&&<div style={{ background:"#f9fafb", borderRadius:8, padding:"6px 10px", marginBottom:8 }}>
                <p style={{ margin:0, fontSize:12, fontWeight:600, color:C.text }}>{member.name}</p>
                <p style={{ margin:0, fontSize:11, color:C.sub }}>{member.phone}</p>
              </div>}
              <select onChange={e=>assignSeat(seat.id,e.target.value)} value={seat.memberId||""} style={{ ...inp, fontSize:12 }}>
                <option value="">-- খালি রাখুন --</option>
                {members.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
              <button onClick={()=>removeSeat(seat.id)} style={{ marginTop:6, width:"100%", padding:"5px", borderRadius:6, border:`1px solid #fecaca`, background:"transparent", color:"#dc2626", fontSize:11, cursor:"pointer" }}>Remove</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
