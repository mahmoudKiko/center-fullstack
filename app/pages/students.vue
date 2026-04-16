<script setup>
definePageMeta({
  ssr: false,})



import { ref, computed, onMounted } from "vue"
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

const filteredStudents = computed(() => {
  if (!search.value) return students.value

  const result = {}

  for (const id in students.value) {
    const s = students.value[id]

    if ((s?.name + s?.phone).includes(search.value)) {
      result[id] = s
    }
  }

  return result
})

// 🔒 حماية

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

})






// ================== STATE ==================
const search = ref("")

const students = ref({})
const teachers = ref({})
const groups = ref({})
const payments = ref({})
const attendance = ref({})
const studentGroups = ref({})
const exceptions = ref({})

// form student
const form = ref({
  name: "",
  phone: "",
  parent_phone: "",
})

const formGroups = ref([])
const paymentType = ref({})

// ================== LOAD DATA ==================
const loadData = async () => {
  const centerId = localStorage.getItem("center_id")

  const paths = [
    ["students", students],
    ["teachers", teachers],
    ["groups", groups],
    ["payments", payments],
    ["attendance", attendance],
    ["student_groups", studentGroups],
    ["exceptions", exceptions],
  ]

  await Promise.all(
    paths.map(async ([path, state]) => {
      const snap = await get(
        dbRef(db, `centers/${centerId}/${path}`)
      )
      state.value = snap.val() || {}
    })
  )
}

onMounted(loadData)

// ================== STATS ==================
const totalStudents = computed(() => Object.keys(students.value || {}).length)
const totalTeachers = computed(() => Object.keys(teachers.value || {}).length)
const totalGroups = computed(() => Object.keys(groups.value || {}).length)

const totalMoney = computed(() => {
  let sum = 0
  Object.values(payments.value || {}).forEach((p) => {
    sum += Number(p.amount || 0)
  })
  return sum
})

// ================== ATTENDANCE ==================
const attStats = (studentId) => {
  let present = 0
  let absent = 0

  Object.values(attendance.value || {}).forEach((att) => {
    if (att.student_id === studentId) {
      att.status === "present" ? present++ : absent++
    }
  })

  return { present, absent }
}

// ================== ADD STUDENT ==================
const addStudent = async () => {
  const centerId = localStorage.getItem("center_id")

  // last number
  const lastSnap = await get(
    dbRef(db, `centers/${centerId}/last_student_number`)
  )

  const last = lastSnap.val() || 0
  const newNumber = last + 1

  await set(
    dbRef(db, `centers/${centerId}/last_student_number`),
    newNumber
  )

  // create student
  const newRef = push(
    dbRef(db, `centers/${centerId}/students`)
  )

  await set(newRef, {
    student_number: newNumber,
    name: form.value.name,
    phone: form.value.phone,
    parent_phone: form.value.parent_phone,
  })

  const studentId = newRef.key

  // assign groups
  for (const gid of formGroups.value || []) {
    const type = paymentType.value?.[gid] || "monthly"

    const data = {
      payment_type: type,
      paid: 0,
    }

    if (type === "per_session") {
      data.sessions_balance = 0
    } else {
      data.subscription_end = ""
    }

    await set(
      dbRef(db, `centers/${centerId}/student_groups/${studentId}/${gid}`),
      data
    )
  }

  form.value = { name: "", phone: "", parent_phone: "" }
  formGroups.value = []

  await loadData()
}

// ================== DELETE STUDENT ==================
const deleteStudent = async (id) => {
  const centerId = localStorage.getItem("center_id")

  await remove(dbRef(db, `centers/${centerId}/students/${id}`))
  await remove(dbRef(db, `centers/${centerId}/student_groups/${id}`))

  await loadData()
}

// ================== PAY ==================
const pay = async (student_id, group_id, amount) => {
  const centerId = localStorage.getItem("center_id")

  const sgSnap = await get(
    dbRef(db, `centers/${centerId}/student_groups/${student_id}/${group_id}`)
  )

  const groupSnap = await get(
    dbRef(db, `centers/${centerId}/groups/${group_id}`)
  )

  const sg = sgSnap.val()
  const group = groupSnap.val()

  if (!sg) return

  const type = sg.payment_type

  // 🟡 per session
  if (type === "per_session") {
    const price = group.session_price || 0
    if (amount % price !== 0) return alert("مضاعفات فقط")

    const sessions = amount / price
    const current = sg.sessions_balance || 0

    await update(
      dbRef(db, `centers/${centerId}/student_groups/${student_id}/${group_id}`),
      {
        sessions_balance: current + sessions,
      }
    )
  }

  // 🟢 monthly
  else if (type === "monthly") {
    const price = group.monthly_price || 0
    const paid = sg.paid || 0

    if (amount > price - paid) return alert("أكبر من المتبقي")

    const newPaid = paid + amount

    const updateData = { paid: newPaid }

    if (newPaid === price) {
      const start =
        sg.subscription_end &&
        new Date(sg.subscription_end) > new Date()
          ? sg.subscription_end
          : new Date().toISOString()

      const d = new Date(start)
      d.setDate(d.getDate() + 30)

      updateData.subscription_end = d.toISOString().split("T")[0]
    }

    await update(
      dbRef(db, `centers/${centerId}/student_groups/${student_id}/${group_id}`),
      updateData
    )
  }

  // 🔵 yearly
  else if (type === "one_time") {
    const price = group.year_price || 0
    const paid = sg.paid || 0

    if (amount > price - paid) return alert("أكبر من المتبقي")

    const newPaid = paid + amount

    const updateData = { paid: newPaid }

    if (newPaid === price) {
      const start =
        sg.subscription_end &&
        new Date(sg.subscription_end) > new Date()
          ? sg.subscription_end
          : new Date().toISOString()

      const d = new Date(start)
      d.setFullYear(d.getFullYear() + 1)

      updateData.subscription_end = d.toISOString().split("T")[0]
    }

    await update(
      dbRef(db, `centers/${centerId}/student_groups/${student_id}/${group_id}`),
      updateData
    )
  }

  // 💾 log payment
  const payRef = push(
    dbRef(db, `centers/${centerId}/payments`)
  )

  await set(payRef, {
    student_id,
    group_id,
    amount,
    paid_at: new Date().toISOString(),
  })

  await loadData()
}
</script>

<template>
  <div style="padding:20px;">

    <h1>📊 Dashboard</h1>

    <!-- STATS -->
    <div style="display:flex; gap:10px;">
      <div>👨‍🎓 {{ totalStudents }}</div>
      <div>👨‍🏫 {{ totalTeachers }}</div>
      <div>📚 {{ totalGroups }}</div>
      <div>💰 {{ totalMoney }}</div>
    </div>

    <hr />

    <!-- ADD STUDENT -->
    <h3>➕ إضافة طالب</h3>

    <form @submit.prevent="addStudent">
      <input v-model="form.name" placeholder="الاسم" />
      <input v-model="form.phone" placeholder="الموبايل" />
      <input v-model="form.parent_phone" placeholder="ولي الأمر" />

      <button>إضافة</button>
    </form>

    <hr />

    <!-- SEARCH -->
    <input v-model="search" placeholder="بحث..." />

    <hr />

    <!-- STUDENTS -->
   <table border="1" width="100%">
  <thead>
    <tr>
      <th>الاسم</th>
      <th>موبايل</th>
      <th>الحضور</th>
      <th>تحكم</th>
    </tr>
  </thead>

  <tbody>
    <tr v-for="(s, id) in filteredStudents" :key="id">
      <td>{{ s?.name }}</td>
      <td>{{ s?.phone }}</td>
      <td>
        ✔ {{ attStats(id).present }}
        ✖ {{ attStats(id).absent }}
      </td>
      <td>
        <button @click="deleteStudent(id)">🗑️</button>
      </td>
    </tr>
  </tbody>
</table>

  </div>
</template>