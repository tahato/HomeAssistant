import { useEffect, useRef, useState } from "react";
import { StyleSheet, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";
import { TOKEN } from "../api/api";

export default function setting() {
  //   const ws = new WebSocket("ws://10.14.63.133:8123/api/websocket");
  const HA_URL = "ws://10.14.63.133:8123/api/websocket";
  const [states, setStates] = useState([]);
  const [plugState, setPlugState] = useState([]);
  const [toggle, setToggle] = useState(false);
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
        ws.send(
          JSON.stringify({
            id: 1,
            type: "get_states",
          })
        );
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
  useEffect(() => {
    if (states.length === 0) return;

    const plug = states.find((s) => s.entity_id === "switch.plug");
    setPlugState(plug?.state);
    console.log("Plug state:", plug?.state);
  }, [states]);

  // const getAllStates = () => {
  //   wsRef.current?.send(
  //     JSON.stringify({
  //       id: 1,
  //       type: "get_states",
  //     })
  //   );

  // };

  const toggleSwitch = () => {
    try {
      console.log(plugState);
      
      wsRef.current?.send(
        JSON.stringify({
          id: Date.now(), // unique id
          type: "call_service",
          domain: "switch",
          service: plugState == 'off' ? "turn_on" : "turn_off",
          target: {
            entity_id: "switch.plug",
          },
        })
      );
      setPlugState(plugState== 'off'? 'on':'off')
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.container}>
      {/* <TouchableOpacity onPress={getAllStates}>
        <Text>fetch data</Text>
      </TouchableOpacity> */}
      <TouchableOpacity onPress={toggleSwitch}>
        <Ionicons
          name="power"
          size={120}
          color={plugState == "on" ? "#1AB394" : "red"}
        />
      </TouchableOpacity>
      {/* 
      <ScrollView contentContainerStyle={{ padding: 10, flexGrow: 1 }}>
        {states?.map((state) => (
          <Text key={state.context.id}>{state.entity_id}</Text>
        ))}
      </ScrollView> */}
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
