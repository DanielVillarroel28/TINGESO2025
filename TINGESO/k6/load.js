import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '30s', target: 50 },
    { duration: '1m', target: 100 },
    { duration: '1m', target: 500 },
    { duration: '1m', target: 1000 }, 
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ["rate<0.01"],     
    http_req_duration: ["p(95)<1000"],   
  },
};

const BASE_URL = "http://localhost:8090";

export function setup() {
  const keycloakUrl = 'http://localhost:9090/realms/toolrent-realm/protocol/openid-connect/token';
  const payload = {
    client_id: 'k6-client',
    grant_type: 'password',
    username: 'daniel', 
    password: '1234'           
  };
  const params = { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } };
  const res = http.post(keycloakUrl, payload, params);

  if (res.status !== 200) return { token: null };
  return { token: res.json('access_token') }; 
}

export default function (data) {
  if (!data.token) return;

  const params = {
    headers: { 'Authorization': `Bearer ${data.token}` },
  };

  // Petición Épica 2 (Listar Préstamos)
  const resLoans = http.get(`${BASE_URL}/api/v1/loans/`, params);
  check(resLoans, { "GET Loans is 200": (r) => r.status === 200 });

  // Petición  Épica 6 (Reportes)
  const resReports = http.get(`${BASE_URL}/api/v1/reports/tools/top`, params);
  check(resReports, { "GET Reports is 200": (r) => r.status === 200 });


  sleep(2);
}