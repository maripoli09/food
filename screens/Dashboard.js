import React, { useEffect, useState, useRef, useCallback } from "react";
import { View, Button, StyleSheet, Alert, ActivityIndicator, Text, ScrollView } from "react-native";
import StatusCard from "../components/StatusCard";
import ActuatorControl from "../components/ActuatorControl";
import * as Storage from "../services/storage";
import ApiFactory from "../services/api";

function parseLastDistance(str) {
  if (!str) return null;
  const m = String(str).match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
}

function normalizeTimestamp(ts) {
  if (!ts) return null;
  try {
    const t = String(ts).trim().replace(" ", "T");
    let d = new Date(t);
    if (isNaN(d.getTime())) {
      const noMicro = t.replace(/\.\d+/, "");
      d = new Date(noMicro + "Z");
    }
    if (isNaN(d.getTime())) return null;
    return d.toISOString();
  } catch (e) {
    return null;
  }
}

export default function Dashboard({ navigation }) {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const intervalRef = useRef(null);

  const fetchStatus = useCallback(async () => {
    try {
      setLoading(true);
      const cfg = await Storage.getConfig();
      if (!cfg.ip || cfg.ip.trim() === "") {
        Alert.alert("Configuração", "IP do Raspberry Pi não configurado. Por favor, defina nas Definições.");
        navigation.navigate("Settings");
        return;
      }
      const api = ApiFactory.create(cfg.ip, cfg.port);
      const raw = await api.getStatus();

      // Mapeamento do JSON do servidor (quando não existe `sensors`)
      let s = raw;
      if (s && !s.sensors) {
        const sensors = {};
        if (s.last_distance) {
          const v = parseLastDistance(s.last_distance);
          if (v !== null) sensors.distance_cm = v;
        }
        for (const [k, v] of Object.entries(s)) {
          if (["last_distance", "ultima_dispensa", "last_log", "config"].includes(k)) continue;
          if (typeof v === "number") sensors[k] = v;
          else if (typeof v === "string" && v.trim() !== "" && !isNaN(Number(v))) sensors[k] = Number(v);
        }
        if (Object.keys(sensors).length > 0) {
          s = { ...s, sensors };
        }
      }

      // timestamp: prefere ultima_dispensa, senão usa timestamp do servidor, senão gera local
      let ts = null;
      if (raw && raw.ultima_dispensa) ts = normalizeTimestamp(raw.ultima_dispensa);
      if (!s) {
        Alert.alert("Resposta inválida", "Resposta do servidor inválida.");
        setStatus(null);
        return;
      }
      if (!s.timestamp) s.timestamp = ts || new Date().toISOString();

      // valida sensors (temos sensor numérico?)
      const hasNumeric = s.sensors && Object.values(s.sensors).some(v => typeof v === "number");
      if (!hasNumeric) {
        // mostra estado parcial (p.ex. config/numero_dispensas) mas não guarda
        setStatus(s);
        return;
      }

      // resposta válida: atualiza e guarda
      setStatus(s);
      await Storage.addReading(s);
    } catch (e) {
      console.warn("fetchStatus erro", e);
      Alert.alert("Erro de comunicação", e.message || "Falha ao obter dados do Raspberry Pi.");
      setStatus(null);
    } finally {
      setLoading(false);
    }
  }, [navigation]);

  useEffect(() => {
    (async () => {
      await fetchStatus();
      intervalRef.current = setInterval(fetchStatus, 8000);
    })();
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchStatus]);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={{ width: "100%", marginBottom: 8, flexDirection: "row", justifyContent: "space-between" }}>
        <Button title="Configurações" onPress={() => navigation.navigate("Settings")} />
        <Button title="Histórico" onPress={() => navigation.navigate("History")} />
      </View>

      {loading ? (
        <View style={{ width: "100%", alignItems: "center", marginTop: 12 }}>
          <ActivityIndicator size="large" />
          <Text style={{ marginTop: 8, color: "#666" }}>A carregar dados...</Text>
        </View>
      ) : (
        <View style={{ width: "100%" }}>
          <StatusCard status={status} />
        </View>
      )}

      <View style={styles.actions}>
        <Button title="Atualizar" onPress={fetchStatus} />
        <Button
          title="Iniciar atualização automática"
          onPress={() => {
            if (intervalRef.current) clearInterval(intervalRef.current);
            intervalRef.current = setInterval(fetchStatus, 8000);
            Alert.alert("Auto", "Atualização automática iniciada (8s).");
          }}
        />
      </View>

      <View style={{ marginTop: 12, width: "100%" }}>
        <ActuatorControl status={status} onAction={fetchStatus} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 12, alignItems: "center", backgroundColor: "#fff" },
  actions: { marginTop: 12, flexDirection: "row", justifyContent: "space-between", width: "100%" },
});