<script setup>
definePageMeta({
  ssr: false,
})

import { ref, onMounted } from "vue"
import { useRouter } from "vue-router"

import { db } from "../../firebase"
import { ref as dbRef, get, update } from "firebase/database"

const router = useRouter()

const loading = ref(true)
const blocked = ref(false)
const message = ref("")

// ================== CHECK ==================
onMounted(async () => {
  const centerId = localStorage.getItem("center_id")

  // ⛔ 1) Not logged in
  if (!centerId) {
    router.push("/login")
    return
  }

  try {
    // 🔥 get center data
    const snap = await get(dbRef(db, `centers/${centerId}`))
    const center = snap.val()

    if (!center) {
      router.push("/login")
      return
    }

    const status = center.status || "active"
    const expire = center.expire_date || ""
    const plan = center.plan || "monthly"

    // ⛔ 2) suspended
    if (status === "suspended") {
      blocked.value = true
      message.value = "🚫 الحساب متوقف"
      loading.value = false
      return
    }

    // ⛔ 3) expired (not lifetime)
    if (plan !== "lifetime" && expire) {
      const expTime = new Date(expire).getTime()

      if (expTime < Date.now()) {
        await update(dbRef(db, `centers/${centerId}`), {
          status: "suspended",
        })

        blocked.value = true
        message.value = "⛔ انتهى الاشتراك"
        loading.value = false
        return
      }
    }

    // ✅ allowed
    loading.value = false

  } catch (err) {
    console.log(err)
    router.push("/login")
  }
})
</script>

<template>
  <div style="padding:20px">

    <!-- ⏳ Loading -->
    <div v-if="loading">
      ⏳ جاري التحقق من الاشتراك...
    </div>

    <!-- 🚫 Blocked -->
    <div v-else-if="blocked" style="text-align:center;margin-top:100px;">
      <h2 style="color:red">{{ message }}</h2>
      <p>برجاء التواصل مع الإدارة</p>
    </div>

    <!-- ✅ Allowed -->
    <div v-else>
      <h1>📊 Dashboard</h1>

      <p>✅ السنتر شغال طبيعي</p>

      <!-- هنا تحط أي صفحة عايزها -->
    </div>

  </div>
</template>