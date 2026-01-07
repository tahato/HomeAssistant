import { useEffect, useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { TOKEN } from "../api/api";

export default function setting() {
  //   const ws = new WebSocket("ws://10.14.63.133:8123/api/websocket");
  const HA_URL = "ws://10.14.63.133:8123/api/websocket";
  const [states, setStates] = useState([]);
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
      }

      // Handle states response
      if (msg.id === 1 && msg.type === "result") {
        console.log("Received states", msg.result);
        setStates(msg.result);
      }
    };

    ws.onerror = (e) => console.log("WebSocket error", e);
    ws.onclose = () => console.log("Disconnected");

    return () => ws.close();
  }, []);

  const getAllStates = () => {
    wsRef.current?.send(
      JSON.stringify({
        id: 1,
        type: "get_states",
      })
    );
  };
  const switch_On = () => {
    try {
      wsRef.current?.send(
        JSON.stringify({
          id: Date.now(), // unique id
          type: "call_service",
          domain: "switch",
          service: "turn_on",
          target: {
            entity_id: "switch.plug",
          },
        })
      );
    } catch (e) {
      console.log(e);
    }
  };
  const switch_Off = () => {
    try {
      wsRef.current?.send(
        JSON.stringify({
          id: Date.now(), // unique id
          type: "call_service",
          domain: "switch",
          service: "turn_off",
          target: {
            entity_id: "switch.plug",
          },
        })
      );
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <SafeAreaView edges={["top", "bottom"]}>
      <TouchableOpacity onPress={getAllStates}>
        <Text>fetch data</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={switch_On}>
        <Text>plug on</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={switch_Off}>
        <Text>plug off</Text>
      </TouchableOpacity>
      <ScrollView contentContainerStyle={{ padding: 10, flexGrow: 1 }}>
        {/* {states?.map((state) => (
            <Text>{state.entity_id}</Text>
          ))} */}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({});
