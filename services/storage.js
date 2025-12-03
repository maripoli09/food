import AsyncStorage from "@react-native-async-storage/async-storage";

const CFG_KEY = "@pi_config";
const READINGS_KEY = "@pi_readings";
const MAX_READINGS = 20;

function hasNumericSensor(reading) {
  if (!reading || !reading.sensors) return false;
  return Object.values(reading.sensors).some(v => typeof v === "number");
}

export async function getConfig() {
  try {
    const s = await AsyncStorage.getItem(CFG_KEY);
    return s ? JSON.parse(s) : { ip: "", port: "8080" };
  } catch (e) {
    console.warn("getConfig erro", e);
    return { ip: "", port: "8080" };
  }
}

export async function setConfig(cfg) {
  try {
    await AsyncStorage.setItem(CFG_KEY, JSON.stringify(cfg));
  } catch (e) {
    console.warn("setConfig erro", e);
  }
}

/**
 * Adiciona leitura válida ao histórico.
 * Se timestamp não existir, é gerado localmente.
 */
export async function addReading(reading) {
  try {
    if (!hasNumericSensor(reading)) {
      // ignora leituras sem valores numéricos
      return;
    }
    const s = await AsyncStorage.getItem(READINGS_KEY);
    const arr = s ? JSON.parse(s) : [];
    // garante timestamp local se não houver timestamp do servidor
    const r = { ...reading, timestamp: reading.timestamp || new Date().toISOString() };
    arr.unshift(r);
    if (arr.length > MAX_READINGS) arr.length = MAX_READINGS;
    await AsyncStorage.setItem(READINGS_KEY, JSON.stringify(arr));
  } catch (e) {
    console.warn("addReading erro", e);
  }
}

export async function getReadings() {
  try {
    const s = await AsyncStorage.getItem(READINGS_KEY);
    return s ? JSON.parse(s) : [];
  } catch (e) {
    console.warn("getReadings erro", e);
    return [];
  }
}

export async function clearReadings() {
  try {
    await AsyncStorage.removeItem(READINGS_KEY);
  } catch (e) {
    console.warn("clearReadings erro", e);
  }
}