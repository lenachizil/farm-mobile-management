import React, { useEffect, useState } from "react";
import { View, Text, Button } from "react-native";

export default function App() {
  const [msg, setMsg] = useState("Ready");

  const loadFromBackend = async () => {
    // 1) dacă butonul funcționează, măcar asta trebuie să se vadă imediat
    setMsg("Loading...");

    try {
      // 2) cache-buster ca să forțeze răspuns nou
      const url = `http://10.0.2.2:3000/?t=${Date.now()}`;
      console.log("FETCH:", url);

      const r = await fetch(url);
      const t = await r.text();
      console.log("RESPONSE:", t);

      setMsg(t);
    } catch (e) {
      console.log("FETCH ERROR:", e);
      setMsg("ERROR: " + String(e));
    }
  };

  useEffect(() => {
    loadFromBackend();
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 16 }}>
      <Text style={{ marginBottom: 20, textAlign: "center" }}>{msg}</Text>
      <Button title="Refresh from backend" onPress={loadFromBackend} />
    </View>
  );
}