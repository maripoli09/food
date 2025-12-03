import React, { useEffect, useState } from "react";
import { View, TextInput, Button, Alert, StyleSheet, Text } from "react-native";
import * as Storage from "../services/storage";
import ApiFactory from "../services/api";

export default function Settings() {
  const [ip, setIp] = useState("");
  const [port, setPort] = useState("8080");
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    (async () => {
      const cfg = await Storage.getConfig();
      setIp(cfg.ip || "");
      setPort(cfg.port || "8080");
    })();
  }, []);

  async function save() {
    await Storage.setConfig({ ip: ip.trim(), port: (port || "8080").trim() });
    Alert.alert("Configuração", "IP/porta guardados.");
  }

  async function testConnection() {
    if (!ip) {
      Alert.alert("Aviso", "Insira um IP válido antes de testar.");
      return;
    }
    setTesting(true);
    try {
      const api = ApiFactory.create(ip, port);
      const ok = await api.testConnection();
      if (ok) Alert.alert("Testar Ligação", "Ligação OK");
      else Alert.alert("Testar Ligação", "Falha na ligação. Verifique IP/porta e se o Raspberry Pi está ligado.");
    } catch (e) {
      console.warn("testConnection erro", e);
      Alert.alert("Testar Ligação", e.message || "Erro ao testar ligação");
    } finally {
      setTesting(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text>IP do Raspberry Pi</Text>
      <TextInput style={styles.input} value={ip} onChangeText={setIp} placeholder="192.168.x.x" autoCapitalize="none" />
      <Text>Porta</Text>
      <TextInput style={styles.input} value={port} onChangeText={setPort} keyboardType="numeric" />

      <View style={{ marginTop: 10 }}>
        <Button title={testing ? "A testar..." : "Testar Ligação"} onPress={testConnection} disabled={testing} />
      </View>

      <View style={{ marginTop: 8 }}>
        <Button title="Guardar" onPress={save} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12 },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 8, borderRadius: 6, marginTop: 6 },
});