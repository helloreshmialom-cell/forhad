import { useState } from "react";
import { useApp } from "../App";

export default function Login() {
  const { login, data, updateData } = useApp();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [tab, setTab] = useState("login");

  // Register
  const [regForm, setRegForm] = useState({ name:"", phone:"", username:"", password:"", room:"" });
  const [regMsg, setRegMsg] = useState("");

  // Forgot password
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotUser, setForgotUser] = useState("");
  const [forgotOldPass, setForgotOldPass] = useState("");
  const [forgotNewPass, setForgotNewPass] = useState("");
  const [forgotMsg, setForgotMsg] = useState("");
  const [forgotError, setForgotError] = useState("");

  function handleLogin(e) {
    e.preventDefault();
    if (!login(username, password)) setError("ভুল username বা password!");
  }

  function handleRegister(e) {
    e.preventDefault();
    setRegMsg("✓ Registration সফল! Admin approve করলে login করতে পারবে।");
    setRegForm({ name:"", phone:"", username:"", password:"", room:"" });
  }

  function handleForgot(e) {
    e.preventDefault();
    if (forgotStep === 1) {
      const user = data?.members?.find(m => m.username === forgotUser && m.password === forgotOldPass);
      if (!user) { setForgotError("ভুল username বা পুরনো password!"); return; }
      setForgotError(""); setForgotStep(2);
    } else {
      if (!forgotNewPass || forgotNewPass.length < 4) { setForgotError("নতুন password কমপক্ষে ৪ অক্ষর হতে হবে!"); return; }
      const updMembers = data.members.map(m => m.username === forgotUser ? { ...m, password: forgotNewPass } : m);
      updateData({ ...data, members: updMembers });
      setForgotMsg("✓ Password সফলভাবে পরিবর্তন হয়েছে! এখন login করুন।");
      setForgotStep(1); setForgotUser(""); setForgotOldPass(""); setForgotNewPass("");
      setTimeout(() => { setTab("login"); setForgotMsg(""); }, 2000);
    }
  }

  const inp = {
    width:"100%", padding:"11px 14px", borderRadius:8,
    border:"1px solid #e5e7eb", background:"#fff",
    color:"#1f2937", fontSize:14, outline:"none",
    fontFamily:"'Noto Sans Bengali', sans-serif", boxSizing:"border-box"
  };

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg, #1a1f2e 0%, #2d3561 100%)", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Noto Sans Bengali', sans-serif", padding:"1rem" }}>
      <div style={{ width:"100%", maxWidth:440 }}>

        {/* Logo & Mess Info */}
        <div style={{ textAlign:"center", marginBottom:"1.5rem" }}>
          <div style={{ width:76, height:76, borderRadius:20, background:"linear-gradient(135deg, #4f6ef7, #2d3561)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:34, margin:"0 auto 1rem", boxShadow:"0 8px 32px rgba(79,110,247,0.4)" }}>🍽️</div>
          <h1 style={{ color:"#fff", fontSize:26, fontWeight:700, margin:"0 0 4px" }}>
            {data?.settings?.messName || "অনুক্ত মেস"}
          </h1>
          <p style={{ color:"rgba(255,255,255,0.5)", fontSize:12, margin:0 }}>Mess Management System</p>

          {/* Contact & Location */}
          <div style={{ marginTop:"0.875rem", display:"flex", gap:8, justifyContent:"center", flexWrap:"wrap" }}>
            <div style={{ background:"rgba(255,255,255,0.08)", borderRadius:8, padding:"5px 12px", display:"flex", alignItems:"center", gap:6 }}>
              <span style={{ fontSize:12 }}>📍</span>
              <span style={{ color:"rgba(255,255,255,0.7)", fontSize:12 }}>Sylhet, পাঠানটুলা, শহীদুল্লাহ রোড ১০ নম্বর লেন</span>
            </div>
            <div style={{ background:"rgba(255,255,255,0.08)", borderRadius:8, padding:"5px 12px", display:"flex", alignItems:"center", gap:6 }}>
              <span style={{ fontSize:12 }}>📱</span>
              <span style={{ color:"rgba(255,255,255,0.7)", fontSize:12 }}>+880 1795-105193</span>
            </div>
          </div>
        </div>

        {/* Card */}
        <div style={{ background:"#fff", borderRadius:16, padding:"2rem", boxShadow:"0 20px 60px rgba(0,0,0,0.3)" }}>
          {/* Tabs */}
          <div style={{ display:"flex", marginBottom:"1.5rem", background:"#f3f4f6", borderRadius:10, padding:4 }}>
            {[["login","লগইন"],["register","রেজিস্ট্রেশন"],["forgot","Password ভুলেছি"]].map(([v,l])=>(
              <button key={v} onClick={()=>setTab(v)} style={{
                flex:1, padding:"8px 4px", borderRadius:8, border:"none", cursor:"pointer",
                background: tab===v?"#4f6ef7":"transparent",
                color: tab===v?"#fff":"#6b7280",
                fontWeight: tab===v?600:400, fontSize:12,
                fontFamily:"'Noto Sans Bengali', sans-serif", transition:"all 0.2s"
              }}>{l}</button>
            ))}
          </div>

          {/* Login */}
          {tab==="login" && (
            <form onSubmit={handleLogin}>
              <div style={{ marginBottom:"1rem" }}>
                <label style={{ display:"block", color:"#374151", fontSize:13, fontWeight:500, marginBottom:6 }}>Username</label>
                <input value={username} onChange={e=>setUsername(e.target.value)} placeholder="username লিখুন" style={inp} />
              </div>
              <div style={{ marginBottom:"1rem", position:"relative" }}>
                <label style={{ display:"block", color:"#374151", fontSize:13, fontWeight:500, marginBottom:6 }}>Password</label>
                <input type={showPass?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="password লিখুন" style={{ ...inp, paddingRight:44 }} />
                <button type="button" onClick={()=>setShowPass(!showPass)} style={{ position:"absolute", right:12, top:34, background:"none", border:"none", color:"#9ca3af", cursor:"pointer", fontSize:16 }}>{showPass?"🙈":"👁️"}</button>
              </div>
              {error && <p style={{ color:"#ef4444", fontSize:13, marginBottom:"0.75rem" }}>{error}</p>}
              <button type="submit" style={{ width:"100%", padding:"12px", borderRadius:10, border:"none", background:"linear-gradient(135deg, #4f6ef7, #2d3561)", color:"#fff", fontSize:15, fontWeight:600, cursor:"pointer", fontFamily:"'Noto Sans Bengali', sans-serif" }}>লগইন করুন</button>
              <p style={{ textAlign:"center", marginTop:"0.75rem", margin:"0.75rem 0 0" }}>
                <button type="button" onClick={()=>setTab("forgot")} style={{ background:"none", border:"none", color:"#4f6ef7", fontSize:13, cursor:"pointer", fontFamily:"'Noto Sans Bengali', sans-serif" }}>Password ভুলে গেছেন?</button>
              </p>
            </form>
          )}

          {/* Register */}
          {tab==="register" && (
            <form onSubmit={handleRegister}>
              {regMsg && <div style={{ background:"#f0fdf4", border:"1px solid #86efac", borderRadius:8, padding:"10px 12px", marginBottom:"1rem", color:"#166534", fontSize:13 }}>{regMsg}</div>}
              {[["পূর্ণ নাম","name","আপনার নাম"],["ফোন","phone","01XXXXXXXXX"],["Username","username","username"],["Password","password","password"],["রুম নম্বর","room","101"]].map(([label,key,ph])=>(
                <div key={key} style={{ marginBottom:"0.875rem" }}>
                  <label style={{ display:"block", color:"#374151", fontSize:13, fontWeight:500, marginBottom:5 }}>{label}</label>
                  <input value={regForm[key]} onChange={e=>setRegForm({...regForm,[key]:e.target.value})} placeholder={ph} required style={inp} />
                </div>
              ))}
              <button type="submit" style={{ width:"100%", padding:"12px", borderRadius:10, border:"none", background:"linear-gradient(135deg, #10b981, #059669)", color:"#fff", fontSize:15, fontWeight:600, cursor:"pointer", fontFamily:"'Noto Sans Bengali', sans-serif" }}>রেজিস্ট্রেশন করুন</button>
            </form>
          )}

          {/* Forgot Password */}
          {tab==="forgot" && (
            <form onSubmit={handleForgot}>
              <h3 style={{ margin:"0 0 1rem", fontSize:15, color:"#1f2937", fontWeight:600 }}>
                {forgotStep===1?"পুরনো password দিয়ে verify করুন":"নতুন password দিন"}
              </h3>
              {forgotMsg && <div style={{ background:"#f0fdf4", border:"1px solid #86efac", borderRadius:8, padding:"10px 12px", marginBottom:"1rem", color:"#166534", fontSize:13 }}>{forgotMsg}</div>}
              {forgotError && <p style={{ color:"#ef4444", fontSize:13, marginBottom:"0.75rem" }}>{forgotError}</p>}

              {forgotStep===1 ? (
                <>
                  <div style={{ marginBottom:"1rem" }}>
                    <label style={{ display:"block", color:"#374151", fontSize:13, fontWeight:500, marginBottom:6 }}>Username</label>
                    <input value={forgotUser} onChange={e=>setForgotUser(e.target.value)} placeholder="username লিখুন" required style={inp} />
                  </div>
                  <div style={{ marginBottom:"1rem" }}>
                    <label style={{ display:"block", color:"#374151", fontSize:13, fontWeight:500, marginBottom:6 }}>পুরনো Password</label>
                    <input type="password" value={forgotOldPass} onChange={e=>setForgotOldPass(e.target.value)} placeholder="পুরনো password দিন" required style={inp} />
                  </div>
                  <button type="submit" style={{ width:"100%", padding:"12px", borderRadius:10, border:"none", background:"#4f6ef7", color:"#fff", fontSize:14, fontWeight:600, cursor:"pointer", fontFamily:"'Noto Sans Bengali', sans-serif" }}>Verify করুন</button>
                </>
              ) : (
                <>
                  <div style={{ marginBottom:"1rem" }}>
                    <label style={{ display:"block", color:"#374151", fontSize:13, fontWeight:500, marginBottom:6 }}>নতুন Password</label>
                    <input type="password" value={forgotNewPass} onChange={e=>setForgotNewPass(e.target.value)} placeholder="নতুন password দিন" required style={inp} />
                  </div>
                  <button type="submit" style={{ width:"100%", padding:"12px", borderRadius:10, border:"none", background:"#10b981", color:"#fff", fontSize:14, fontWeight:600, cursor:"pointer", fontFamily:"'Noto Sans Bengali', sans-serif" }}>Password পরিবর্তন করুন</button>
                </>
              )}
              <p style={{ textAlign:"center", marginTop:"0.75rem" }}>
                <button type="button" onClick={()=>{setTab("login");setForgotStep(1);setForgotError("");}} style={{ background:"none", border:"none", color:"#4f6ef7", fontSize:13, cursor:"pointer", fontFamily:"'Noto Sans Bengali', sans-serif" }}>← লগইনে ফিরুন</button>
              </p>
            </form>
          )}
        </div>

        <p style={{ textAlign:"center", color:"rgba(255,255,255,0.3)", fontSize:11, marginTop:"1rem" }}>
          Managed by Forhad · অনুক্ত মেস
        </p>
      </div>
    </div>
  );
}
