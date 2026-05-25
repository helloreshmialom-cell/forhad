import { useState } from "react";
import { useApp } from "../App";
import { MealOrder, MemberBalance, PaymentRequest, MemberNotice, GroupChat, MemberComplaints, MemberMenu, MealRating, MaintenanceRequest, MessRulesView, PollVoting } from "../components/member/MemberComponents";

const TABS = [
  { id:"home", label:"হোম", icon:"🏠" },
  { id:"meal", label:"খাবার", icon:"🍽️" },
  { id:"balance", label:"ব্যালেন্স", icon:"💰" },
  { id:"payment", label:"পেমেন্ট", icon:"📱" },
  { id:"menu", label:"মেনু", icon:"📋" },
  { id:"notice", label:"নোটিশ", icon:"📢" },
  { id:"chat", label:"চ্যাট", icon:"💬" },
  { id:"complaint", label:"অভিযোগ", icon:"⚠️" },
  { id:"rating", label:"Rating", icon:"⭐" },
  { id:"maintenance", label:"মেরামত", icon:"🔧" },
  { id:"rules", label:"নিয়ম", icon:"📜" },
  { id:"polls", label:"Poll", icon:"🗳️" },
];

const C = { sidebar:"#1e2a4a", accent:"#4f6ef7", border:"#e5e7eb", bg:"#f0f2f5", white:"#fff", text:"#1f2937", sub:"#6b7280" };

export default function MemberDashboard() {
  const { data, currentUser, logout } = useApp();
  const [activeTab, setActiveTab] = useState("home");
  const member = (data.members||[]).find(m=>m.id===currentUser.id);
  const unreadNotices = (data.notices||[]).filter(n=>n.status==="active"&&(n.targetAll||n.targetMembers?.includes(currentUser.id))).length;
  const activeAnnouncement = (data.announcements||[]).find(a=>a.active);

  return (
    <div style={{ display:"flex", minHeight:"100vh", background:C.bg, fontFamily:"'Noto Sans Bengali',sans-serif" }}>
      <div style={{ width:210, background:C.sidebar, display:"flex", flexDirection:"column", position:"fixed", top:0, left:0, bottom:0, zIndex:100, overflowX:"hidden" }}>
        <div style={{ padding:"1rem", borderBottom:"1px solid rgba(255,255,255,0.08)" }}>
          <p style={{ margin:0, fontSize:13, fontWeight:700, color:"#fff" }}>{data.settings?.messName}</p>
          <p style={{ margin:0, fontSize:10, color:"rgba(255,255,255,0.4)" }}>Member Panel</p>
        </div>
        <nav style={{ flex:1, padding:"0.5rem", overflowY:"auto" }}>
          {TABS.map(t=>(
            <div key={t.id} onClick={()=>setActiveTab(t.id)} style={{ display:"flex", alignItems:"center", gap:10, padding:"9px 10px", borderRadius:8, cursor:"pointer", marginBottom:2, background:activeTab===t.id?"rgba(79,110,247,0.25)":"transparent", borderLeft:activeTab===t.id?"3px solid #4f6ef7":"3px solid transparent", color:activeTab===t.id?"#fff":"rgba(255,255,255,0.6)", fontSize:12.5, fontWeight:activeTab===t.id?600:400, fontFamily:"'Noto Sans Bengali',sans-serif" }}>
              <span style={{ fontSize:15 }}>{t.icon}</span>
              <span style={{ flex:1 }}>{t.label}</span>
              {t.id==="notice"&&unreadNotices>0&&<span style={{ background:"#ef4444", color:"#fff", borderRadius:10, fontSize:10, padding:"1px 5px" }}>{unreadNotices}</span>}
            </div>
          ))}
        </nav>
        <div style={{ padding:"0.875rem", borderTop:"1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:"0.625rem" }}>
            <div style={{ width:32,height:32,borderRadius:8,background:C.accent,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:700,fontSize:13,flexShrink:0 }}>{member?.name?.[0]}</div>
            <div>
              <p style={{ margin:0, fontSize:12, fontWeight:600, color:"#fff" }}>{member?.name}</p>
              <p style={{ margin:0, fontSize:10, color:"rgba(255,255,255,0.4)" }}>Room {member?.room}</p>
            </div>
          </div>
          <button onClick={logout} style={{ width:"100%", padding:"6px", borderRadius:7, border:"1px solid rgba(255,255,255,0.15)", background:"transparent", color:"rgba(255,255,255,0.6)", fontSize:12, cursor:"pointer", fontFamily:"'Noto Sans Bengali',sans-serif" }}>লগআউট</button>
        </div>
      </div>

      <div style={{ flex:1, marginLeft:210, display:"flex", flexDirection:"column" }}>
        {activeAnnouncement&&(
          <div style={{ background:"linear-gradient(135deg,#4f6ef7,#2d3561)", padding:"8px 1.5rem", display:"flex", alignItems:"center", gap:10 }}>
            <span style={{ fontSize:13 }}>📣</span>
            <p style={{ margin:0, color:"#fff", fontSize:13, fontFamily:"'Noto Sans Bengali',sans-serif" }}>{activeAnnouncement.text}</p>
          </div>
        )}
        <div style={{ background:C.white, borderBottom:`1px solid ${C.border}`, padding:"0 1.5rem", height:56, display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:50, boxShadow:"0 1px 4px rgba(0,0,0,0.06)" }}>
          <h2 style={{ margin:0, fontSize:15, fontWeight:600, color:C.text }}>{TABS.find(t=>t.id===activeTab)?.icon} {TABS.find(t=>t.id===activeTab)?.label}</h2>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            {member?.balance<500&&<span style={{ fontSize:11, background:"#fee2e2", color:"#dc2626", padding:"4px 10px", borderRadius:6 }}>⚠️ কম ব্যালেন্স</span>}
            <div style={{ textAlign:"right" }}>
              <p style={{ margin:0, fontSize:16, fontWeight:700, color:member?.balance<500?"#dc2626":"#059669" }}>৳{member?.balance?.toLocaleString()}</p>
              <p style={{ margin:0, fontSize:10, color:C.sub }}>ব্যালেন্স</p>
            </div>
          </div>
        </div>

        <div style={{ flex:1, padding:"1.25rem", overflowY:"auto" }}>
          {activeTab==="home" && <MemberHome member={member} data={data} currentUser={currentUser} />}
          {activeTab==="meal" && <MealOrder />}
          {activeTab==="balance" && <MemberBalance />}
          {activeTab==="payment" && <PaymentRequest />}
          {activeTab==="menu" && <MemberMenu />}
          {activeTab==="notice" && <MemberNotice />}
          {activeTab==="chat" && <GroupChat />}
          {activeTab==="complaint" && <MemberComplaints />}
          {activeTab==="rating" && <MealRating />}
          {activeTab==="maintenance" && <MaintenanceRequest />}
          {activeTab==="rules" && <MessRulesView />}
          {activeTab==="polls" && <PollVoting />}
        </div>
      </div>
    </div>
  );
}

function MemberHome({ member, data, currentUser }) {
  const now = new Date();
  const today = now.toISOString().split("T")[0];
  const myOrders = (data.mealOrders||[]).filter(o=>o.memberId===currentUser.id&&o.date===today);
  const hasLunch = myOrders.some(o=>o.meal==="lunch"&&!o.isGuest);
  const hasDinner = myOrders.some(o=>o.meal==="dinner"&&!o.isGuest);
  const canLunch = now.getHours()<10;
  const canDinner = now.getHours()<19;
  const myTx = (data.transactions||[]).filter(t=>t.memberId===currentUser.id);
  const todayMenu = data.weeklyMenu?.[now.getDay()];
  const unreadNotices = (data.notices||[]).filter(n=>n.status==="active"&&(n.targetAll||n.targetMembers?.includes(currentUser.id)));

  return (
    <div>
      <div style={{ marginBottom:"1.25rem" }}>
        <p style={{ color:C.sub, fontSize:13, margin:"0 0 2px" }}>{now.toLocaleDateString("bn-BD",{weekday:"long",month:"long",day:"numeric"})}</p>
        <h2 style={{ margin:0, fontSize:20, fontWeight:700, color:"#1f2937" }}>
          {now.getHours()<12?"সুপ্রভাত":now.getHours()<17?"শুভ বিকাল":"শুভ সন্ধ্যা"}, {member?.name?.split(" ")[0]}!
        </h2>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12, marginBottom:"1.25rem" }}>
        <div style={{ background:"#fff", borderRadius:10, padding:"0.875rem", border:"1px solid #e5e7eb", borderTop:`3px solid ${member?.balance<500?"#ef4444":"#10b981"}` }}>
          <p style={{ margin:0, fontSize:18, fontWeight:700, color:member?.balance<500?"#dc2626":"#059669" }}>৳{member?.balance?.toLocaleString()}</p>
          <p style={{ margin:"2px 0 0", fontSize:11, color:C.sub }}>ব্যালেন্স</p>
        </div>
        <div style={{ background:"#fff", borderRadius:10, padding:"0.875rem", border:"1px solid #e5e7eb", borderTop:"3px solid #f59e0b" }}>
          <p style={{ margin:0, fontSize:18, fontWeight:700, color:"#d97706" }}>{myOrders.length}টি</p>
          <p style={{ margin:"2px 0 0", fontSize:11, color:C.sub }}>আজকের Meal</p>
        </div>
        <div style={{ background:"#fff", borderRadius:10, padding:"0.875rem", border:"1px solid #e5e7eb", borderTop:"3px solid #8b5cf6" }}>
          <p style={{ margin:0, fontSize:18, fontWeight:700, color:"#7c3aed" }}>{unreadNotices.length}টি</p>
          <p style={{ margin:"2px 0 0", fontSize:11, color:C.sub }}>নোটিশ</p>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:"1.25rem" }}>
        {[{meal:"lunch",label:"দুপুরের খাবার",icon:"☀️",time:"১০:০০",has:hasLunch,can:canLunch},{meal:"dinner",label:"রাতের খাবার",icon:"🌙",time:"৭:০০",has:hasDinner,can:canDinner}].map(m=>(
          <div key={m.meal} style={{ background:"#fff", borderRadius:12, padding:"1.25rem", border:`1px solid ${m.has?"#86efac":"#e5e7eb"}`, borderTop:`3px solid ${m.has?"#10b981":C.accent}` }}>
            <div style={{ fontSize:28, marginBottom:8 }}>{m.icon}</div>
            <p style={{ margin:"0 0 2px", fontSize:14, fontWeight:600, color:"#1f2937" }}>{m.label}</p>
            <p style={{ margin:"0 0 10px", fontSize:11, color:C.sub }}>Deadline: {m.time} টা</p>
            <span style={{ display:"inline-block", padding:"5px 14px", borderRadius:20, fontSize:12, fontWeight:600, background:m.has?"#dcfce7":(!m.can?"#f3f4f6":"#eff6ff"), color:m.has?"#166534":(!m.can?"#9ca3af":"#1d4ed8") }}>
              {m.has?"✓ নেওয়া হয়েছে":(!m.can?"সময় শেষ":"Order দিতে পারবে")}
            </span>
          </div>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
        <div style={{ background:"#fff", borderRadius:12, padding:"1rem", border:"1px solid #e5e7eb" }}>
          <h3 style={{ margin:"0 0 10px", fontSize:13, fontWeight:600, color:C.sub }}>আজকের মেনু</h3>
          {todayMenu ? (
            <div>
              <p style={{ margin:"0 0 6px", fontSize:13, color:"#1f2937" }}>☀️ {todayMenu.lunch}</p>
              <p style={{ margin:0, fontSize:13, color:"#1f2937" }}>🌙 {todayMenu.dinner}</p>
            </div>
          ) : <p style={{ color:C.sub, fontSize:13, margin:0 }}>মেনু দেওয়া হয়নি</p>}
        </div>
        <div style={{ background:"#fff", borderRadius:12, padding:"1rem", border:"1px solid #e5e7eb" }}>
          <h3 style={{ margin:"0 0 10px", fontSize:13, fontWeight:600, color:C.sub }}>সাম্প্রতিক লেনদেন</h3>
          {myTx.slice(-4).reverse().map(t=>(
            <div key={t.id} style={{ display:"flex", justifyContent:"space-between", padding:"5px 0", borderBottom:"1px solid #f9fafb" }}>
              <span style={{ fontSize:12, color:C.sub }}>{t.note}</span>
              <span style={{ fontSize:12, fontWeight:600, color:t.amount>0?"#059669":"#dc2626" }}>{t.amount>0?"+":""}৳{Math.abs(t.amount)}</span>
            </div>
          ))}
          {myTx.length===0&&<p style={{ color:C.sub, fontSize:12, margin:0 }}>কোনো লেনদেন নেই</p>}
        </div>
      </div>
    </div>
  );
}
