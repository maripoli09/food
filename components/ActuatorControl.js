import React, { useState } from "react";
import { View, Button, Alert, ActivityIndicator } from "react-native";
import * as Storage from "../services/storage";
import ApiFactory from "../services/api";

/**
 * Componente simplificado: apenas Dispensa remoto.
 * Não mostra estado do servo.
 */

export default function ActuatorControl({ onAction }) {
  const [busy, setBusy] = useState(false);

  async function dispense() {
    try {
      setBusy(true);
      const cfg = await Storage.getConfig();
      if (!cfg.ip) {
        Alert.alert("Erro", "IP do Raspberry Pi não está configurado.");
        return;
      }
      const api = ApiFactory.create(cfg.ip, cfg.port);
      const res = await api.dispense({ qtd: 1, tempo: 1.0 });
      if (res && res.status === "ok") {
        Alert.alert("Dispensa", "Comando aceite.");
      } else {
        Alert.alert("Dispensa", res?.message || "Resposta inesperada do servidor.");
      }
      if (onAction) onAction();
    } catch (e) {
      console.warn("dispense erro", e);
      Alert.alert("Erro", e.message || "Falha ao enviar comando de dispensa.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={{ alignItems: "center", width: "100%" }}>
      {busy ? (
        <ActivityIndicator />
      ) : (
        <Button title="Dispensar (remoto)" onPress={dispense} color="#28a745" />
      )}
    </View>
  );
}