import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
);

const styles = {
  page: { minHeight: "100vh", background: "#f5f6fa", fontFamily: "Arial, sans-serif", color: "#172033", padding: "28px 5%" },
  card: { background: "#fff", padding: 24, borderRadius: 16, boxShadow: "0 4px 20px #00000008", marginBottom: 20 },
  button: { background: "#f36b21", color: "#fff", border: 0, padding: "12px 20px", borderRadius: 8, cursor: "pointer", fontWeight: "bold" },
  input: { width: "100%", padding: 12, border: "1px solid #d8dce5", borderRadius: 8, marginTop: 7, marginBottom: 15, boxSizing: "border-box" },
  muted: { color: "#687386" }
};

export default function Home() {
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState("dashboard");

  const [agents, setAgents] = useState([]);
  const [leads, setLeads] = useState([]);
  const [calls, setCalls] = useState([]);

  const [agentName, setAgentName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [agentType, setAgentType] = useState("Outbound");
  const [language, setLanguage] = useState("Hindi");
  const [voice, setVoice] = useState("Female");

  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadAgent, setLeadAgent] = useState("");
  const [leadNotes, setLeadNotes] = useState("");
  const [profileName, setProfileName] = useState("");
const [profileCategory, setProfileCategory] = useState("");
const [profileDescription, setProfileDescription] = useState("");
const [profileWebsite, setProfileWebsite] = useState("");
const [profileLocation, setProfileLocation] = useState("");
const [profileServices, setProfileServices] = useState("");
const [profileProducts, setProfileProducts] = useState("");
const [profilePricing, setProfilePricing] = useState("");
const [profileHours, setProfileHours] = useState("");
const [profileFaqs, setProfileFaqs] = useState("");
const [profileInstructions, setProfileInstructions] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user || null);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
  loadData();
  loadBusinessProfile();
}
  }, [user]);

  async function loadData() {
    const [agentResult, leadResult, callResult] = await Promise.all([
      supabase.from("ai_agents").select("*").order("created_at", { ascending: false }),
      supabase.from("leads").select("*").order("created_at", { ascending: false }),
      supabase.from("call_logs").select("*").order("created_at", { ascending: false })
    ]);

    if (!agentResult.error) setAgents(agentResult.data || []);
    if (!leadResult.error) setLeads(leadResult.data || []);
    if (!callResult.error) setCalls(callResult.data || []);
  }
  
async function loadBusinessProfile() {
  if (!user) return;

  const { data, error } = await supabase
    .from("business_profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    setMessage(error.message);
    return;
  }

  if (data) {
    setProfileName(data.business_name || "");
    setProfileCategory(data.business_category || "");
    setProfileDescription(data.business_description || "");
    setProfileWebsite(data.website || "");
    setProfileLocation(data.business_location || "");
    setProfileServices(Array.isArray(data.services) ? data.services.join("\n") : "");
    setProfileProducts(Array.isArray(data.products) ? data.products.join("\n") : "");
    setProfilePricing(Array.isArray(data.pricing_details) ? data.pricing_details.join("\n") : "");
    setProfileHours(Array.isArray(data.working_hours) ? data.working_hours.join("\n") : "");
    setProfileFaqs(Array.isArray(data.faqs) ? data.faqs.join("\n") : "");
    setProfileInstructions(data.additional_instructions || "");
  }
}

async function saveBusinessProfile() {
  if (!user) return;

  setLoading(true);
  setMessage("");

  const { error } = await supabase
    .from("business_profiles")
    .upsert({
      user_id: user.id,
      business_name: profileName,
      business_category: profileCategory,
      business_description: profileDescription,
      website: profileWebsite,
      business_location: profileLocation,
      services: profileServices.split("\n").filter(Boolean),
      products: profileProducts.split("\n").filter(Boolean),
      pricing_details: profilePricing.split("\n").filter(Boolean),
      working_hours: profileHours.split("\n").filter(Boolean),
      faqs: profileFaqs.split("\n").filter(Boolean),
      additional_instructions: profileInstructions,
      updated_at: new Date().toISOString()
    }, { onConflict: "user_id" });

  if (error) {
    setMessage(error.message);
  } else {
    setMessage("Business Profile saved successfully!");
  }

  setLoading(false);
}


  async function handleAuth(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;

        if (!data.session) {
          setMessage("Account created! Please verify your email, then login.");
        } else {
          setMessage("Account created successfully!");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (error) {
      setMessage(error.message);
    }

    setLoading(false);
  }

  async function logout() {
    await supabase.auth.signOut();
    setUser(null);
  }

  async function createAgent(e) {
    e.preventDefault();
    setMessage("");

    const { error } = await supabase.from("ai_agents").insert([{
      user_id: user.id,
      agent_name: agentName,
      business_name: businessName,
      agent_type: agentType,
      language,
      voice
    }]);

    if (error) {
      setMessage(error.message);
      return;
    }

    setAgentName("");
    setBusinessName("");
    setMessage("AI Agent saved successfully!");
    await loadData();
  }

  async function createLead(e) {
    e.preventDefault();
    setMessage("");

    const { error } = await supabase.from("leads").insert([{
      user_id: user.id,
      agent_id: leadAgent || null,
      full_name: leadName,
      phone_number: leadPhone,
      status: "New",
      notes: leadNotes
    }]);

    if (error) {
      setMessage(error.message);
      return;
    }

    setLeadName("");
    setLeadPhone("");
    setLeadAgent("");
    setLeadNotes("");
    setMessage("Lead saved successfully!");
    await loadData();
  }

  const navItems = [
    ["dashboard", "Dashboard"],
    ["agents", "AI Agents"],
    ["leads", "Leads"],
    ["calls", "Call History"]
    ["profile", "Business Profile"],
  ];

  if (!user) {
    return (
      <main style={{ ...styles.page, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <section style={{ ...styles.card, width: "100%", maxWidth: 430, padding: 35 }}>
          <h2 style={{ color: "#f36b21", textAlign: "center" }}>AMT VOICE AI</h2>
          <h1 style={{ textAlign: "center" }}>{mode === "login" ? "Welcome Back" : "Create Account"}</h1>
          <p style={{ ...styles.muted, textAlign: "center" }}>AI Calling Platform</p>

          <form onSubmit={handleAuth}>
            <label>Email Address</label>
            <input style={styles.input} type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your email" />

            <label>Password</label>
            <input style={styles.input} type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)} placeholder="Minimum 6 characters" />

            <button style={{ ...styles.button, width: "100%" }} disabled={loading}>
              {loading ? "Please wait..." : mode === "login" ? "Login" : "Sign Up"}
            </button>
          </form>

          {message && <p>{message}</p>}

          <p style={{ textAlign: "center", marginTop: 22 }}>
            {mode === "login" ? "New to AMT Voice AI?" : "Already have an account?"}{" "}
            <button onClick={() => { setMode(mode === "login" ? "signup" : "login"); setMessage(""); }}
              style={{ border: 0, background: "none", color: "#f36b21", cursor: "pointer", fontWeight: "bold" }}>
              {mode === "login" ? "Sign Up" : "Login"}
            </button>
          </p>
        </section>
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 15, marginBottom: 25 }}>
        <div>
          <h2 style={{ color: "#f36b21", margin: 0 }}>AMT VOICE AI</h2>
          <span style={styles.muted}>AI Calling Platform</span>
        </div>
        <div>
          <span style={{ marginRight: 15 }}>{user.email}</span>
          <button style={styles.button} onClick={logout}>Logout</button>
        </div>
      </header>

      <nav style={{ ...styles.card, display: "flex", gap: 10, flexWrap: "wrap", padding: 14 }}>
        {navItems.map(([key, label]) => (
          <button key={key} onClick={() => { setTab(key); setMessage(""); }}
            style={{ ...styles.button, background: tab === key ? "#f36b21" : "#fff1e9", color: tab === key ? "#fff" : "#a94b18" }}>
            {label}
          </button>
        ))}
      </nav>

      {message && (
        <div style={{ ...styles.card, borderLeft: "4px solid #f36b21", padding: 14 }}>
          {message}
        </div>
      )}

      {tab === "dashboard" && (
        <>
          <section style={styles.card}>
            <h1>Welcome to AMT Voice AI</h1>
            <p style={styles.muted}>Manage your AI calling business from one place.</p>
          </section>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 16 }}>
            {[
              ["AI Agents", agents.length],
              ["Total Leads", leads.length],
              ["Total Calls", calls.length],
              ["Account", "Active"]
            ].map(([label, value]) => (
              <section key={label} style={styles.card}>
                <p style={styles.muted}>{label}</p>
                <h2 style={{ color: "#f36b21", marginBottom: 0 }}>{value}</h2>
              </section>
            ))}
          </div>

          <section style={styles.card}>
            <h3>Quick Actions</h3>
            <button style={{ ...styles.button, marginRight: 10 }} onClick={() => setTab("agents")}>Create AI Agent</button>
            <button style={styles.button} onClick={() => setTab("leads")}>Add New Lead</button>
          </section>
        </>
      )}

      {tab === "agents" && (
        <>
          <section style={styles.card}>
            <h2>Create New AI Agent</h2>
            <form onSubmit={createAgent}>
              <label>Agent Name</label>
              <input style={styles.input} required value={agentName} onChange={e => setAgentName(e.target.value)} placeholder="Example: Sales Assistant" />

              <label>Business Name</label>
              <input style={styles.input} required value={businessName} onChange={e => setBusinessName(e.target.value)} placeholder="Your business name" />

              <label>Agent Type</label>
              <select style={styles.input} value={agentType} onChange={e => setAgentType(e.target.value)}>
                <option>Outbound</option>
                <option>Inbound</option>
              </select>

              <label>Language</label>
              <select style={styles.input} value={language} onChange={e => setLanguage(e.target.value)}>
                <option>Hindi</option>
                <option>English</option>
                <option>Marathi</option>
              </select>

              <label>Voice</label>
              <select style={styles.input} value={voice} onChange={e => setVoice(e.target.value)}>
                <option>Female</option>
                <option>Male</option>
              </select>

              <button style={styles.button}>Save AI Agent</button>
            </form>
          </section>

          <section style={styles.card}>
            <h2>Your AI Agents ({agents.length})</h2>
            {agents.length === 0 ? <p style={styles.muted}>No agents created yet.</p> :
              agents.map(agent => (
                <div key={agent.id} style={{ padding: 15, borderBottom: "1px solid #eee" }}>
                  <b>{agent.agent_name}</b>
                  <p style={styles.muted}>{agent.business_name} · {agent.agent_type} · {agent.language} · {agent.voice}</p>
                </div>
              ))}
          </section>
        </>
      )}

      {tab === "leads" && (
        <>
          <section style={styles.card}>
            <h2>Add New Lead</h2>
            <form onSubmit={createLead}>
              <label>Customer Name</label>
              <input style={styles.input} required value={leadName} onChange={e => setLeadName(e.target.value)} placeholder="Customer full name" />

              <label>Phone Number</label>
              <input style={styles.input} required type="tel" value={leadPhone} onChange={e => setLeadPhone(e.target.value)} placeholder="Customer phone number" />

              <label>Assign AI Agent</label>
              <select style={styles.input} value={leadAgent} onChange={e => setLeadAgent(e.target.value)}>
                <option value="">No agent selected</option>
                {agents.map(agent => <option key={agent.id} value={agent.id}>{agent.agent_name}</option>)}
              </select>

              <label>Notes</label>
              <textarea style={{ ...styles.input, minHeight: 80 }} value={leadNotes} onChange={e => setLeadNotes(e.target.value)} placeholder="Optional notes" />

              <button style={styles.button}>Save Lead</button>
            </form>
          </section>

          <section style={styles.card}>
            <h2>Your Leads ({leads.length})</h2>
            {leads.length === 0 ? <p style={styles.muted}>No leads added yet.</p> :
              leads.map(lead => (
                <div key={lead.id} style={{ padding: 14, borderBottom: "1px solid #eee" }}>
                  <b>{lead.full_name}</b>
                  <p style={styles.muted}>{lead.phone_number} · {lead.status}</p>
                  {lead.notes && <p>{lead.notes}</p>}
                </div>
              ))}
          </section>
        </>
      )}

      {tab === "calls" && (
        <section style={styles.card}>
          <h2>Call History ({calls.length})</h2>
          {calls.length === 0 ? <p style={styles.muted}>No calls recorded yet. Call records will appear here after calling is connected.</p> :
            calls.map(call => (
              <div key={call.id} style={{ padding: 14, borderBottom: "1px solid #eee" }}>
                <b>{call.phone_number || "Unknown number"}</b>
                <p style={styles.muted}>
                  {call.call_type || "Call"} · {call.status || "Unknown status"} · {call.duration_seconds || 0} seconds
                </p>
                {call.transcript && <p>{call.transcript}</p>}
              </div>
            ))}
        </section>
      )}
      {tab === "profile" && (
        <>
          <section style={styles.card}>
            <h2>Business Profile</h2>
            <p style={styles.muted}>
              Add your business information. Your AI agents will use this information for inbound and outbound calls.
            </p>

            <form onSubmit={(e) => { e.preventDefault(); saveBusinessProfile(); }}>
              <label>Business Name</label>
              <input style={styles.input} required value={profileName} onChange={e => setProfileName(e.target.value)} placeholder="Your business name" />

              <label>Business Category</label>
              <input style={styles.input} value={profileCategory} onChange={e => setProfileCategory(e.target.value)} placeholder="e.g. Real Estate, Hospital, Education" />

              <label>Business Description</label>
              <textarea style={styles.input} value={profileDescription} onChange={e => setProfileDescription(e.target.value)} placeholder="Describe your business and what you do" />

              <label>Website</label>
              <input style={styles.input} value={profileWebsite} onChange={e => setProfileWebsite(e.target.value)} placeholder="https://example.com" />

              <label>Business Location</label>
              <input style={styles.input} value={profileLocation} onChange={e => setProfileLocation(e.target.value)} placeholder="City, State" />

              <label>Services (one per line)</label>
              <textarea style={styles.input} value={profileServices} onChange={e => setProfileServices(e.target.value)} placeholder="Service 1&#10;Service 2" />

              <label>Products (one per line)</label>
              <textarea style={styles.input} value={profileProducts} onChange={e => setProfileProducts(e.target.value)} placeholder="Product 1&#10;Product 2" />

              <label>Pricing Details</label>
              <textarea style={styles.input} value={profilePricing} onChange={e => setProfilePricing(e.target.value)} placeholder="Prices, packages and offers" />

              <label>Working Hours</label>
              <textarea style={styles.input} value={profileHours} onChange={e => setProfileHours(e.target.value)} placeholder="Monday to Saturday, 10 AM to 7 PM" />

              <label>Frequently Asked Questions (one per line)</label>
              <textarea style={styles.input} value={profileFaqs} onChange={e => setProfileFaqs(e.target.value)} placeholder="Question and answer details" />

              <label>Additional AI Instructions</label>
              <textarea style={styles.input} value={profileInstructions} onChange={e => setProfileInstructions(e.target.value)} placeholder="How should your AI talk to customers? What should it ask? What should it avoid promising?" />

              <button style={styles.button} type="submit" disabled={loading}>
                {loading ? "Saving..." : "Save Business Profile"}
              </button>
            </form>
          </section>
        </>
      )}

      <footer style={{ textAlign: "center", color: "#8a93a3", padding: 25 }}>
        © 2026 AMT Voice AI. All rights reserved.
      </footer>
    </main>
  );
}
