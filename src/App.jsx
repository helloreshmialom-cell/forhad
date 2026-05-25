import { useState, createContext, useContext, useEffect } from "react";
import { db, ref, set, onValue } from "./firebase";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import MemberDashboard from "./pages/MemberDashboard";

export const AppContext = createContext(null);

const INITIAL_DATA = {
  settings: {
    messName: "অনুক্ত মেস",
    mealPrice: 50,
    monthlyCharge: 3000,
    depositRequired: 2500,
    lunchDeadline: "10:00",
    dinnerDeadline: "19:00",
    bkashNumber: "+880 1795-105193",
    nagadNumber: "+880 1795-105193",
    seatRent: 3000,
    wifiBill: 200,
    electricityBill: 500,
    gasBill: 200,
    waterBill: 150,
    cleaningBill: 100,
    trashBill: 50,
    employeeBill: 500,
    developmentBill: 200,
    lowBalanceAlert: 500,
    criticalBalanceAlert: 200,
    dueLimit: 3,
    location: "Sylhet, পাঠানটুলা, শহীদুল্লাহ রোড ১০ নম্বর লেন",
    adminPhone: "+880 1795-105193",
  },
  members: [
    { id: 1, name: "Forhad", username: "admin", password: "admin123", role: "admin", balance: 0, mealActive: true, phone: "+880 1795-105193", room: "101", joinDate: "2025-01-01", foodPref: "normal", allergies: "", status: "active" },
    { id: 2, name: "Fahim Ahmed", username: "fahim", password: "1234", role: "member", balance: 3200, mealActive: true, phone: "01711-111111", room: "102", joinDate: "2025-01-05", foodPref: "less_spicy", allergies: "", status: "active" },
    { id: 3, name: "Rahim Mia", username: "rahim", password: "1234", role: "member", balance: 800, mealActive: true, phone: "01722-222222", room: "103", joinDate: "2025-01-10", foodPref: "normal", allergies: "chingri", status: "active" },
    { id: 4, name: "Karim Uddin", username: "karim", password: "1234", role: "member", balance: 2100, mealActive: true, phone: "01733-333333", room: "104", joinDate: "2025-01-15", foodPref: "spicy", allergies: "", status: "active" },
    { id: 5, name: "Nasir Hossain", username: "nasir", password: "1234", role: "member", balance: 450, mealActive: false, phone: "01744-444444", room: "105", joinDate: "2025-02-01", foodPref: "normal", allergies: "", status: "active" },
  ],
  formerMembers: [],
  seats: [
    { id: 1, number: "101", type: "single", status: "occupied", memberId: 2, floor: "1" },
    { id: 2, number: "102", type: "single", status: "occupied", memberId: 3, floor: "1" },
    { id: 3, number: "103", type: "single", status: "occupied", memberId: 4, floor: "1" },
    { id: 4, number: "104", type: "single", status: "occupied", memberId: 5, floor: "1" },
    { id: 5, number: "105", type: "single", status: "available", memberId: null, floor: "2" },
    { id: 6, number: "106", type: "double", status: "available", memberId: null, floor: "2" },
    { id: 7, number: "107", type: "single", status: "available", memberId: null, floor: "2" },
    { id: 8, number: "108", type: "double", status: "available", memberId: null, floor: "3" },
  ],
  mealOrders: [],
  transactions: [
    { id: 1, memberId: 2, type: "deposit", amount: 2500, note: "bKash deposit", txId: "BK240101", status: "approved", method: "bKash", date: "2025-05-01", category: "Advance Payment" },
    { id: 2, memberId: 3, type: "deposit", amount: 1500, note: "Nagad deposit", txId: "NG240102", status: "approved", method: "Nagad", date: "2025-05-02", category: "Advance Payment" },
    { id: 3, memberId: 4, type: "deposit", amount: 3000, note: "bKash deposit", txId: "BK240103", status: "approved", method: "bKash", date: "2025-05-03", category: "Seat Rent" },
    { id: 4, memberId: 5, type: "deposit", amount: 500, note: "bKash deposit", txId: "BK240110", status: "approved", method: "bKash", date: "2025-05-10", category: "Advance Payment" },
    { id: 5, memberId: 2, type: "meal", amount: -150, note: "3 meals", status: "auto", method: "auto", date: "2025-05-15", category: "Meal Bill" },
    { id: 6, memberId: 3, type: "monthly", amount: -700, note: "Monthly charge", status: "auto", method: "auto", date: "2025-05-01", category: "Seat Rent" },
  ],
  notices: [
    { id: 1, title: "মেস মিটিং", body: "আগামীকাল রাত ৯টায় ছাদে মেস মিটিং আছে।", date: "2025-05-18", author: "Forhad", category: "জরুরি", pinned: true, status: "active", expiryDate: "2025-06-18", targetAll: true, targetMembers: [] },
    { id: 2, title: "বিদ্যুৎ বিল", body: "এই মাসের বিদ্যুৎ বিল বেশি এসেছে। AC কম ব্যবহার করুন।", date: "2025-05-15", author: "Forhad", category: "বিল সংক্রান্ত", pinned: false, status: "active", expiryDate: "2025-06-15", targetAll: true, targetMembers: [] },
  ],
  complaints: [
    { id: 1, memberId: 2, title: "পানির চাপ কম", body: "সকালে পানির চাপ খুব কম থাকে।", status: "pending", date: "2025-05-17", reply: "", adminRead: false },
  ],
  weeklyMenu: [
    { day: "শনিবার", lunch: "ভাত, ডাল, মুরগি", dinner: "খিচুড়ি, ডিম ভুনা" },
    { day: "রবিবার", lunch: "ভাত, ডাল, মাছ", dinner: "ভাত, সবজি, ডাল" },
    { day: "সোমবার", lunch: "ভাত, গরু মাংস", dinner: "ভাত, ডাল, ডিম" },
    { day: "মঙ্গলবার", lunch: "ভাত, ডাল, মুরগি", dinner: "ভাত, মাছ" },
    { day: "বুধবার", lunch: "ভাত, খাসি মাংস", dinner: "ভাত, সবজি" },
    { day: "বৃহস্পতিবার", lunch: "ভাত, ডাল, মাছ", dinner: "বিরিয়ানি" },
    { day: "শুক্রবার", lunch: "পোলাও, গরু মাংস", dinner: "ভাত, ডাল, ডিম" },
  ],
  bazarCosts: [
    { id: 1, date: "2025-05-18", item: "মুরগি ৩ কেজি", amount: 900, addedBy: "Forhad", category: "বাজার" },
    { id: 2, date: "2025-05-18", item: "সবজি", amount: 250, addedBy: "Forhad", category: "বাজার" },
    { id: 3, date: "2025-05-17", item: "মাছ ২ কেজি", amount: 700, addedBy: "Forhad", category: "বাজার" },
  ],
  expenses: [
    { id: 1, date: "2025-05-01", category: "বাসা ভাড়া", amount: 15000, note: "মে মাসের ভাড়া" },
    { id: 2, date: "2025-05-05", category: "কারেন্ট বিল", amount: 2500, note: "এপ্রিল বিল" },
    { id: 3, date: "2025-05-05", category: "পানি বিল", amount: 500, note: "এপ্রিল বিল" },
    { id: 4, date: "2025-05-05", category: "ওয়াইফাই বিল", amount: 800, note: "মে মাস" },
  ],
  leaveNotices: [],
  cleaningSchedule: [
    { memberId: 2, day: "শনিবার" },
    { memberId: 3, day: "রবিবার" },
    { memberId: 4, day: "সোমবার" },
    { memberId: 5, day: "মঙ্গলবার" },
  ],
  mealRatings: [],
  chatMessages: [],
  messRules: [
    "রাত ১১টার পর জোরে কথা বলা বা গান বাজানো নিষেধ",
    "রান্নাঘর ব্যবহারের পর পরিষ্কার করতে হবে",
    "অতিথি রাত ১০টার পর থাকতে পারবে না",
    "মাসিক চাঁদা প্রতি মাসের ৫ তারিখের মধ্যে দিতে হবে",
    "বাইরে যাওয়ার আগে গ্যাস ও বিদ্যুৎ বন্ধ করুন",
    "অন্যের জিনিস অনুমতি ছাড়া ব্যবহার করা নিষেধ",
  ],
  announcements: [],
  maintenanceRequests: [],
  polls: [],
  visitorLog: [],
  gallery: [],
};

function loadUserId() {
  try {
    const s = localStorage.getItem("onukto-userid");
    return s ? parseInt(s) : null;
  } catch (e) { return null; }
}

export function useApp() { return useContext(AppContext); }

export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(loadUserId);

  useEffect(() => {
    const dataRef = ref(db, "messData");
    const unsub = onValue(dataRef, (snap) => {
      try {
        if (snap.exists()) {
          const val = snap.val();
          const toArr = (v, def=[]) => v ? (Array.isArray(v) ? v : Object.values(v)) : def;
          const fixed = {
            ...INITIAL_DATA, ...val,
            settings: { ...INITIAL_DATA.settings, ...(val.settings || {}) },
            members: toArr(val.members, INITIAL_DATA.members),
            formerMembers: toArr(val.formerMembers),
            seats: toArr(val.seats, INITIAL_DATA.seats),
            mealOrders: toArr(val.mealOrders),
            transactions: toArr(val.transactions, INITIAL_DATA.transactions),
            notices: toArr(val.notices, INITIAL_DATA.notices),
            complaints: toArr(val.complaints, INITIAL_DATA.complaints),
            weeklyMenu: toArr(val.weeklyMenu, INITIAL_DATA.weeklyMenu),
            bazarCosts: toArr(val.bazarCosts, INITIAL_DATA.bazarCosts),
            expenses: toArr(val.expenses, INITIAL_DATA.expenses),
            leaveNotices: toArr(val.leaveNotices),
            cleaningSchedule: toArr(val.cleaningSchedule, INITIAL_DATA.cleaningSchedule),
            mealRatings: toArr(val.mealRatings),
            chatMessages: toArr(val.chatMessages),
            messRules: toArr(val.messRules, INITIAL_DATA.messRules),
            announcements: toArr(val.announcements),
            maintenanceRequests: toArr(val.maintenanceRequests),
            polls: toArr(val.polls),
            visitorLog: toArr(val.visitorLog),
            gallery: toArr(val.gallery),
          };
          setData(fixed);
        } else {
          set(ref(db, "messData"), INITIAL_DATA);
          setData(INITIAL_DATA);
        }
      } catch(e) {
        setData(INITIAL_DATA);
      }
      setLoading(false);
    }, () => { setData(INITIAL_DATA); setLoading(false); });
    return () => unsub();
  }, []);

  function updateData(newData) {
    setData(newData);
    set(ref(db, "messData"), newData);
  }

  function login(username, password) {
    if (!data?.members) return false;
    const user = data.members.find(m => m.username === username && m.password === password);
    if (user) {
      setUserId(user.id);
      localStorage.setItem("onukto-userid", String(user.id));
      return true;
    }
    return false;
  }

  function logout() {
    setUserId(null);
    localStorage.removeItem("onukto-userid");
  }

  if (loading) return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#1a1f2e,#2d3561)", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Noto Sans Bengali',sans-serif" }}>
      <div style={{ textAlign:"center" }}>
        <div style={{ fontSize:56, marginBottom:16 }}>🍽️</div>
        <p style={{ color:"rgba(255,255,255,0.6)", fontSize:15 }}>অনুক্ত মেস লোড হচ্ছে...</p>
        <div style={{ width:40, height:3, background:"#4f6ef7", borderRadius:2, margin:"12px auto 0", animation:"none" }}></div>
      </div>
    </div>
  );

  const currentUser = userId && data?.members ? (data.members.find(m => m.id === userId) || null) : null;
  const page = currentUser ? (currentUser.role === "admin" ? "admin" : "member") : "login";
  const ctx = { data, updateData, currentUser, login, logout };

  return (
    <AppContext.Provider value={ctx}>
      {page === "login" && <Login />}
      {page === "admin" && <AdminDashboard />}
      {page === "member" && <MemberDashboard />}
    </AppContext.Provider>
  );
}
