<script setup>
definePageMeta({
  ssr: false,
})

import { ref, onMounted } from "vue"
import { useRouter } from "vue-router"

import { db } from "../../firebase"
import {
  ref as dbRef,
  get,
  push,
  set,
  update,
  remove,
} from "firebase/database"

const router = useRouter()

const centerId = ref("")
const role = ref("")

const rooms = ref({})

const form = ref({
  name: "",
  capacity: "",
  price: "",
})

const editForm = ref({
  id: "",
  name: "",
  capacity: "",
  price: "",
})

// ================== 🔐 حماية ==================



onMounted(async () => {
  role.value = localStorage.getItem("role")
  centerId.value = localStorage.getItem("center_id")

  if (!centerId.value) {
    router.push("/login")
    return
  }

  if (role.value !== "center_owner" && role.value !== "owner") {
    router.push("/login")
    return
  }

  await loadRooms()
})

// ================== load ==================
const loadRooms = async () => {
  const snap = await get(
    dbRef(db, `centers/${centerId.value}/rooms`)
  )

  rooms.value = snap.val() || {}
}

// ================== add ==================
const addRoom = async () => {
  if (!form.value.name) return

  const newRef = push(
    dbRef(db, `centers/${centerId.value}/rooms`)
  )

  await set(newRef, {
    name: form.value.name,
    capacity: form.value.capacity,
    price: Number(form.value.price || 0),
  })

  form.value = { name: "", capacity: "", price: "" }

  await loadRooms()
}

// ================== update ==================
const updateRoom = async () => {
  if (!editForm.value.id) return

  await update(
    dbRef(db, `centers/${centerId.value}/rooms/${editForm.value.id}`),
    {
      name: editForm.value.name,
      capacity: editForm.value.capacity,
      price: Number(editForm.value.price || 0),
    }
  )

  editForm.value = { id: "", name: "", capacity: "", price: "" }

  await loadRooms()
}

// ================== delete ==================
const deleteRoom = async (id) => {
  await remove(
    dbRef(db, `centers/${centerId.value}/rooms/${id}`)
  )

  await loadRooms()
}

// ================== edit fill ==================
const startEdit = (id, r) => {
  editForm.value = {
    id,
    name: r.name,
    capacity: r.capacity,
    price: r.price,
  }
}
</script>

<template>
  <div style="padding:20px">

    <h2>🏫 إدارة القاعات</h2>

    <NuxtLink to="/dashboard">🏠 رجوع</NuxtLink>

    <hr />

    <!-- ➕ إضافة -->
    <h3>➕ إضافة قاعة</h3>

    <form @submit.prevent="addRoom">
      <input v-model="form.name" placeholder="اسم القاعة" />
      <input v-model="form.capacity" placeholder="السعة" />
      <input v-model="form.price" placeholder="السعر" />

      <button>إضافة</button>
    </form>

    <hr />

    <!-- ✏️ تعديل -->
    <div v-if="editForm.id">
      <h3>✏️ تعديل القاعة</h3>

      <input v-model="editForm.name" />
      <input v-model="editForm.capacity" />
      <input v-model="editForm.price" />

      <button @click="updateRoom">حفظ</button>
    </div>

    <hr />

    <!-- 📋 عرض -->
    <table border="1" width="100%">
      <thead>
        <tr>
          <th>الاسم</th>
          <th>السعة</th>
          <th>السعر</th>
          <th>تعديل</th>
          <th>حذف</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="(r, id) in rooms" :key="id">
          <td>{{ r.name }}</td>
          <td>{{ r.capacity || "-" }}</td>
          <td>{{ r.price || 0 }}</td>

          <td>
            <button @click="startEdit(id, r)">✏️</button>
          </td>

          <td>
            <button @click="deleteRoom(id)">🗑️</button>
          </td>
        </tr>
      </tbody>
    </table>

  </div>
</template>