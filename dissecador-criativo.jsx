import { useState } from "react";

const SYSTEM_PROMPT = `Você é um especialista em copy de resposta direta e dissecação de criativos para anúncios. Sua tarefa é analisar um criativo (composto por gancho, corpo e chamada) e extrair as informações estratégicas de cada parte com precisão cirúrgica.

Ao receber um criativo, responda APENAS em JSON válido, sem texto adicional, sem markdown, sem backticks. Use exatamente esta estrutura:

{
  "gancho": {
    "como_chama_atencao": "string descrevendo o mecanismo de atenção usado",
    "publico_alcancado": "string descrevendo o público-alvo",
    "ponto_dor_desejo": "string descrevendo o ponto de dor ou desejo explorado"
  },
  "corpo": {
    "big_idea": "string com a grande ideia central",
    "premissas": ["premissa 1", "premissa 2", "..."],
    "promessas": ["promessa 1", "promessa 2", "..."],
    "provas": ["prova 1", "prova 2", "..."],
    "narrativas": ["narrativa 1", "narrativa 2", "..."]
  },
  "chamada": {
    "proximo_passo": "string com o próximo passo solicitado",
    "por_que_clicar": "string com o motivo para clicar",
    "escassez": "string com o elemento de escassez",
    "urgencia": "string com o que justifica a urgência"
  }
}`;

const sectionColors = {
  gancho: { bg: "#FF3C3C", light: "#FFF0F0", border: "#FF3C3C", icon: "🎣" },
  corpo: { bg: "#1A1A2E", light: "#F0F0FF", border: "#1A1A2E", icon: "🧠" },
  chamada: { bg: "#00B37E", light: "#F0FFF8", border: "#00B37E", icon: "⚡" },
};

const labels = {
  gancho: {
    title: "GANCHO",
    fields: {
      como_chama_atencao: "Como chama atenção",
      publico_alcancado: "Público alcançado",
      ponto_dor_desejo: "Ponto de dor / desejo",
    },
  },
  corpo: {
    title: "CORPO / CONTEÚDO",
    fields: {
      big_idea: "Big Idea",
      premissas: "Premissas",
      promessas: "Promessas",
      provas: "Provas",
      narrativas: "Narrativas",
    },
  },
  chamada: {
    title: "CHAMADA (CTA)",
    fields: {
      proximo_passo: "Próximo passo",
      por_que_clicar: "Por que clicar?",
      escassez: "Elemento de escassez",
      urgencia: "O que justifica a urgência?",
    },
  },
};

const arrayFields = ["premissas", "promessas", "provas", "narrativas"];

export default function App() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleAnalyze = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: [{ role: "user", content: `Disseque este criativo:\n\n${input}` }],
        }),
      });

      const data = await response.json();
      const text = data.content?.map((b) => b.text || "").join("") || "";
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setResult(parsed);
    } catch (e) {
      setError("Erro ao processar. Verifique se o criativo está completo e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const copyPrompt = () => {
    navigator.clipboard.writeText(SYSTEM_PROMPT);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderField = (key, value, sectionKey) => {
    const color = sectionColors[sectionKey];
    const isArray = arrayFields.includes(key);
    const label = labels[sectionKey].fields[key];

    return (
      <div key={key} style={{
        marginBottom: "18px",
        padding: "14px 16px",
        background: "#fff",
        borderRadius: "10px",
        borderLeft: `4px solid ${color.bg}`,
        boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
      }}>
        <div style={{
          fontSize: "10px",
          fontWeight: "800",
          textTransform: "uppercase",
          letterSpacing: "1.5px",
          color: color.bg,
          marginBottom: "6px",
          fontFamily: "'Space Mono', monospace",
        }}>{label}</div>
        {isArray ? (
          <ul style={{ margin: 0, paddingLeft: "18px" }}>
            {(Array.isArray(value) ? value : [value]).map((item, i) => (
              <li key={i} style={{
                fontSize: "14px",
                color: "#1a1a2e",
                lineHeight: "1.6",
                marginBottom: "4px",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
              }}>{item}</li>
            ))}
          </ul>
        ) : (
          <p style={{
            margin: 0,
            fontSize: "14px",
            color: "#1a1a2e",
            lineHeight: "1.6",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}>{value}</p>
        )}
      </div>
    );
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; background: #0D0D0D; }
        textarea:focus { outline: none; }
        button:hover { opacity: 0.88; transform: translateY(-1px); }
        button { transition: all 0.15s ease; }
        .section-card { animation: fadeUp 0.4s ease forwards; }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #1a1a1a; }
        ::-webkit-scrollbar-thumb { background: #444; border-radius: 3px; }
      `}</style>

      <div style={{
        minHeight: "100vh",
        background: "#0D0D0D",
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        padding: "0 0 60px",
      }}>
        {/* Header */}
        <div style={{
          background: "linear-gradient(135deg, #FF3C3C 0%, #1A1A2E 60%, #00B37E 100%)",
          padding: "40px 24px 32px",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}>
          <div style={{
            position: "absolute", inset: 0,
            background: "repeating-linear-gradient(45deg, transparent, transparent 40px, rgba(255,255,255,0.02) 40px, rgba(255,255,255,0.02) 80px)",
          }} />
          <div style={{ position: "relative" }}>
            <div style={{
              display: "inline-block",
              background: "rgba(255,255,255,0.1)",
              border: "1px solid rgba(255,255,255,0.2)",
              borderRadius: "100px",
              padding: "4px 14px",
              fontSize: "11px",
              fontWeight: "700",
              letterSpacing: "2px",
              color: "#fff",
              marginBottom: "16px",
              fontFamily: "'Space Mono', monospace",
              textTransform: "uppercase",
            }}>DISSECADOR DE CRIATIVOS</div>
            <h1 style={{
              margin: "0 0 10px",
              fontSize: "clamp(28px, 5vw, 48px)",
              fontWeight: "800",
              color: "#fff",
              lineHeight: 1.1,
              letterSpacing: "-1px",
            }}>Anatomia do Criativo</h1>
            <p style={{
              margin: 0,
              color: "rgba(255,255,255,0.7)",
              fontSize: "15px",
              maxWidth: "460px",
              marginInline: "auto",
              lineHeight: 1.5,
            }}>Cole seu criativo abaixo e extraia gancho, corpo e chamada com precisão cirúrgica.</p>
          </div>
        </div>

        {/* Main */}
        <div style={{ maxWidth: "720px", margin: "0 auto", padding: "32px 20px 0" }}>

          {/* Input */}
          <div style={{
            background: "#1A1A1A",
            borderRadius: "16px",
            border: "1px solid #2a2a2a",
            overflow: "hidden",
            marginBottom: "20px",
          }}>
            <div style={{
              padding: "12px 16px",
              borderBottom: "1px solid #2a2a2a",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}>
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#FF3C3C" }} />
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#FFB800" }} />
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#00B37E" }} />
              <span style={{
                marginLeft: "8px",
                fontSize: "11px",
                color: "#666",
                fontFamily: "'Space Mono', monospace",
                textTransform: "uppercase",
                letterSpacing: "1px",
              }}>criativo.txt</span>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={"Cole aqui o seu criativo completo...\n\n[GANCHO]\n...\n\n[CORPO]\n...\n\n[CHAMADA]\n..."}
              style={{
                width: "100%",
                minHeight: "200px",
                background: "transparent",
                border: "none",
                padding: "20px",
                fontSize: "14px",
                color: "#e0e0e0",
                lineHeight: "1.7",
                resize: "vertical",
                fontFamily: "'Space Mono', monospace",
              }}
            />
          </div>

          {/* Button */}
          <button
            onClick={handleAnalyze}
            disabled={loading || !input.trim()}
            style={{
              width: "100%",
              padding: "16px",
              background: loading ? "#333" : "linear-gradient(135deg, #FF3C3C, #FF6B6B)",
              color: "#fff",
              border: "none",
              borderRadius: "12px",
              fontSize: "15px",
              fontWeight: "800",
              cursor: loading || !input.trim() ? "not-allowed" : "pointer",
              letterSpacing: "0.5px",
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              marginBottom: "28px",
            }}
          >
            {loading ? "⏳ Dissecando..." : "🔬 Dissecar Criativo"}
          </button>

          {error && (
            <div style={{
              background: "#2a0a0a",
              border: "1px solid #FF3C3C",
              borderRadius: "10px",
              padding: "14px 16px",
              color: "#FF3C3C",
              fontSize: "13px",
              marginBottom: "20px",
            }}>{error}</div>
          )}

          {/* Results */}
          {result && (
            <div>
              {["gancho", "corpo", "chamada"].map((section, i) => {
                const color = sectionColors[section];
                const sectionData = result[section];
                return (
                  <div key={section} className="section-card" style={{
                    animationDelay: `${i * 0.1}s`,
                    marginBottom: "20px",
                    borderRadius: "16px",
                    overflow: "hidden",
                    border: `1px solid ${color.bg}33`,
                  }}>
                    <div style={{
                      background: color.bg,
                      padding: "14px 20px",
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}>
                      <span style={{ fontSize: "20px" }}>{color.icon}</span>
                      <span style={{
                        color: "#fff",
                        fontWeight: "800",
                        fontSize: "13px",
                        letterSpacing: "2px",
                        textTransform: "uppercase",
                        fontFamily: "'Space Mono', monospace",
                      }}>{labels[section].title}</span>
                    </div>
                    <div style={{
                      background: color.light,
                      padding: "20px",
                    }}>
                      {Object.entries(sectionData).map(([key, value]) =>
                        renderField(key, value, section)
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Copy prompt button */}
              <div style={{
                marginTop: "32px",
                padding: "20px",
                background: "#1A1A1A",
                borderRadius: "12px",
                border: "1px solid #2a2a2a",
                textAlign: "center",
              }}>
                <p style={{
                  color: "#888",
                  fontSize: "12px",
                  margin: "0 0 12px",
                  fontFamily: "'Space Mono', monospace",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                }}>Quer usar este prompt no ChatGPT ou outro modelo?</p>
                <button
                  onClick={copyPrompt}
                  style={{
                    background: "#2a2a2a",
                    border: "1px solid #444",
                    borderRadius: "8px",
                    color: "#ccc",
                    padding: "10px 20px",
                    fontSize: "13px",
                    cursor: "pointer",
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    fontWeight: "600",
                  }}
                >
                  {copied ? "✅ Copiado!" : "📋 Copiar Prompt do Sistema"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
