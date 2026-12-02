// Pure helper functions used by the dashboard (same ideas as drills.js)
export const orderTotal = ({ items }) => items.reduce((sum, { price, qty }) => sum + price * qty, 0)

export const withTotals = (orders) => orders.map((o) => ({ ...o, total: orderTotal(o) }))

export const deliveredOnly = (orders) => orders.filter(({ status }) => status === "delivered")

export const totalRevenue = (orders) =>
  deliveredOnly(withTotals(orders)).reduce((sum, { total }) => sum + total, 0)

export const averageRating = (orders) => {
  const ratings = orders.map(({ rating }) => rating).filter((r) => r !== null)
  return ratings.length ? Number((ratings.reduce((s, r) => s + r, 0) / ratings.length).toFixed(1)) : 0
}

export const bestSellingItem = (orders) => {
  const qtyByItem = orders
    .flatMap(({ items }) => items)
    .reduce((acc, { name, qty }) => ({ ...acc, [name]: (acc[name] ?? 0) + qty }), {})
  const [top] = Object.entries(qtyByItem).toSorted((a, b) => b[1] - a[1])
  return top ? { name: top[0], qty: top[1] } : null
}

export const revenueByDistrict = (orders) =>
  deliveredOnly(withTotals(orders)).reduce(
    (acc, { customer: { district }, total }) => ({ ...acc, [district]: (acc[district] ?? 0) + total }),
    {}
  )
