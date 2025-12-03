import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import Dashboard from "./screens/Dashboard";
import Settings from "./screens/Settings";
import History from "./screens/History";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ActivityIndicator, View } from "react-native";

const Stack = createStackNavigator();

export default function App() {
  const [initialRoute, setInitialRoute] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const sIp = await AsyncStorage.getItem("pi_ip");
        setInitialRoute(sIp && sIp.trim() !== "" ? "Dashboard" : "Settings");
      } catch (e) {
        setInitialRoute("Settings");
      }
    })();
  }, []);

  if (!initialRoute) {
    return (
      <View style={{flex:1,justifyContent:"center",alignItems:"center"}}><ActivityIndicator/></View>
    ); // espera até sabermos a rota inicial
  }

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={initialRoute}>
        <Stack.Screen name="Dashboard" component={Dashboard} />
        <Stack.Screen name="Settings" component={Settings} />
        <Stack.Screen name="History" component={History} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}