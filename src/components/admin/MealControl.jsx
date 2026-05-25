import { useState } from "react";
import { useApp } from "../../App";

const C = { accent:"#4f6ef7", border:"#e5e7eb", bg:"#f9fafb", text:"#1f2937", sub:"#6b7280" };
const inp = { padding:"9px 12px", borderRadius:8, border:`1px solid ${C.border}`, background:"#fff", color:C.text, fontSize:13, outline:"none", fontFamily:"'Noto Sans Bengali',sans-serif" };

export default function MealControl() {
  const { data, updateData } = useApp();
  const today = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [guestMember, setGuestMember] = useState("");
  const [guestMeal, setGuestMeal] = useState("lunch");
  const [guestCount, setGuestCount] = useState(1);

  const orders = (data.mealOrders||[]).filter(o=>o.date===selectedDate);
  const members = (data.members||[]).filter(m=>m.role==="member");
  const lunchOrders = orders.filter(o=>o.meal==="lunch");
  const dinnerOrders = orders.filter(o=>o.meal==="dinner");
  const totalMeals = orders.reduce((s,o)=>s+(o.guestCount||1),0);

  function addGuestMeal() {
    if(!guestMember) return;
    const memberId=parseInt(guestMember);
    const member=data.members.find(m=>m.id===memberId);
    if(!member) return;
    const cost=guestCount*data.settings.mealPrice;
    if(member.balance<cost){alert("ব্যালেন্স কম!");return;}
    const newOrder={id:Date.now(),memberId,date:selectedDate,meal:guestMeal,isGuest:true,guestCount};
    const tx={id:Date.now()+1,memberId,type:"meal",amount:-cost,note:`Guest meal (${guestCount} জন)`,status:"auto",method:"auto",date:selectedDate,category:"Meal Bill"};
    const updM=data.members.map(m=>m.id===memberId?{...m,balance:m.balance-cost}:m);
    updateData({...data,mealOrders:[...(data.mealOrders||[]),newOrder],transactions:[...(data.transactions||[]),tx],members:updM});
  }

  function removeOrder(orderId) {
    const order=(data.mealOrders||[]).find(o=>o.id===orderId);
    if(!order) return;
    const refund=data.settings.mealPrice*(order.guestCount||1);
    const tx={id:Date.now(),memberId:order.memberId,type:"refund",amount:refund,note:"Meal cancel",status:"auto",method:"auto",date:today,category:"Meal Bill"};
    const updM=data.members.map(m=>m.id===order.memberId?{...m,balance:m.balance+refund}:m);
    updateData({...data,mealOrders:data.mealOrders.filter(o=>o.id!==orderId),transactions:[...(data.transactions||[]),tx],members:updM});
  }

  return (
    <div style={{ fontFamily:"'Noto Sans Bengali',sans-serif" }}>
      <div style={{ display:"flex",gap:10,marginBottom:"1rem",alignItems:"center",flexWrap:"wrap" }}>
        <input type="date" value={selectedDate} onChange={e=>setSelectedDate(e.target.value)} style={inp} />
        <div style={{ display:"flex",gap:10 }}>
          <span style={{ fontSize:13,color:C.sub,background:"#fff",padding:"8px 14px",borderRadius:8,border:`1px solid ${C.border}` }}>☀️ দুপুর: <strong>{lunchOrders.length}</strong> জন</span>
          <span style={{ fontSize:13,color:C.sub,background:"#fff",padding:"8px 14px",borderRadius:8,border:`1px solid ${C.border}` }}>🌙 রাত: <strong>{dinnerOrders.length}</strong> জন</span>
          <span style={{ fontSize:13,color:C.sub,background:"#fff",padding:"8px 14px",borderRadius:8,border:`1px solid ${C.border}` }}>মোট: <strong>{totalMeals}</strong> জন</span>
        </div>
      </div>

      <div style={{ background:"#fff",borderRadius:12,padding:"1rem",marginBottom:"1rem",border:`1px solid ${C.border}` }}>
        <h3 style={{ margin:"0 0 10px",fontSize:14,color:C.text }}>👥 Guest Meal যোগ করুন</h3>
        <div style={{ display:"flex",gap:8,flexWrap:"wrap" }}>
          <select value={guestMember} onChange={e=>setGuestMember(e.target.value)} style={inp}>
            <option value="">মেম্বার বেছে নিন</option>
            {members.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <select value={guestMeal} onChange={e=>setGuestMeal(e.target.value)} style={inp}>
            <option value="lunch">দুপুর</option>
            <option value="dinner">রাত</option>
          </select>
          <input type="number" min="1" max="10" value={guestCount} onChange={e=>setGuestCount(parseInt(e.target.value))} style={{ ...inp,width:80 }} />
          <button onClick={addGuestMeal} style={{ padding:"9px 18px",borderRadius:8,border:"none",background:C.accent,color:"#fff",fontSize:13,cursor:"pointer" }}>Add</button>
        </div>
      </div>

      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:"1rem" }}>
        {[{label:"☀️ দুপুরের অর্ডার",orders:lunchOrders},{label:"🌙 রাতের অর্ডার",orders:dinnerOrders}].map(s=>(
          <div key={s.label} style={{ background:"#fff",borderRadius:12,border:`1px solid ${C.border}`,overflow:"hidden" }}>
            <div style={{ padding:"10px 14px",borderBottom:`1px solid ${C.border}`,background:C.bg }}>
              <h3 style={{ margin:0,fontSize:13,color:C.text }}>{s.label} ({s.orders.length} জন)</h3>
            </div>
            {s.orders.length===0&&<p style={{ textAlign:"center",padding:"1rem",color:C.sub,fontSize:13 }}>কোনো অর্ডার নেই</p>}
            {s.orders.map(o=>{
              const m=data.members.find(mb=>mb.id===o.memberId);
              return (
                <div key={o.id} style={{ display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 14px",borderBottom:`1px solid ${C.border}` }}>
                  <div style={{ display:"flex",alignItems:"center",gap:8 }}>
                    <span style={{ fontSize:13,color:C.text }}>{m?.name}</span>
                    {o.isGuest&&<span style={{ fontSize:10,background:"#fef3c7",color:"#92400e",padding:"1px 5px",borderRadius:4 }}>Guest ×{o.guestCount}</span>}
                  </div>
                  <button onClick={()=>removeOrder(o.id)} style={{ background:"none",border:"none",color:"#dc2626",cursor:"pointer",fontSize:18 }}>×</button>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div style={{ background:"#fff",borderRadius:12,padding:"1rem",border:`1px solid ${C.border}` }}>
        <h3 style={{ margin:"0 0 8px",fontSize:14,color:C.text }}>🛒 Shopping List — {selectedDate}</h3>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10 }}>
          <div style={{ background:C.bg,borderRadius:8,padding:"10px 12px" }}>
            <p style={{ margin:0,fontSize:13,color:C.text }}>দুপুর: <strong>{lunchOrders.reduce((s,o)=>s+(o.guestCount||1),0)} জন</strong></p>
            <p style={{ margin:"4px 0 0",fontSize:11,color:C.sub }}>আনুমানিক: ৳{(lunchOrders.reduce((s,o)=>s+(o.guestCount||1),0)*80).toLocaleString()}</p>
          </div>
          <div style={{ background:C.bg,borderRadius:8,padding:"10px 12px" }}>
            <p style={{ margin:0,fontSize:13,color:C.text }}>রাত: <strong>{dinnerOrders.reduce((s,o)=>s+(o.guestCount||1),0)} জন</strong></p>
            <p style={{ margin:"4px 0 0",fontSize:11,color:C.sub }}>আনুমানিক: ৳{(dinnerOrders.reduce((s,o)=>s+(o.guestCount||1),0)*80).toLocaleString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
