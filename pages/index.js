
import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
);

export default function Home() {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user || null);
    });

    const { data } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user || null);
      }
    );

    return () => data.subscription.unsubscribe();
  }, []);

  async function handleAuth(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;

        if (!data.session) {
          setMessage("Account created! Please check your email to confirm your account.");
        } else {
          setMessage("Account created successfully!");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }
    } catch (error) {
      setMessage(error.message);
    }

    setLoading(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
  }

  const styles = {
    page: {
      minHeight: "100vh",
      background: "#f7f8fc",
      fontFamily: "Arial, sans-serif",
      color: "#172033",
      padding: "25px",
    },
    card: {
      maxWidth: "440px",
      margin: "65px auto",
      background: "white",
      padding: "38px",
      borderRadius: "18px",
      boxShadow: "0 12px 40px rgba(0,0,0,0.08)",
    },
    input: {
      width: "100%",
      padding: "14px",
      marginTop: "9px",
      marginBottom: "18px",
      border: "1px solid #dce1e9",
      borderRadius: "9px",
      fontSize: "15px",
      boxSizing: "border-box",
    },
    button: {
      width: "100%",
      padding: "15px",
      background: "#f36b21",
      color: "white",
      border: "none",
      borderRadius: "9px",
      fontSize: "16px",
      fontWeight: "bold",
      cursor: "pointer",
    },
  };

  return (
    <main style={styles.page}>
      <header style={{
        maxWidth: "1100px",
        margin: "auto",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}>
        <h2 style={{ color: "#f36b21" }}>AMT VOICE AI</h2>
        <span>AI Calling Platform</span>
      </header>

      {!user ? (
        <section style={styles.card}>
          <div style={{ textAlign: "center" }}>
            <h1 style={{ fontSize: "30px", marginBottom: "8px" }}>
              {mode === "login" ? "Welcome Back" : "Create Account"}
            </h1>
            <p style={{ color: "#687386" }}>
              {mode === "login"
                ? "Login to your AI Calling Dashboard"
                : "Get started with AMT Voice AI"}
            </p>
          </div>

          <form onSubmit={handleAuth}>
            <label>Email Address</label>
            <input
              style={styles.input}
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              style={styles.input}
              type="password"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />

            <button style={styles.button} disabled={loading}>
              {loading
                ? "Please wait..."
                : mode === "login"
                ? "Login"
                : "Create Account"}
            </button>
          </form>

          {message && (
            <p style={{ color: "#d35400", marginTop: "18px" }}>
              {message}
            </p>
          )}

          <p style={{ textAlign: "center", marginTop: "25px" }}>
            {mode === "login"
              ? "New to AMT Voice AI? "
              : "Already have an account? "}
            <button
              onClick={() => {
                setMode(mode === "login" ? "signup" : "login");
                setMessage("");
              }}
              style={{
                border: "none",
                background: "none",
                color: "#f36b21",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              {mode === "login" ? "Sign Up" : "Login"}
            </button>
          </p>
        </section>
      ) : (
        <section style={{
          maxWidth: "1000px",
          margin: "55px auto",
          background: "white",
          padding: "35px",
          borderRadius: "18px",
        }}>
          <h1>Welcome to AMT Voice AI</h1>
          <p>Logged in as: {user.email}</p>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "18px",
            marginTop: "30px",
          }}>
            {["Outbound AI Calling", "Inbound AI Calling", "Call History", "Usage & Credits"].map((item) => (
              <div key={item} style={{
                padding: "25px",
                background: "#fff5ef",
                borderRadius: "12px",
                fontWeight: "bold",
              }}>
                {item}
                <p style={{ fontWeight: "normal", color: "#687386" }}>
                  Coming soon
                </p>
              </div>
            ))}
          </div>

          <button
            onClick={handleLogout}
            style={{ ...styles.button, marginTop: "30px", maxWidth: "180px" }}
          >
            Logout
          </button>
        </section>
      )}

      <footer style={{
        textAlign: "center",
        color: "#8992a3",
        marginTop: "55px",
      }}>
        © 2026 AMT Voice AI. All rights reserved.
      </footer>
    </main>
  );
}
