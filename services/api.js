// api.js - factory Api.create(ip, port)
// Usa AbortController para timeout e devolve JSON ou lança Error com mensagem legível
const DEFAULT_TIMEOUT = 8000;

const buildBase = (ip, port) => {
  const ipa = (ip || "").trim();
  const p = (port || "8080").trim();
  return `http://${ipa}:${p}`;
};

async function fetchWithTimeout(url, options = {}, timeout = DEFAULT_TIMEOUT) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    return res;
  } catch (err) {
    clearTimeout(id);
    if (err.name === "AbortError") throw new Error("Tempo de ligação esgotado (timeout).");
    throw err;
  }
}

function create(ip, port) {
  const base = buildBase(ip, port);

  async function parseResponse(res) {
    const text = await res.text();
    try {
      const j = text ? JSON.parse(text) : null;
      if (!res.ok) {
        const msg = j && j.message ? j.message : `HTTP ${res.status}`;
        throw new Error(msg);
      }
      return j;
    } catch (e) {
      // Se JSON inválido ou outro erro
      if (e instanceof SyntaxError) throw new Error("Resposta inválida (JSON mal formatado).");
      throw e;
    }
  }

  return {
    async getStatus() {
      const url = `${base}/api/status`;
      const res = await fetchWithTimeout(url, { method: "GET", headers: { Accept: "application/json" } }, DEFAULT_TIMEOUT);
      return await parseResponse(res);
    },

    async dispense(body = { qtd: 1, tempo: 1.0 }) {
      const url = `${base}/api/dispense`;
      const res = await fetchWithTimeout(
        url,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
        DEFAULT_TIMEOUT
      );
      return await parseResponse(res);
    },

    async setServo(obj = { state: "open" }) {
      const url = `${base}/api/actuator/servo`;
      const res = await fetchWithTimeout(
        url,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(obj),
        },
        DEFAULT_TIMEOUT
      );
      return await parseResponse(res);
    },

    async testConnection() {
      try {
        await this.getStatus();
        return true;
      } catch (e) {
        return false;
      }
    },

    baseUrl: base,
  };
}

export default { create };