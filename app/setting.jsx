import { useEffect, useRef, useState } from "react";
import { Alert, StyleSheet, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";
import { TOKEN } from "../api/api";

export default function setting() {
  const HA_URL = "ws://10.14.63.133:8123/api/websocket";
  const [states, setStates] = useState([]);
  const [plugState, setPlugState] = useState();
  const [eventChange, setEventChange] = useState();
  const wsRef = useRef(null);

  useEffect(() => {
    const ws = new WebSocket(HA_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("Connected to HA");
    };

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);

      if (msg.type === "auth_required") {
        ws.send(
          JSON.stringify({
            type: "auth",
            access_token: TOKEN,
          })
        );
      }

      if (msg.type === "auth_ok") {
        console.log("Auth OK");
        ws.send(JSON.stringify({ id: 1, type: "get_states" }));
        ws.send(JSON.stringify({ id: 2, type: "subscribe_entities" }));
        ws.send(
          JSON.stringify({
            id: 2,
            type: "subscribe_events",
            event_type: "state_changed",
          })
        );
      }

      // Handle states response
      if (msg.id === 1 && msg.type === "result") {
        // console.log("Received states", msg.result);
        setStates(msg.result);
        const plug = msg.result.find((s) => s.entity_id === "switch.plug");
        setPlugState(plug?.state);
        console.log("-----------", plug.state);
      }
      if (msg.type === "event") {
        if (msg.event.c) {
          setPlugState(msg?.event?.c["switch.plug"]["+"].s);
        }
      }
    };

    ws.onerror = (e) => console.log("WebSocket error", e);
    ws.onclose = () => console.log("Disconnected");

    return () => ws.close();
  }, []);

  const toggleSwitch = () => {
    try {
      console.log("55555", plugState);
      if (plugState == "unavailable") {
        Alert.alert("this plug si unavailable");
        return;
      }
      wsRef.current?.send(
        JSON.stringify({
          id: Date.now(), // unique id
          type: "call_service",
          domain: "switch",
          service: plugState == "off" ? "turn_on" : "turn_off",
          target: {
            entity_id: "switch.plug",
          },
        })
      );
      setPlugState(plugState == "off" ? "on" : "off");
    } catch (e) {
      console.log(e);
    }
  };
  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.container}>
      <TouchableOpacity onPress={toggleSwitch}>
        <Ionicons
          name="power"
          size={120}
          color={plugState == "on" ? "#1AB394" : "red"}
        />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flex: 1,
    backgroundColor: "#383838",
    justifyContent: "center",
    alignItems: "center",
  },
});
