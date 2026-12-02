import { orders } from "./data.js"
const ORIGINAL = JSON.stringify(orders)
const checkUntouched = () => console.log("orders untouched:", JSON.stringify(orders) === ORIGINAL, "\n")

// ============ STATION 1 — map, filter, find ============
// 1.1 All order ids
const ids = orders.map(({ id }) => id)
console.log("1.1", ids)

// 1.2 Customer names (duplicates allowed)
const names = orders.map(({ customer: { name } }) => name)
console.log("1.2", names)

// 1.3 All delivered orders
const delivered = orders.filter(({ status }) => status === "delivered")
console.log("1.3", delivered.map(({ id }) => id))

// 1.4 All orders from Gasabo
const gasabo = orders.filter(({ customer: { district } }) => district === "Gasabo")
console.log("1.4", gasabo.map(({ id }) => id))

// 1.5 The order with id 106 (find returns ONE object)
const order106 = orders.find(({ id }) => id === 106)
console.log("1.5", order106)

// 1.6 Any rating of 3 or lower? (null <= 3 is true in JS, so exclude null first)
const anyLowRating = orders.some(({ rating }) => rating !== null && rating <= 3)
console.log("1.6", anyLowRating)

// 1.7 Are all pending orders unrated?
const pendingUnrated = orders
  .filter(({ status }) => status === "pending")
  .every(({ rating }) => rating === null)
console.log("1.7", pendingUnrated)

// 1.8 Unique customer names (Set removes duplicates, spread turns it back into an array)
const uniqueNames = [...new Set(names)]
console.log("1.8", uniqueNames)
checkUntouched()

// ============ STATION 2 — reduce ============
const orderTotal = ({ items }) => items.reduce((sum, { price, qty }) => sum + price * qty, 0)

// 2.1 Add a total to every order (new array of new objects)
const withTotals = orders.map((order) => ({ ...order, total: orderTotal(order) }))
console.log("2.1", withTotals.map(({ id, total }) => ({ id, total })))

// 2.2 Revenue from delivered orders only
const deliveredRevenue = withTotals
  .filter(({ status }) => status === "delivered")
  .reduce((sum, { total }) => sum + total, 0)
console.log("2.2", deliveredRevenue)

// 2.3 Average rating, ignoring null, rounded to 1 decimal
const ratings = orders.map(({ rating }) => rating).filter((r) => r !== null)
const avgRating = Number((ratings.reduce((sum, r) => sum + r, 0) / ratings.length).toFixed(1))
console.log("2.3", avgRating)

// 2.4 Total quantity of Brochettes (flatMap flattens all items into one list)
const brochetteQty = orders
  .flatMap(({ items }) => items)
  .filter(({ name }) => name === "Brochette")
  .reduce((sum, { qty }) => sum + qty, 0)
console.log("2.4", brochetteQty)

// 2.5 Single most expensive order
const mostExpensive = withTotals.reduce((max, o) => (o.total > max.total ? o : max))
console.log("2.5", mostExpensive.id, mostExpensive.total)

// 2.6 Orders per status
const perStatus = orders.reduce((acc, { status }) => ({ ...acc, [status]: (acc[status] ?? 0) + 1 }), {})
console.log("2.6", perStatus)
checkUntouched()

// ============ STATION 3 — grouping & ranking ============
// 3.1 Revenue per district, delivered only
const revenueByDistrict = withTotals
  .filter(({ status }) => status === "delivered")
  .reduce((acc, { customer: { district }, total }) => ({ ...acc, [district]: (acc[district] ?? 0) + total }), {})
console.log("3.1", revenueByDistrict)

// 3.2 Group by date with Object.groupBy, then [{ date, count, revenue }]
const byDate = Object.groupBy(withTotals, ({ date }) => date)
const dailySummary = Object.entries(byDate).map(([date, list]) => ({
  date,
  count: list.length,
  revenue: list.reduce((sum, { total }) => sum + total, 0),
}))
console.log("3.2", dailySummary)

// 3.3 Top 3 best-selling items by quantity
const qtyByItem = orders
  .flatMap(({ items }) => items)
  .reduce((acc, { name, qty }) => ({ ...acc, [name]: (acc[name] ?? 0) + qty }), {})
const top3 = Object.entries(qtyByItem)
  .map(([name, qty]) => ({ name, qty }))
  .toSorted((a, b) => b.qty - a.qty)
  .slice(0, 3)
console.log("3.3", top3)

// 3.4 Each customer's number of orders and total spent, sorted by spent
const customerStats = Object.entries(Object.groupBy(withTotals, ({ customer: { name } }) => name))
  .map(([name, list]) => ({
    name,
    orders: list.length,
    spent: list.reduce((sum, { total }) => sum + total, 0),
  }))
  .toSorted((a, b) => b.spent - a.spent)
console.log("3.4", customerStats)

// 3.5 Menu price list: { Brochette: 2500, ... }
const priceList = Object.fromEntries(
  orders.flatMap(({ items }) => items).map(({ name, price }) => [name, price])
)
console.log("3.5", priceList)
checkUntouched()

// ============ STATION 4 — immutable updates ============
// 4.1 Mark a pending order as delivered
const markDelivered = (list, id) =>
  list.map((o) => (o.id === id && o.status === "pending" ? { ...o, status: "delivered" } : o))

// 4.2 Rate an order, only if it is delivered
const rateOrder = (list, id, rating) =>
  list.map((o) => (o.id === id && o.status === "delivered" ? { ...o, rating } : o))

// 4.3 Change nested customer.district
const changeDistrict = (list, id, district) =>
  list.map((o) => (o.id === id ? { ...o, customer: { ...o.customer, district } } : o))

// 4.4 Add an item to an order
const addItem = (list, id, item) =>
  list.map((o) => (o.id === id ? { ...o, items: [...o.items, item] } : o))

// 4.5 Remove cancelled orders
const removeCancelled = (list) => list.filter(({ status }) => status !== "cancelled")

// 4.6 Reduce every item price by a percent, rounded
const applyDiscount = (list, percent) =>
  list.map((o) => ({
    ...o,
    items: o.items.map((item) => ({ ...item, price: Math.round(item.price * (1 - percent / 100)) })),
  }))

console.log("4.1", markDelivered(orders, 105).find(({ id }) => id === 105).status)
console.log("4.2 (pending, unchanged)", rateOrder(orders, 105, 5).find(({ id }) => id === 105).rating)
console.log("4.2 (delivered)", rateOrder(orders, 102, 5).find(({ id }) => id === 102).rating)
console.log("4.3", changeDistrict(orders, 101, "Kicukiro").find(({ id }) => id === 101).customer)
console.log("4.4", addItem(orders, 102, { name: "Fanta", price: 700, qty: 1 }).find(({ id }) => id === 102).items)
console.log("4.5", removeCancelled(orders).length)
console.log("4.6", applyDiscount(orders, 10)[0].items)

// Prove immutability
console.log("Final check — orders untouched:", JSON.stringify(orders) === ORIGINAL)
