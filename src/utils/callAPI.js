import axios from "axios";

const BASEURL = import.meta.env.VITE_BASE_URL;

export const callAPI = async ({ method = "GET", endpoint, payload = {}, headers = {}, params = {} }) => {
  const config = {
    url: `${BASEURL}${endpoint}`,
    method,
    headers,
    data: method === "GET" ? undefined : payload,
    params: method === "GET" ? payload : params,
  };

  const response = await axios(config);
  return response.data;
};
