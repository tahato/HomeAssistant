import axios from "axios";

const HA_URL = "http://10.14.63.133:8123"; // or https://your-domain.com
export const TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJiYjYzNTQyZmJhYjg0YmU3OTM3NzU1MmI2MTEzNjFiNCIsImlhdCI6MTc2Nzc4MzUwMywiZXhwIjoyMDgzMTQzNTAzfQ.N4kdnEKYrqlMHahSHeaLMdInVYbedj0tekQH_4jFIuQ";

export const ha = axios.create({
  baseURL: HA_URL,
  headers: {
    Authorization: `Bearer ${TOKEN}`,
    "Content-Type": "application/json",
  },
});
