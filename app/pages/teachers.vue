<script setup>
definePageMeta({
  ssr: false})


import { ref, onMounted } from "vue"
import { useRouter } from "vue-router"
import { db } from "../../firebase"

import {
  ref as dbRef,
  get,
  push,
  set,
  remove,
} from "firebase/database"

const router = useRouter()

// ================== STATE ==================
const teachers = ref({})
const subjects = ref({})
//const centerId = ref(null)

// form
const form = ref({
  name: "",
  phone: "",
  subject_id: "",
})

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

  loadData()
})

// ================== LOAD DATA ==================
const loadData = async () => {
  if (!centerId.value) return

  const [tSnap, sSnap] = await Promise.all([
    get(dbRef(db, `centers/${centerId.value}/teachers`)),
    get(dbRef(db, `centers/${centerId.value}/subjects`)),
  ])

  teachers.value = tSnap.val() || {}
  subjects.value = sSnap.val() || {}
}

// ================== ADD ==================
const addTeacher = async () => {
  if (!centerId.value) return

  if (!form.value.name || !form.value.phone || !form.value.subject_id) return

  const newRef = push(
    dbRef(db, `centers/${centerId.value}/teachers`)
  )

  await set(newRef, {
    name: form.value.name,
    phone: form.value.phone,
    subject_id: form.value.subject_id,
  })

  form.value = { name: "", phone: "", subject_id: "" }

  await loadData()
}

// ================== DELETE ==================
const deleteTeacher = async (id) => {
  if (!centerId.value) return

  await remove(
    dbRef(db, `centers/${centerId.value}/teachers/${id}`)
  )

  await loadData()
}
</script>

<template>
  <div style="padding:20px">

    <h2>👨‍🏫 المدرسين</h2>

    <!-- FORM -->
    <form @submit.prevent="addTeacher">
      <input v-model="form.name" placeholder="الاسم" />
      <input v-model="form.phone" placeholder="الموبايل" />

      <select v-model="form.subject_id">
        <option value="">اختر المادة</option>

        <option
          v-for="(s, id) in subjects"
          :key="id"
          :value="id"
        >
          {{ s.name }}
        </option>
      </select>

      <button>إضافة</button>
    </form>

    <hr />

    <!-- LIST -->
    <div
      v-for="(t, id) in teachers"
      :key="id"
      style="margin-bottom:10px;"
    >
      <span>
        {{ t.name }} - {{ t.phone }}
      </span>

      <button @click="deleteTeacher(id)">
        🗑️ حذف
      </button>
    </div>

  </div>
</template>