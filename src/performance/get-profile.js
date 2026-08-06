import http from "k6/http";
import { check } from "k6";

export const options = {
  vus: 100,
  duration: "30s",

  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<500"],
  },
};

const BASE_URL = "http://localhost:3000";

const loginPayload = JSON.stringify({
  email: "aman1234@gmail.com",
  password: "12345678",
});

const jsonHeaders = {
  headers: {
    "Content-Type": "application/json",
  },
};

export default function () {
  // Login
  const login = http.post(
    `${BASE_URL}/api/users/signin`,
    loginPayload,
    jsonHeaders
  );

  check(login, {
    "Login success": (r) => r.status === 200,
  });

  if (login.status !== 200) return;

  const token = login.json("data.token");

  // Get Profile
  const profile = http.get(`${BASE_URL}/api/users/profile`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  check(profile, {
    "Profile 200": (r) => r.status === 200,
    "Profile < 500ms": (r) => r.timings.duration < 500,
  });
}