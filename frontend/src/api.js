import axios from "axios";

// 👇 ADD HERE (TOP of file)
console.log("API FILE LOADED");

const API = axios.create({
  baseURL: "http://todo-alb-769100160.ap-south-1.elb.amazonaws.com",
});

// 🔥 THIS IS CRITICAL
API.interceptors.request.use(
  (req) => {
    const token = localStorage.getItem("token");

    console.log("TOKEN SENT:", token); // 👈 debug

    if (token) {
      req.headers["Authorization"] = `Bearer ${token}`;
    }

    return req;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default API;