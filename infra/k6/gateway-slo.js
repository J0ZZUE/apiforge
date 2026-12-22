import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 20,
  duration: '30s',
  thresholds: {
    http_req_duration: ['p(95)<15'],
    http_req_failed: ['rate<0.01'],
  },
};

const BASE_URL = __ENV.GATEWAY_URL || 'http://localhost:8080';

export default function () {
  const res = http.get(`${BASE_URL}/actuator/health/readiness`);
  check(res, {
    'status is 200': (r) => r.status === 200,
    'has X-Request-Id header': (r) => Boolean(r.headers['X-Request-Id']),
  });
  sleep(0.1);
}
