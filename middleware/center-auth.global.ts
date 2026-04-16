import { db } from "~/firebase"
import { ref as dbRef, get } from "firebase/database"

export default defineNuxtRouteMiddleware(async (to) => {

  if (process.server) return

  const centerId = localStorage.getItem("center_id")
  const role = localStorage.getItem("role")

  // 🚫 تسجيل دخول
  if (!centerId) {
    return navigateTo("/login")
  }

  // 🚫 صلاحيات
  if (role !== "center_owner" && role !== "owner") {
    return navigateTo("/login")
  }

  try {
    const snap = await get(dbRef(db, `centers/${centerId}`))
    const center = snap.val()

    if (!center) {
      return navigateTo("/login")
    }

    const status = center.status || "active"
    const expire = center.expire_date
    const plan = center.plan || "monthly"

    // 🚫 موقوف
    if (status === "suspended") {
      return navigateTo("/blocked")
    }

    // ⛔ انتهى الاشتراك
    if (plan !== "lifetime" && expire) {
      const exp = new Date(expire).getTime()

      if (exp < Date.now()) {
        return navigateTo("/blocked")
      }
    }

  } catch (e) {
    return navigateTo("/login")
  }
})