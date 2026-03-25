import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 50 },
    { duration: '30s', target: 100 },
    { duration: '30s', target: 500 },  
    { duration: '1m', target: 1000 },
    { duration: '30s', target: 0 },
  ],
};

const BASE_URL = "http://localhost:8090"; // Tu API Gateway

// 1. EL SETUP: K6 obtiene el token usando el cliente público
export function setup() {
  const keycloakUrl = 'http://localhost:9090/realms/toolrent-realm/protocol/openid-connect/token';
  
  // Usamos el nuevo cliente que creaste (sin secreto)
  const payload = {
    client_id: 'k6-client',  // Asegúrate de que este sea el nombre exacto en Keycloak
    grant_type: 'password',
    username: 'daniel', 
    password: '1234'           
  };

  // Obligamos a enviarlo como formulario
  const params = {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  };

  const res = http.post(keycloakUrl, payload, params);

  if (res.status !== 200) {
    console.error(`❌ Error Keycloak: ${res.status} - ${res.body}`);
    return { token: null };
  }

  const token = res.json('access_token');
  console.log(`✅ ¡Token obtenido con éxito! Arrancando VUs...`);
  return { token: token }; 
}

// 2. LA EJECUCIÓN: Los miles de usuarios virtuales atacando el endpoint
export default function (data) {
  if (!data.token) {
    return; // Si falló el login, no hace nada
  }

  const params = {
    headers: {
      'Authorization': `Bearer ${data.token}`,
      'Content-Type': 'application/json'
    },
  };

  // Petición al endpoint protegido
  const res = http.get(`${BASE_URL}/api/v1/reports/tools/top`, params);

  check(res, {
    "status is 200": (r) => r.status === 200,
  });

  sleep(0.5); 
}