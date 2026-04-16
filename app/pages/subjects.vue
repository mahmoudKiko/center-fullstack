<script setup>
definePageMeta({
  ssr: false,
})

import { ref, onMounted } from "vue"
import { useRouter } from "vue-router"
import { db } from "../../firebase"
import { ref as dbRef, get, push, set, remove } from "firebase/database"
import LogoutButton from "../components/LogoutButton.vue"

const router = useRouter()

const subjects = ref({})
const name = ref("")
const centerId = ref("")

// ================== حماية ==================
onMounted(() => {
  const role = localStorage.getItem("role")
  centerId.value = localStorage.getItem("center_id")

  if (!centerId.value) {
    router.push("/login")
    return
  }

  if (role !== "center_owner" && role !== "owner") {
    router.push("/login")
    return
  }

  loadSubjects()
})

// ================== تحميل البيانات ==================
const loadSubjects = async () => {
  const snap = await get(
    dbRef(db, `centers/${centerId.value}/subjects`)
  )

  subjects.value = snap.val() || {}
}

// ================== إضافة مادة ==================
const addSubject = async () => {
  if (!name.value || !centerId.value) return

  const newRef = push(
    dbRef(db, `centers/${centerId.value}/subjects`)
  )

  await set(newRef, {
    name: name.value,
  })

  name.value = ""
  await loadSubjects()
}

// ================== حذف مادة ==================
const deleteSubject = async (id) => {
  await remove(
    dbRef(db, `centers/${centerId.value}/subjects/${id}`)
  )

  await loadSubjects()
}
</script>

<template>
  <div style="padding:20px">

    <h2>📖 إدارة المواد</h2>
<LogoutButton />
    <NuxtLink to="/dashboard">🏠 رجوع</NuxtLink>

    <hr />

    <!-- ➕ إضافة -->
    <form @submit.prevent="addSubject">
      <input v-model="name" placeholder="اسم المادة" />
      <button>إضافة</button>
    </form>

    <hr />

    <!-- 📋 عرض -->
    <div v-if="Object.keys(subjects).length">
      <div
        v-for="(s, id) in subjects"
        :key="id"
        style="border:1px solid #ccc; padding:10px; margin:10px;"
      >
        <strong>📖 {{ s.name }}</strong>

        <button @click="deleteSubject(id)">🗑️ حذف</button>
      </div>
    </div>

    <p v-else>❌ لا توجد مواد</p>

  </div>
</template>