import React from "react";
import { View, Text, StyleSheet } from "react-native";

function formatTimestamp(ts) {
  if (!ts) return "—";
  try {
    const d = new Date(ts);
    if (isNaN(d.getTime())) return ts;
    return d.toLocaleString();
  } catch (e) {
    return ts;
  }
}

export default function StatusCard({ status }) {
  if (!status) {
    return (
      <View style={styles.card}>
        <Text style={styles.heading}>Estado</Text>
        <Text>Sem dados (atualize ou verifique ligação)</Text>
      </View>
    );
  }

  // sensor principal: prefer distance_cm, senão primeiro numérico
  const sensors = status.sensors || {};
  let mainKey = null;
  let mainValue = null;
  if (sensors.distance_cm != null) {
    mainKey = "distance_cm";
    mainValue = sensors.distance_cm;
  } else {
    for (const k of Object.keys(sensors)) {
      if (typeof sensors[k] === "number") {
        mainKey = k;
        mainValue = sensors[k];
        break;
      }
    }
  }

  const mainText = mainValue != null ? `${mainValue} ${mainKey === "distance_cm" ? "cm" : ""}` : "Sem leitura";
  const numDisp = status.numero_dispensas != null ? status.numero_dispensas : "—";
  const lastLog = status.last_log || "—";

  return (
    <View style={styles.card}>
      <Text style={styles.heading}>Estado</Text>
      <Text>Timestamp: {formatTimestamp(status.timestamp)}</Text>
      <Text>{mainKey ? `${mainKey}: ${mainText}` : `Sensor: ${mainText}`}</Text>
      <Text>Numero de dispensas: {numDisp}</Text>
      <Text>Último log: {lastLog}</Text>
      {/* Linha do servo removida conforme pedido */}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 12, borderWidth: 1, borderColor: "#ddd", borderRadius: 8, width: "100%", backgroundColor: "#fff" },
  heading: { fontWeight: "bold", marginBottom: 6 },
});