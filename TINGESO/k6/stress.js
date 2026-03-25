import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 2000 },
    { duration: '30s', target: 5000 }, 
    { duration: '30s', target: 7000 },
    { duration: '30s', target: 8000 },
    //{ duration: '30s', target: 9000 },  
    { duration: '30s', target: 0 },   
  ],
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

  //Epica 2
  http.get(`${BASE_URL}/api/v1/loans/`, params);
  //Epica 6
  http.get(`${BASE_URL}/api/v1/reports/tools/top`, params);

  sleep(0.2); 
}