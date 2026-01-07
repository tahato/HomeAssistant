import axios from "axios";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ha, TOKEN } from "../api/api";

export default function index() {
  const [states, setStates] = useState([]);
  const [entities, setEntities] = useState({});
  const getAllStates = async () => {
    try {
      const res = await ha.get("/api/states");
      setStates(res.data);
      console.log("✔ STATES:", res.data);
    } catch (err) {
      console.log("❌ ERROR RESPONSE:", err);
      console.log("❌ FULL ERROR:", err);
    }
  };
  async function triggerTool(domain, service, entityId) {
    try {
      
      await axios.post(
        `http://192.168.1.20:8123/api/services/${domain}/${service}`,
        { entity_id: entityId },
        {
          headers: {
            Authorization: `Bearer ${TOKEN}`,
            "Content-Type": "application/json",
          },
        }
      ).then(res=>console.log('response',res.data))
        .catch(e=>console.log("errrrrrrrrror",e))
    
    } catch (e) {
     console.log("HA service error:", e.response?.data || e.message);
    }
  }

  // useEffect(() => {
  //   async function connect() {

  //     // Create WebSocket connection with token
  //     const connection = await createConnection({
  //       auth: { access_token: TOKEN },
  //       url: `http://10.14.63.133:8123/api/websocket`,
  //     });

  //     // Subscribe to all entity states
  //     subscribeEntities(connection, (newEntities) => {
  //       setEntities(newEntities);
  //       console.log("qsdfqsd", newEntities);

  //     });
  //   }

  //   connect();
  // }, []);

  return (
    <SafeAreaView edges={["top", "bottom"]}>
      <TouchableOpacity onPress={getAllStates}>
        <Text>fetch data</Text>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => triggerTool("light", "turn_on", "switch.plug")}
      >
        <Text>plug on</Text>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => triggerTool("switch", "turn_on", "switch.plug")}
      >
        <Text>plug off</Text>
      </TouchableOpacity>
      <ScrollView contentContainerStyle={{ padding: 10, flexGrow: 1 }}>
        {states?.map((state) => (
          <Text>{state.entity_id}</Text>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({});
