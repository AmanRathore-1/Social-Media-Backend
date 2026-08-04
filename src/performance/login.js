import http from "k6/http";
import { check } from "k6";

export const options = {
  vus: 20,
  duration: "30s",

  thresholds: {
    http_req_duration: ["p(95)<500"],
    http_req_failed: ["rate<0.01"],
  },
};

export default function () {
  const payload = JSON.stringify({
    email: "aman1234@gmail.com",
    password: "12345678",
  });

  const params = {
    headers: {
      "Content-Type": "application/json",
    },
  };

  const res = http.post(
    "http://localhost:3000/api/users/signin",
    payload,
    params
  );

  check(res, {
    "Status 200": (r) => r.status === 200,
    "Response < 500ms": (r) => r.timings.duration < 500,
  });

  // Print only unexpected responses
  if (res.status !== 200) {
    console.log(`Status: ${res.status}`);
    console.log(res.body);
  }
}