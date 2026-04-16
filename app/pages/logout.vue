<script setup>
import { onMounted } from "vue"
import { useRouter } from "vue-router"

const router = useRouter()

onMounted(() => {
  if (!process.client) return

  // 👇 نحدد النوع قبل المسح
  const role = localStorage.getItem("role") || "center"

  // 🧹 مسح البيانات
  localStorage.removeItem("role")
  localStorage.removeItem("center_id")

  // 🔀 تحويل حسب النوع
  if (role === "employee") {
    router.push("/employee/login")
  } else {
    router.push("/login")
  }
})
</script>

<template>
  <div style="padding:20px">
    جاري تسجيل الخروج...



    sdssd
  </div>
</template>