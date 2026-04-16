<script setup>
import { ref } from "vue"
import { useRouter } from "vue-router"

import { db } from "../../../firebase"
import { ref as dbRef, get } from "firebase/database"

const router = useRouter()

const centerName = ref("")
const pinCode = ref("")
const error = ref("")
const loading = ref(false)

const login = async () => {
  error.value = ""
  loading.value = true

  try {
    const snap = await get(dbRef(db, "centers"))
    const centers = snap.val() || {}

    const name = centerName.value.trim().toLowerCase()
    const pin = pinCode.value.trim()

    let foundId = null

    for (const [id, c] of Object.entries(centers)) {
      if (
        (c.name || "").trim().toLowerCase() === name &&
        (c.pin_code || "") === pin
      ) {
        foundId = id
        break
      }
    }

    if (!foundId) {
      error.value = "❌ اسم السنتر أو PIN غير صحيح"
      loading.value = false
      return
    }

    // نفس طريقتك في الصفحة التانية
    localStorage.setItem("center_id", foundId)
    localStorage.setItem("role", "owner")

    router.push("/dashboard")

  } catch (e) {
    console.log(e)
    error.value = "❌ خطأ في الاتصال"
  }

  loading.value = false
}
</script>

<template>
  <div class="box">

    <h2>🔐 تسجيل الدخول</h2>

    <p v-if="error" style="color:red">{{ error }}</p>

    <input v-model="centerName" placeholder="اسم السنتر" />
    <input v-model="pinCode" placeholder="PIN" type="password" />

    <button @click="login" :disabled="loading">
      {{ loading ? "جاري الدخول..." : "دخول" }}
    </button>

  </div>
</template>

<style scoped>
.box {
  width: 320px;
  margin: auto;
  margin-top: 120px;
  padding: 25px;
  border-radius: 10px;
  box-shadow: 0 0 10px #ddd;
  text-align: center;
}

input {
  width: 100%;
  padding: 10px;
  margin-top: 10px;
}

button {
  width: 100%;
  padding: 10px;
  margin-top: 10px;
  background: #007bff;
  color: white;
  border: none;
  cursor: pointer;
}
</style>