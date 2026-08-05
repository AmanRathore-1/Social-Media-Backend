import http from "k6/http";
import { sleep, check } from "k6";

const BASE_URL = "http://localhost:3000";

export const options = {
  vus: 200,
  duration: "1m",

  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<1000"],
  },
};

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
  const loginRes = http.post(
    `${BASE_URL}/api/users/signin`,
    loginPayload,
    jsonHeaders
  );

  check(loginRes, {
    "login success": (r) => r.status === 200,
  });

  if (loginRes.status !== 200) return;

  const token = loginRes.json("data.token");

  const authHeaders = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  // Random user behavior
  const action = Math.random();

  if (action < 0.35) {
    // Browse Feed
    http.get(`${BASE_URL}/api/posts`, authHeaders);

  } else if (action < 0.50) {
    // View Profile
    http.get(`${BASE_URL}/api/users/profile`, authHeaders);

  } else if (action < 0.65) {
    // My Posts
    http.get(`${BASE_URL}/api/posts/me`, authHeaders);

  } else if (action < 0.75) {
    // Notifications
    http.get(`${BASE_URL}/api/notifications`, authHeaders);

  } else if (action < 0.85) {
    // Suggested Users
    http.get(`${BASE_URL}/api/follow/suggestions`, authHeaders);

  } else {
    // Update Profile
    http.put(
      `${BASE_URL}/api/users/profile`,
      JSON.stringify({
        bio: "Performance Test",
      }),
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );
  }

  sleep(Math.random() * 3);
}