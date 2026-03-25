import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 50,              
  duration: '1m',       
};

const BASE_URL = "http://localhost:8090";

export function setup() {
  const keycloakUrl = 'http://localhost:9090/realms/toolrent-realm/protocol/openid-connect/token';
  const payload = { client_id: 'k6-client', grant_type: 'password', username: 'daniel', password: '1234' };
  const params = { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } };
  const res = http.post(keycloakUrl, payload, params);
  
  if (res.status !== 200) return { token: null };
  return { token: res.json('access_token') }; 
}

export default function (data) {
  if (!data.token) return;
  const params = { headers: { 'Authorization': `Bearer ${data.token}` } };

  // Consultas pesadas a la BD (Épica 2 y Épica 6)
  http.get(`${BASE_URL}/api/v1/loans/`, params);
  http.get(`${BASE_URL}/api/v1/reports/tools/top`, params);

  sleep(1); 
}