import React, { useEffect, useState } from "react";
import { View, FlatList, Text, StyleSheet, Button, Alert } from "react-native";
import * as Storage from "../services/storage";

export default function History() {
  const [readings, setReadings] = useState([]);

  async function load() {
    const r = await Storage.getReadings();
    setReadings(r);
  }

  useEffect(() => {
    load();
  }, []);

  async function clearAll() {
    await Storage.clearReadings();
    setReadings([]);
    Alert.alert("Histórico", "Histórico limpo.");
  }

  return (
    <View style={styles.container}>
      <View style={{ marginBottom: 8 }}>
        <Button title="Limpar Histórico" onPress={clearAll} color="#c62828" />
      </View>

      <FlatList
        data={readings}
        keyExtractor={(item, idx) => idx.toString()}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.ts}>{item.timestamp || "—"}</Text>
            <Text style={styles.val}>
              {(item.sensors && item.sensors.distance_cm != null) ? `${item.sensors.distance_cm} cm` : "Sem leitura"}
            </Text>
          </View>
        )}
        ListEmptyComponent={<Text>Sem leituras guardadas.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12 },
  row: { padding: 8, borderBottomWidth: 1, borderColor: "#eee", flexDirection: "row", justifyContent: "space-between" },
  ts: { color: "#666", width: "65%" },
  val: { fontWeight: "600" },
});