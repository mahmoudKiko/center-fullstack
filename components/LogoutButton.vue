<script setup>
import { useRouter } from "vue-router"

const router = useRouter()

const logout = () => {
  if (!process.client) return

  const role = localStorage.getItem("role") || "center"

  localStorage.removeItem("role")
  localStorage.removeItem("center_id")

  if (role === "employee") {
    router.push("/employee/login")
  } else {
    router.push("/login")
  }
}
</script>

<template>
  <button @click="logout" style="background:red;color:white;padding:8px">
    🚪 Logout
  </button>
</template>