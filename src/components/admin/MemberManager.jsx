import { useState } from "react";
import { useApp } from "../../App";

const C = { accent:"#4f6ef7", border:"#e5e7eb", bg:"#f9fafb", text:"#1f2937", sub:"#6b7280" };
const inp = { width:"100%", padding:"9px 12px", borderRadius:8, border:`1px solid ${C.border}`, background:"#fff", color:C.text, fontSize:13, boxSizing:"border-box", outline:"none", fontFamily:"'Noto Sans Bengali',sans-serif" };

export default function MemberManager({ onMemberClick }) {
  const { data, updateData } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");
  const [roomFilter, setRoomFilter] = useState("all");
  const [form, setForm] = useState({ name:"", username:"", password:"1234", phone:"", room:"", foodPref:"normal", allergies:"" });
  const [addBalance, setAddBalance] = useState({});

  const members = (data.members||[]).filter(m => m.role==="member" && m.status!=="former" &&
    (search===""|| m.name.toLowerCase().includes(search.toLowerCase()) || m.username?.includes(search)) &&
    (roomFilter==="all" || m.room===roomFilter)
  );
  const rooms = [...new Set((data.members||[]).filter(m=>m.role==="member").map(m=>m.room))];

  function addMember() {
    if (!form.name || !form.username) return;
    const nm = { ...form, id:Date.now(), role:"member", balance:0, mealActive:false, joinDate:new Date().toISOString().split("T")[0], status:"active" };
    updateData({ ...data, members:[...data.members, nm] });
    setForm({ name:"", username:"", password:"1234", phone:"", room:"", foodPref:"normal", allergies:"" });
    setShowAdd(false);
  }

  function removeMember(id) {
    if (!confirm("এই মেম্বারকে remove করবেন? তার record former members এ রাখা হবে।")) return;
    const member = data.members.find(m=>m.id===id);
    const former = { ...member, status:"former", leaveDate:new Date().toISOString().split("T")[0] };
    updateData({ ...data, members:data.members.filter(m=>m.id!==id), formerMembers:[...(data.formerMembers||[]), former] });
  }

  function toggleMeal(id) {
    updateData({ ...data, members:data.members.map(m => m.id===id ? {...m, mealActive:!m.mealActive} : m) });
  }

  function doAddBalance(memberId) {
    const amount = parseInt(addBalance[memberId]||0);
    if (!amount || amount<=0) return;
    const tx = { id:Date.now(), memberId, type:"deposit", amount, note:"Admin direct add", txId:"ADMIN"+Date.now(), status:"approved", method:"Cash", date:new Date().toISOString().split("T")[0], category:"Advance Payment" };
    const updM = data.members.map(m => m.id===memberId ? { ...m, balance:m.balance+amount, mealActive: m.balance+amount>=data.settings.depositRequired || m.mealActive } : m);
    updateData({ ...data, members:updM, transactions:[...(data.transactions||[]), tx] });
    setAddBalance({...addBalance,[memberId]:""});
  }

  return (
    <div style={{ fontFamily:"'Noto Sans Bengali',sans-serif", marginBottom:"1.5rem" }}>
      <div style={{ display:"flex", gap:8, marginBottom:"1rem", flexWrap:"wrap" }}>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 মেম্বার খুঁজুন..." style={{ ...inp, width:200 }} />
        <select value={roomFilter} onChange={e=>setRoomFilter(e.target.value)} style={{ ...inp, width:140 }}>
          <option value="all">সব রুম</option>
          {rooms.map(r=><option key={r} value={r}>Room {r}</option>)}
        </select>
        <button onClick={()=>setShowAdd(!showAdd)} style={{ marginLeft:"auto", padding:"9px 18px", borderRadius:8, border:"none", background:C.accent, color:"#fff", fontSize:13, fontWeight:600, cursor:"pointer" }}>+ নতুন মেম্বার</button>
      </div>

      {showAdd && (
        <div style={{ background:"#fff", borderRadius:12, padding:"1.25rem", marginBottom:"1rem", border:`1px solid ${C.border}` }}>
          <h3 style={{ margin:"0 0 1rem", fontSize:15, color:C.text }}>নতুন মেম্বার</h3>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10 }}>
            {[["নাম","name","পূর্ণ নাম"],["Username","username","username"],["Password","password","password"],["ফোন","phone","01XXXXXXXXX"],["রুম","room","101"],["Allergy","allergies","থাকলে লিখুন"]].map(([label,key,ph])=>(
              <div key={key}>
                <label style={{ display:"block", color:C.sub, fontSize:12, marginBottom:4 }}>{label}</label>
                <input value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})} placeholder={ph} style={inp} />
              </div>
            ))}
          </div>
          <div style={{ marginTop:10, display:"flex", gap:8, alignItems:"flex-end" }}>
            <div style={{ flex:1 }}>
              <label style={{ display:"block", color:C.sub, fontSize:12, marginBottom:4 }}>খাবার পছন্দ</label>
              <select value={form.foodPref} onChange={e=>setForm({...form,foodPref:e.target.value})} style={inp}>
                <option value="normal">স্বাভাবিক</option>
                <option value="spicy">ঝাল বেশি</option>
                <option value="less_spicy">ঝাল কম</option>
                <option value="no_spicy">ঝাল নেই</option>
              </select>
            </div>
            <button onClick={addMember} style={{ padding:"9px 20px", borderRadius:8, border:"none", background:"#10b981", color:"#fff", fontSize:13, fontWeight:600, cursor:"pointer" }}>যোগ করুন</button>
            <button onClick={()=>setShowAdd(false)} style={{ padding:"9px 16px", borderRadius:8, border:`1px solid ${C.border}`, background:"transparent", color:C.sub, fontSize:13, cursor:"pointer" }}>বাতিল</button>
          </div>
        </div>
      )}

      <div style={{ background:"#fff", borderRadius:12, border:`1px solid ${C.border}`, overflow:"hidden" }}>
        <div style={{ padding:"0.75rem 1rem", borderBottom:`1px solid ${C.border}`, background:C.bg, display:"flex", justifyContent:"space-between" }}>
          <h3 style={{ margin:0, fontSize:13, fontWeight:600, color:C.text }}>মেম্বার তালিকা ({members.length} জন)</h3>
        </div>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead>
            <tr style={{ background:C.bg }}>
              {["মেম্বার","রুম","ব্যালেন্স","Meal","টাকা Add","Action"].map(h=>(
                <th key={h} style={{ padding:"9px 14px", textAlign:"left", color:C.sub, fontWeight:500, borderBottom:`1px solid ${C.border}`, whiteSpace:"nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {members.map(m=>(
              <tr key={m.id} style={{ borderBottom:`1px solid ${C.border}` }}>
                <td style={{ padding:"11px 14px" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{ width:34, height:34, borderRadius:8, background:C.accent, display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontWeight:700, fontSize:13, flexShrink:0 }}>{m.name[0]}</div>
                    <div>
                      <button onClick={()=>onMemberClick&&onMemberClick(m)} style={{ background:"none", border:"none", padding:0, cursor:"pointer", fontSize:13, fontWeight:600, color:C.accent, fontFamily:"'Noto Sans Bengali',sans-serif" }}>{m.name}</button>
                      <p style={{ margin:0, fontSize:11, color:C.sub }}>@{m.username} · {m.phone}</p>
                    </div>
                  </div>
                </td>
                <td style={{ padding:"11px 14px", color:C.text }}>{m.room}</td>
                <td style={{ padding:"11px 14px" }}>
                  <span style={{ fontSize:14, fontWeight:700, color:m.balance<500?"#dc2626":m.balance<1000?"#d97706":"#059669" }}>
                    ৳{m.balance?.toLocaleString()}
                  </span>
                  {m.balance<(data.settings?.criticalBalanceAlert||200)&&<span style={{ display:"block", fontSize:9, color:"#dc2626" }}>🔴 Critical</span>}
                  {m.balance>=(data.settings?.criticalBalanceAlert||200)&&m.balance<(data.settings?.lowBalanceAlert||500)&&<span style={{ display:"block", fontSize:9, color:"#d97706" }}>🟡 Low</span>}
                </td>
                <td style={{ padding:"11px 14px" }}>
                  <button onClick={()=>toggleMeal(m.id)} style={{ padding:"4px 12px", borderRadius:20, border:"none", cursor:"pointer", fontSize:11, fontWeight:600, background:m.mealActive?"#dcfce7":"#fee2e2", color:m.mealActive?"#166534":"#dc2626", fontFamily:"'Noto Sans Bengali',sans-serif" }}>
                    {m.mealActive?"● চালু":"○ বন্ধ"}
                  </button>
                </td>
                <td style={{ padding:"11px 14px" }}>
                  <div style={{ display:"flex", gap:5 }}>
                    <input type="number" placeholder="৳" value={addBalance[m.id]||""} onChange={e=>setAddBalance({...addBalance,[m.id]:e.target.value})} style={{ ...inp, width:75 }} />
                    <button onClick={()=>doAddBalance(m.id)} style={{ padding:"6px 10px", borderRadius:7, border:"none", background:C.accent, color:"#fff", fontSize:12, cursor:"pointer" }}>Add</button>
                  </div>
                </td>
                <td style={{ padding:"11px 14px" }}>
                  <button onClick={()=>removeMember(m.id)} style={{ padding:"5px 10px", borderRadius:7, border:"1px solid #fecaca", background:"transparent", color:"#dc2626", fontSize:11, cursor:"pointer" }}>Remove</button>
                </td>
              </tr>
            ))}
            {members.length===0&&<tr><td colSpan={6} style={{ textAlign:"center", padding:"2rem", color:C.sub }}>কোনো মেম্বার নেই</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PasswordManager() {
  const { data, updateData } = useApp();
  const [selected, setSelected] = useState("");
  const [newPass, setNewPass] = useState("");
  const [msg, setMsg] = useState("");
  const members = (data.members||[]).filter(m=>m.role==="member");

  function changePass() {
    if(!selected||!newPass||newPass.length<4){setMsg("কমপক্ষে ৪ অক্ষরের password দিন");return;}
    const updM = data.members.map(m=>parseInt(selected)===m.id?{...m,password:newPass}:m);
    updateData({...data,members:updM});
    setMsg("✓ Password পরিবর্তন হয়েছে!");
    setSelected(""); setNewPass("");
    setTimeout(()=>setMsg(""),2000);
  }

  return (
    <div style={{ background:"#fff", borderRadius:12, padding:"1.25rem", border:`1px solid ${C.border}`, marginBottom:"1.5rem", fontFamily:"'Noto Sans Bengali',sans-serif" }}>
      <h3 style={{ margin:"0 0 1rem", fontSize:14, color:C.text }}>🔑 Member Password পরিবর্তন</h3>
      {msg&&<div style={{ background:"#f0fdf4", border:"1px solid #86efac", borderRadius:8, padding:"8px 12px", marginBottom:10, fontSize:13, color:"#166534" }}>{msg}</div>}
      <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
        <select value={selected} onChange={e=>setSelected(e.target.value)} style={{ ...inp, flex:1 }}>
          <option value="">মেম্বার বেছে নিন</option>
          {members.map(m=><option key={m.id} value={m.id}>{m.name} (@{m.username})</option>)}
        </select>
        <input value={newPass} onChange={e=>setNewPass(e.target.value)} placeholder="নতুন password" style={{ ...inp, flex:1 }} />
        <button onClick={changePass} style={{ padding:"9px 18px", borderRadius:8, border:"none", background:C.accent, color:"#fff", fontSize:13, cursor:"pointer" }}>পরিবর্তন করুন</button>
      </div>
    </div>
  );
}

export function FormerMembers() {
  const { data } = useApp();
  const former = data.formerMembers||[];
  return (
    <div style={{ fontFamily:"'Noto Sans Bengali',sans-serif" }}>
      <div style={{ background:"#fff", borderRadius:12, border:`1px solid ${C.border}`, overflow:"hidden" }}>
        <div style={{ padding:"0.875rem 1rem", borderBottom:`1px solid ${C.border}`, background:C.bg }}>
          <h3 style={{ margin:0, fontSize:13, fontWeight:600, color:C.text }}>চলে যাওয়া মেম্বার ({former.length} জন)</h3>
        </div>
        {former.length===0&&<p style={{ textAlign:"center", padding:"1.5rem", color:C.sub, fontSize:12 }}>কোনো former member নেই</p>}
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead><tr style={{ background:C.bg }}>
            {["নাম","রুম","ফোন","যোগদান","ছেড়েছে"].map(h=><th key={h} style={{ padding:"9px 14px", textAlign:"left", color:C.sub, fontWeight:500, borderBottom:`1px solid ${C.border}` }}>{h}</th>)}
          </tr></thead>
          <tbody>
            {former.map(m=>(
              <tr key={m.id} style={{ borderBottom:`1px solid ${C.border}` }}>
                <td style={{ padding:"9px 14px", color:C.text }}>{m.name}</td>
                <td style={{ padding:"9px 14px", color:C.sub }}>{m.room}</td>
                <td style={{ padding:"9px 14px", color:C.sub }}>{m.phone}</td>
                <td style={{ padding:"9px 14px", color:C.sub }}>{m.joinDate}</td>
                <td style={{ padding:"9px 14px", color:"#dc2626" }}>{m.leaveDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
