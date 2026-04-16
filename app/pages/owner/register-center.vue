<script setup>
import { ref } from "vue"
import { ref as dbRef, get, push, set } from "firebase/database"
import { db } from "../../../firebase"


const center_name = ref("")
const pin_code = ref("")
const phone = ref("")
const plan = ref("monthly")

const error = ref("")
const success = ref("")
const loading = ref(false)

const router = useRouter()

// 🔒 حماية الصفحة
onMounted(() => {
  const role = localStorage.getItem("role")

  if (role !== "owner") {
    router.push("/owner/login")
  }
})
const submit = async () => {
  error.value = ""
  success.value = ""
  loading.value = true

  try {
    if (!center_name.value || !pin_code.value || !phone.value) {
      error.value = "❌ لازم تكتب كل البيانات"
      return
    }

    if (!/^01[0-9]{9}$/.test(phone.value)) {
      error.value = "❌ رقم التليفون غير صحيح"
      return
    }

    
    // 🔄 check duplicates
    const snap = await get(dbRef(db, "centers"))
    const centers = snap.val() || {}

    for (const id in centers) {
      if (
        (centers[id]?.name || "").toLowerCase() === center_name.value.toLowerCase()
      ) {
        error.value = "❌ اسم السنتر مستخدم بالفعل"
        return
      }
    }

    // 🔢 last number
    const lastSnap = await get(dbRef(db, "last_center_number"))
    const lastNumber = lastSnap.val() || 0
    const newNumber = lastNumber + 1

    await set(dbRef(db, "last_center_number"), newNumber)

    // ⏳ expire date
    let expire_date = ""
    const d = new Date()

    if (plan.value === "monthly") {
      d.setDate(d.getDate() + 30)
      expire_date = d.toISOString().split("T")[0]
    } else if (plan.value === "yearly") {
      d.setDate(d.getDate() + 365)
      expire_date = d.toISOString().split("T")[0]
    } else {
      expire_date = "lifetime"
    }

    // ➕ create center
    const newRef = push(dbRef(db, "centers"))

    await set(newRef, {
      name: center_name.value,
      pin_code: pin_code.value,
      phone: phone.value,
      created_at: new Date().toISOString(),

      center_number: newNumber,
      plan: plan.value,
      status: "active",
      expire_date,

      owner_id: "",
      students: {},
      teachers: {},
      groups: {},
      attendance: {},
      payments: {},
      rooms: {},
      student_groups: {},
      notifications: {},
      exceptions: {},
      temporary_bookings: {},
      last_student_number: 0,
    })

    success.value = "✅ تم إنشاء السنتر بنجاح"

    // reset
    center_name.value = ""
    pin_code.value = ""
    phone.value = ""
    plan.value = "monthly"

  } catch (e) {
    console.log(e)
    error.value = "❌ حصل خطأ"
  }

  loading.value = false
}
</script>
<template>
  <div style="display:flex;justify-content:center;align-items:center;height:100vh;background:#f5f5f5">

    <div style="background:#fff;padding:25px;width:320px;border-radius:10px;box-shadow:0 0 10px #0001">

      <h2>🏫 إنشاء سنتر جديد</h2>

      <p v-if="error" style="color:red">{{ error }}</p>
      <p v-if="success" style="color:green">{{ success }}</p>

      <input v-model="center_name" placeholder="اسم السنتر" />
      <input v-model="pin_code" placeholder="PIN" />
      <input v-model="phone" placeholder="رقم التليفون" />

      <select v-model="plan">
        <option value="monthly">📅 شهري</option>
        <option value="yearly">📆 سنوي</option>
        <option value="lifetime">♾️ مدى الحياة</option>
      </select>

      <button @click="submit" :disabled="loading">
        {{ loading ? "جاري الإنشاء..." : "➕ إنشاء" }}
      </button>

    </div>

  </div>
</template>