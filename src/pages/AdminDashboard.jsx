import { useState } from "react";
import { useApp } from "../App";
import MemberManager, { PasswordManager, FormerMembers } from "../components/admin/MemberManager";
import MealControl from "../components/admin/MealControl";
import PaymentManager from "../components/admin/PaymentManager";
import SeatManager from "../components/admin/SeatManager";
import { BazarTracker, NoticeBoard, WeeklyMenuAdmin, ReportPanel, SettingsPanel, ComplaintManager, ExpenseTracker, MessRules, AnnouncementManager, MaintenanceManager, PollManager, AttendanceManager, MemberProfile, DailySummary } from "../components/admin/AdminComponents";

const TABS = [
  { id:"dashboard", label:"ড্যাশবোর্ড", icon:"📊", group:"main" },
  { id:"members", label:"মেম্বার", icon:"👥", group:"main" },
  { id:"seats", label:"সিট/রুম", icon:"🏠", group:"main" },
  { id:"meals", label:"খাবার", icon:"🍽️", group:"main" },
  { id:"payments", label:"পেমেন্ট", icon:"💰", group:"main" },
  { id:"expenses", label:"খরচ ট্র্যাকার", icon:"💸", group:"finance" },
  { id:"reports", label:"রিপোর্ট", icon:"📈", group:"finance" },
  { id:"summary", label:"দৈনিক সারাংশ", icon:"📋", group:"finance" },
  { id:"bazar", label:"বাজার", icon:"🛒", group:"manage" },
  { id:"menu", label:"মেনু", icon:"🗒️", group:"manage" },
  { id:"attendance", label:"উপস্থিতি", icon:"✅", group:"manage" },
  { id:"notice", label:"নোটিশ", icon:"📢", group:"comm" },
  { id:"announcement", label:"ঘোষণা", icon:"📣", group:"comm" },
  { id:"complaints", label:"অভিযোগ", icon:"⚠️", group:"comm" },
  { id:"maintenance", label:"মেরামত", icon:"🔧", group:"comm" },
  { id:"polls", label:"ভোটিং", icon:"🗳️", group:"comm" },
  { id:"rules", label:"মেস নিয়ম", icon:"📜", group:"other" },
  { id:"settings", label:"সেটিংস", icon:"⚙️", group:"other" },
];

const GROUPS = [
  { id:"main", label:"প্রধান" },
  { id:"finance", label:"আর্থিক" },
  { id:"manage", label:"ব্যবস্থাপনা" },
  { id:"comm", label:"যোগাযোগ" },
  { id:"other", label:"অন্যান্য" },
];

const C = { sidebar:"#1e2a4a", sidebarDark:"#131c35", accent:"#4f6ef7", bg:"#f0f2f5", white:"#fff", text:"#1f2937", sub:"#6b7280", border:"#e5e7eb" };

export default function AdminDashboard() {
  const { data, logout } = useApp();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);

  const members = (data.members||[]).filter(m=>m.role==="member");
  const pendingPayments = (data.transactions||[]).filter(t=>t.type==="deposit"&&t.status==="pending").length;
  const pendingComplaints = (data.complaints||[]).filter(c=>c.status==="pending").length;
  const pendingMaintenance = (data.maintenanceRequests||[]).filter(r=>r.status==="pending").length;

  const badges = { payments:pendingPayments, complaints:pendingComplaints, maintenance:pendingMaintenance };

  if (selectedMember) {
    return <MemberProfile member={selectedMember} onBack={() => setSelectedMember(null)} />;
  }

  return (
    <div style={{ display:"flex", minHeight:"100vh", background:C.bg, fontFamily:"'Noto Sans Bengali',sans-serif" }}>
      {/* Sidebar */}
      <div style={{ width:collapsed?64:230, background:C.sidebar, display:"flex", flexDirection:"column", position:"fixed", top:0, left:0, bottom:0, zIndex:100, transition:"width 0.3s", overflowX:"hidden" }}>
        <div style={{ padding:"1rem", borderBottom:"1px solid rgba(255,255,255,0.08)", display:"flex", alignItems:"center", gap:10, minHeight:60 }}>
          <span style={{ fontSize:22, flexShrink:0 }}>🍽️</span>
          {!collapsed && <div>
            <p style={{ margin:0, fontSize:13, fontWeight:700, color:"#fff", whiteSpace:"nowrap" }}>{data.settings?.messName}</p>
            <p style={{ margin:0, fontSize:10, color:"rgba(255,255,255,0.4)" }}>Admin Panel</p>
          </div>}
        </div>

        <nav style={{ flex:1, padding:"0.5rem", overflowY:"auto" }}>
          {GROUPS.map(group => (
            <div key={group.id}>
              {!collapsed && <p style={{ margin:"12px 8px 4px", fontSize:10, fontWeight:600, color:"rgba(255,255,255,0.3)", textTransform:"uppercase", letterSpacing:1 }}>{group.label}</p>}
              {TABS.filter(t=>t.group===group.id).map(t => (
                <div key={t.id} onClick={()=>setActiveTab(t.id)} style={{
                  display:"flex", alignItems:"center", gap:10, padding:"9px 10px",
                  borderRadius:8, cursor:"pointer", marginBottom:2,
                  background: activeTab===t.id?"rgba(79,110,247,0.25)":"transparent",
                  borderLeft: activeTab===t.id?"3px solid #4f6ef7":"3px solid transparent",
                  color: activeTab===t.id?"#fff":"rgba(255,255,255,0.6)",
                  fontSize:12.5, fontWeight:activeTab===t.id?600:400,
                  fontFamily:"'Noto Sans Bengali',sans-serif", whiteSpace:"nowrap",
                }}>
                  <span style={{ fontSize:15, flexShrink:0, width:18, textAlign:"center" }}>{t.icon}</span>
                  {!collapsed && <>
                    <span style={{ flex:1 }}>{t.label}</span>
                    {badges[t.id]>0 && <span style={{ background:"#ef4444", color:"#fff", borderRadius:10, fontSize:10, padding:"1px 5px", flexShrink:0 }}>{badges[t.id]}</span>}
                  </>}
                </div>
              ))}
            </div>
          ))}
        </nav>

        {!collapsed && <div style={{ padding:"0.875rem", borderTop:"1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:"0.625rem" }}>
            <div style={{ width:32,height:32,borderRadius:8,background:"#4f6ef7",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:700,fontSize:13,flexShrink:0 }}>F</div>
            <div>
              <p style={{ margin:0, fontSize:12, fontWeight:600, color:"#fff" }}>Forhad</p>
              <p style={{ margin:0, fontSize:10, color:"rgba(255,255,255,0.4)" }}>Mess Admin</p>
            </div>
          </div>
          <button onClick={logout} style={{ width:"100%", padding:"6px", borderRadius:7, border:"1px solid rgba(255,255,255,0.15)", background:"transparent", color:"rgba(255,255,255,0.6)", fontSize:12, cursor:"pointer", fontFamily:"'Noto Sans Bengali',sans-serif" }}>লগআউট</button>
        </div>}
      </div>

      {/* Main */}
      <div style={{ flex:1, marginLeft:collapsed?64:230, display:"flex", flexDirection:"column", transition:"margin-left 0.3s" }}>
        <div style={{ background:C.white, borderBottom:`1px solid ${C.border}`, padding:"0 1.5rem", height:58, display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:50, boxShadow:"0 1px 4px rgba(0,0,0,0.06)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <button onClick={()=>setCollapsed(!collapsed)} style={{ background:"none", border:"none", cursor:"pointer", fontSize:18, color:C.sub, padding:4 }}>☰</button>
            <h2 style={{ margin:0, fontSize:15, fontWeight:600, color:C.text }}>{TABS.find(t=>t.id===activeTab)?.icon} {TABS.find(t=>t.id===activeTab)?.label}</h2>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <span style={{ fontSize:12, color:C.sub }}>{new Date().toLocaleDateString("bn-BD",{weekday:"short",month:"short",day:"numeric"})}</span>
            {pendingPayments>0&&<span style={{ background:"#fef2f2", color:"#dc2626", fontSize:11, padding:"3px 8px", borderRadius:6, fontWeight:600 }}>💰 {pendingPayments} pending</span>}
            <div style={{ width:32,height:32,borderRadius:8,background:"#4f6ef7",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:700,fontSize:13 }}>F</div>
          </div>
        </div>

        <div style={{ flex:1, padding:"1.25rem", overflowY:"auto" }}>
          {activeTab==="dashboard" && <AdminHome data={data} members={members} onMemberClick={setSelectedMember} />}
          {activeTab==="members" && <div><MemberManager onMemberClick={setSelectedMember} /><PasswordManager /><FormerMembers /></div>}
          {activeTab==="seats" && <SeatManager />}
          {activeTab==="meals" && <MealControl />}
          {activeTab==="payments" && <PaymentManager />}
          {activeTab==="expenses" && <ExpenseTracker />}
          {activeTab==="reports" && <ReportPanel />}
          {activeTab==="summary" && <DailySummary />}
          {activeTab==="bazar" && <BazarTracker />}
          {activeTab==="menu" && <WeeklyMenuAdmin />}
          {activeTab==="attendance" && <AttendanceManager />}
          {activeTab==="notice" && <NoticeBoard isAdmin />}
          {activeTab==="announcement" && <AnnouncementManager />}
          {activeTab==="complaints" && <ComplaintManager />}
          {activeTab==="maintenance" && <MaintenanceManager />}
          {activeTab==="polls" && <PollManager />}
          {activeTab==="rules" && <MessRules isAdmin />}
          {activeTab==="settings" && <SettingsPanel />}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color, sub, onClick }) {
  return (
    <div onClick={onClick} style={{ background:"#fff", borderRadius:12, padding:"1.125rem", border:"1px solid #e5e7eb", borderTop:`3px solid ${color}`, cursor:onClick?"pointer":"default", transition:"box-shadow 0.2s" }}
      onMouseEnter={e=>onClick&&(e.currentTarget.style.boxShadow="0 4px 12px rgba(0,0,0,0.1)")}
      onMouseLeave={e=>onClick&&(e.currentTarget.style.boxShadow="none")}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <p style={{ margin:"0 0 5px", fontSize:12, color:"#6b7280", fontFamily:"'Noto Sans Bengali',sans-serif" }}>{label}</p>
          <p style={{ margin:0, fontSize:22, fontWeight:700, color:"#1f2937", fontFamily:"'Noto Sans Bengali',sans-serif" }}>{value}</p>
          {sub&&<p style={{ margin:"3px 0 0", fontSize:11, color:"#9ca3af", fontFamily:"'Noto Sans Bengali',sans-serif" }}>{sub}</p>}
        </div>
        <div style={{ width:42,height:42,borderRadius:10,background:`${color}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18 }}>{icon}</div>
      </div>
    </div>
  );
}

function AdminHome({ data, members, onMemberClick }) {
  const today = new Date().toISOString().split("T")[0];
  const monthStr = new Date().toISOString().slice(0,7);
  const todayOrders = (data.mealOrders||[]).filter(o=>o.date===today);
  const totalBalance = members.reduce((s,m)=>s+m.balance,0);
  const pendingPay = (data.transactions||[]).filter(t=>t.type==="deposit"&&t.status==="pending").length;
  const pendingComp = (data.complaints||[]).filter(c=>c.status==="pending").length;
  const availSeats = (data.seats||[]).filter(s=>s.status==="available").length;
  const lowBal = members.filter(m=>m.balance<(data.settings?.lowBalanceAlert||500));
  const criticalBal = members.filter(m=>m.balance<(data.settings?.criticalBalanceAlert||200));
  const monthIncome = (data.transactions||[]).filter(t=>t.type==="deposit"&&t.status==="approved"&&t.date?.startsWith(monthStr)).reduce((s,t)=>s+t.amount,0);
  const todayIncome = (data.transactions||[]).filter(t=>t.type==="deposit"&&t.status==="approved"&&t.date===today).reduce((s,t)=>s+t.amount,0);
  const activeNotices = (data.notices||[]).filter(n=>n.status==="active").length;
  const urgentNotices = (data.notices||[]).filter(n=>n.category==="জরুরি"&&n.status==="active").length;

  return (
    <div>
      {/* Announcements */}
      {(data.announcements||[]).filter(a=>a.active).map(a=>(
        <div key={a.id} style={{ background:"linear-gradient(135deg,#4f6ef7,#2d3561)", borderRadius:10, padding:"10px 16px", marginBottom:10, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <p style={{ margin:0, color:"#fff", fontSize:13, fontFamily:"'Noto Sans Bengali',sans-serif" }}>📣 {a.text}</p>
        </div>
      ))}

      {/* Stat Cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))", gap:12, marginBottom:"1.25rem" }}>
        <StatCard label="মোট মেম্বার" value={`${members.length} জন`} icon="👥" color="#4f6ef7" sub={`${members.filter(m=>m.mealActive).length} জন active`} onClick={()=>{}} />
        <StatCard label="খালি সিট" value={`${availSeats}টি`} icon="🏠" color="#8b5cf6" sub={`${(data.seats||[]).length} মোট সিট`} />
        <StatCard label="মোট ব্যালেন্স" value={`৳${totalBalance.toLocaleString()}`} icon="💰" color="#10b981" />
        <StatCard label="আজ দুপুর" value={`${todayOrders.filter(o=>o.meal==="lunch").length} জন`} icon="☀️" color="#f59e0b" />
        <StatCard label="আজ রাত" value={`${todayOrders.filter(o=>o.meal==="dinner").length} জন`} icon="🌙" color="#6366f1" />
        <StatCard label="Pending পেমেন্ট" value={`${pendingPay}টি`} icon="⏳" color="#ef4444" />
        <StatCard label="মাসিক ইনকাম" value={`৳${monthIncome.toLocaleString()}`} icon="📈" color="#059669" />
        <StatCard label="আজকের ইনকাম" value={`৳${todayIncome.toLocaleString()}`} icon="💵" color="#0ea5e9" />
      </div>

      {/* Low Balance Alert */}
      {lowBal.length>0&&(
        <div style={{ background:"#fff", borderRadius:12, padding:"1rem", marginBottom:"1.25rem", border:"1px solid #fecaca", borderLeft:"4px solid #ef4444" }}>
          <h3 style={{ margin:"0 0 10px", fontSize:14, color:"#dc2626", fontFamily:"'Noto Sans Bengali',sans-serif" }}>⚠️ কম ব্যালেন্স সতর্কতা</h3>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))", gap:8 }}>
            {lowBal.map(m=>{
              const isCritical = m.balance<(data.settings?.criticalBalanceAlert||200);
              return (
                <div key={m.id} onClick={()=>onMemberClick(m)} style={{ background: isCritical?"#fef2f2":"#fffbeb", borderRadius:8, padding:"8px 12px", border:`1px solid ${isCritical?"#fecaca":"#fde68a"}`, cursor:"pointer", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div>
                    <p style={{ margin:0, fontSize:13, fontWeight:600, color:"#1f2937", fontFamily:"'Noto Sans Bengali',sans-serif" }}>{m.name}</p>
                    <p style={{ margin:0, fontSize:11, color:"#6b7280" }}>Room {m.room}</p>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <p style={{ margin:0, fontSize:14, fontWeight:700, color:isCritical?"#dc2626":"#d97706" }}>৳{m.balance}</p>
                    <span style={{ fontSize:10, padding:"1px 5px", borderRadius:4, background:isCritical?"#fef2f2":"#fffbeb", color:isCritical?"#dc2626":"#d97706", border:`1px solid ${isCritical?"#fecaca":"#fde68a"}` }}>
                      {isCritical?"🔴 Critical":"🟡 Low"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Notice & Transaction Summary */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))", gap:10, marginBottom:"1.25rem" }}>
        {[
          ["সক্রিয় নোটিশ",`${activeNotices}টি`,"#4f6ef7"],
          ["জরুরি নোটিশ",`${urgentNotices}টি`,"#ef4444"],
          ["নতুন অভিযোগ",`${pendingComp}টি`,"#f59e0b"],
          ["আজকের Collection",`৳${todayIncome.toLocaleString()}`,"#10b981"],
        ].map(([l,v,c])=>(
          <div key={l} style={{ background:"#fff", borderRadius:10, padding:"0.875rem", border:"1px solid #e5e7eb", borderTop:`3px solid ${c}` }}>
            <p style={{ margin:0, fontSize:18, fontWeight:700, color:c }}>{v}</p>
            <p style={{ margin:"2px 0 0", fontSize:11, color:"#6b7280", fontFamily:"'Noto Sans Bengali',sans-serif" }}>{l}</p>
          </div>
        ))}
      </div>

      {/* Recent Transactions & Notices */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
        <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e5e7eb", overflow:"hidden" }}>
          <div style={{ padding:"0.875rem 1rem", borderBottom:"1px solid #f3f4f6", background:"#f9fafb", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <h3 style={{ margin:0, fontSize:13, fontWeight:600, color:"#374151", fontFamily:"'Noto Sans Bengali',sans-serif" }}>সাম্প্রতিক লেনদেন</h3>
            <span style={{ fontSize:11, color:"#6b7280" }}>চলতি মাস</span>
          </div>
          {(data.transactions||[]).filter(t=>t.date?.startsWith(new Date().toISOString().slice(0,7))).slice(-6).reverse().map(t=>{
            const m=(data.members||[]).find(mb=>mb.id===t.memberId);
            return (
              <div key={t.id} style={{ display:"flex", justifyContent:"space-between", padding:"8px 1rem", borderBottom:"1px solid #f9fafb", alignItems:"center" }}>
                <div>
                  <p style={{ margin:0, fontSize:12, fontWeight:500, color:"#1f2937", fontFamily:"'Noto Sans Bengali',sans-serif" }}>{m?.name}</p>
                  <p style={{ margin:0, fontSize:10, color:"#9ca3af" }}>{t.category||t.note} · {t.method}</p>
                </div>
                <div style={{ textAlign:"right" }}>
                  <span style={{ fontSize:13, fontWeight:600, color:t.amount>0?"#059669":"#dc2626" }}>{t.amount>0?"+":""}৳{Math.abs(t.amount)}</span>
                  <p style={{ margin:0, fontSize:10, color:"#9ca3af" }}>{t.date}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e5e7eb", overflow:"hidden" }}>
          <div style={{ padding:"0.875rem 1rem", borderBottom:"1px solid #f3f4f6", background:"#f9fafb" }}>
            <h3 style={{ margin:0, fontSize:13, fontWeight:600, color:"#374151", fontFamily:"'Noto Sans Bengali',sans-serif" }}>সাম্প্রতিক নোটিশ</h3>
          </div>
          {(data.notices||[]).filter(n=>n.status==="active").slice(0,5).map(n=>(
            <div key={n.id} style={{ padding:"8px 1rem", borderBottom:"1px solid #f9fafb" }}>
              <div style={{ display:"flex", gap:5, marginBottom:3 }}>
                {n.pinned&&<span style={{ fontSize:9, background:"#fef3c7", color:"#92400e", padding:"1px 4px", borderRadius:3 }}>📌</span>}
                <span style={{ fontSize:9, background:n.category==="জরুরি"?"#fef2f2":"#eff6ff", color:n.category==="জরুরি"?"#dc2626":"#1d4ed8", padding:"1px 4px", borderRadius:3 }}>{n.category}</span>
              </div>
              <p style={{ margin:"0 0 2px", fontSize:12, fontWeight:500, color:"#1f2937", fontFamily:"'Noto Sans Bengali',sans-serif" }}>{n.title}</p>
              <p style={{ margin:0, fontSize:10, color:"#9ca3af" }}>{n.date} · {n.author}</p>
            </div>
          ))}
          {(data.notices||[]).filter(n=>n.status==="active").length===0&&<p style={{ textAlign:"center", padding:"1.5rem", color:"#9ca3af", fontSize:12 }}>কোনো নোটিশ নেই</p>}
        </div>
      </div>
    </div>
  );
}
