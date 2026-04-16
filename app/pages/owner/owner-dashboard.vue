<script setup>
import { ref, onMounted } from "vue"
import { useRouter } from "vue-router"

import { db } from "../../../firebase"
import {
  ref as dbRef,
  get,
  update,
  remove
} from "firebase/database"



const router = useRouter()

// 🔒 حماية الصفحة
onMounted(() => {
  const role = localStorage.getItem("role")

  if (role !== "owner") {
    router.push("/owner/login")
  }
})

const centers = ref({})

// 📦 تحميل السناتر
const loadCenters = async () => {
  const snap = await get(dbRef(db, "centers"))
  centers.value = snap.val() || {}
}

// 🚀 دخول سنتر
const enterCenter = (id, center) => {
  localStorage.setItem("center_id", id)
  router.push("/dashboard")
}

// 🔄 تجديد 30 يوم
const renew = async (id, center) => {
  const current = center.expire_date || new Date().toISOString().split("T")[0]

  const date = new Date(current)
  date.setDate(date.getDate() + 30)

  await update(dbRef(db, `centers/${id}`), {
    status: "active",
    expire_date: date.toISOString().split("T")[0],
  })

  loadCenters()
}

// ⛔ إيقاف
const suspend = async (id) => {
  await update(dbRef(db, `centers/${id}`), {
    status: "suspended"
  })

  loadCenters()
}

// ✅ تشغيل
const activate = async (id) => {
  await update(dbRef(db, `centers/${id}`), {
    status: "active"
  })

  loadCenters()
}

// 🗑️ حذف
const deleteCenter = async (id) => {
  if (!confirm("⚠️ هل أنت متأكد من الحذف؟")) return

  await remove(dbRef(db, `centers/${id}`))
  loadCenters()
}

// 📥 أول تحميل
onMounted(loadCenters)
</script>

<template>
  <div style="padding:20px">

    <h2>👑 كل السناتر</h2>

    <NuxtLink to="/owner/register-center">
      <button>➕ إنشاء سنتر جديد</button>
    </NuxtLink>

    <hr />

    <div v-if="Object.keys(centers).length === 0">
      ⚠️ مفيش سناتر لسه
    </div>

    <div
      v-for="(c, id) in centers"
      :key="id"
      style="border:2px solid green; padding:15px; margin:10px; border-radius:10px;"
    >

      <h3>🏫 {{ c.name }}</h3>

      <p>🔑 PIN: {{ c.pin_code }}</p>
      <p>📞 {{ c.phone }}</p>
      <p>🆔 رقم السنتر: {{ c.center_number }}</p>

      <p>
        📦 الباقة:
        <span v-if="c.plan === 'monthly'">📅 شهري</span>
        <span v-else-if="c.plan === 'yearly'">📆 سنوي</span>
        <span v-else>♾️ مدى الحياة</span>
      </p>

      <p>
        📊 الحالة:
        <span v-if="c.status === 'active'" style="color:green">✅ نشط</span>
        <span v-else style="color:red">⛔ غير نشط</span>
      </p>

      <p>
        ⏰ ينتهي في:
        <span v-if="c.plan === 'lifetime'">♾️ مدى الحياة</span>
        <span v-else>{{ c.expire_date || '-' }}</span>
      </p>

      <!-- 🚀 دخول -->
      <button
        :disabled="c.status !== 'active'"
        @click="enterCenter(id, c)"
      >
        🚀 دخول السنتر
      </button>

      <!-- 🔄 تجديد -->
      <button
        v-if="c.plan !== 'lifetime'"
        @click="renew(id, c)"
      >
        🔄 تجديد شهر
      </button>

      <!-- ⛔ / ✅ -->
      <button
        v-if="c.status === 'active'"
        style="background:red;color:#fff"
        @click="suspend(id)"
      >
        ⛔ إيقاف
      </button>

      <button
        v-else
        style="background:green;color:#fff"
        @click="activate(id)"
      >
        ✅ تشغيل
      </button>

      <!-- 🗑️ حذف -->
      <button
        style="background:black;color:#fff"
        @click="deleteCenter(id)"
      >
        🗑️ حذف
      </button>

    </div>

  </div>
</template>