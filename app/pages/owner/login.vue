<script setup>
import { ref, onMounted } from "vue"

const user = ref("")
const pass = ref("")
const error = ref("")
const loggedIn = ref(false)

// =====================
// 🔐 LOGIN
// =====================
const login = () => {
  if (user.value === "admin" && pass.value === "12345") {
    localStorage.setItem("role", "owner")
    loggedIn.value = true
  } else {
    error.value = "❌ بيانات غلط"
  }
}

// =====================
// 🚪 LOGOUT
// =====================
const logout = () => {
  localStorage.removeItem("role")
  loggedIn.value = false
}

// =====================
// 🔒 CHECK AUTH ON LOAD
// =====================
onMounted(() => {
  const role = localStorage.getItem("role")
  if (role === "owner") {
    loggedIn.value = true
  }
})

// =====================
// 🚫 BLOCK ACCESS
// =====================
const goTo = (page) => {
  const role = localStorage.getItem("role")

  if (role !== "owner") {
    error.value = "❌ لازم تسجل دخول الأول"
    return
  }

  navigateTo(page)
}
</script>

<template>
  <div style="padding:20px">

    <!-- ================= LOGIN ================= -->
    <div v-if="!loggedIn" style="max-width:300px;margin:auto">

      <h2>🔐 تسجيل دخول Admin</h2>

      <p v-if="error" style="color:red">{{ error }}</p>

      <input v-model="user" placeholder="User" />
      <input v-model="pass" type="password" placeholder="Password" />

      <button @click="login">دخول</button>

    </div>

    <!-- ================= DASHBOARD ================= -->
    <div v-else>

      <h2>👑 Owner Panel</h2>

      <button @click="logout" style="background:red;color:#fff">
        خروج
      </button>

      <hr />

      <!-- 🚀 protected links -->
      <button @click="goTo('/owner/owner-dashboard')">
        👑 Dashboard
      </button>

      <button @click="goTo('/owner/register-center')">
        ➕ Register Center
      </button>

      <p v-if="error" style="color:red">{{ error }}</p>

    </div>

  </div>
</template>