import "./style.css"
import { orders } from "./data.js"
import {
  withTotals, deliveredOnly, totalRevenue, averageRating, bestSellingItem, revenueByDistrict,
} from "./helpers.js"

// State -> render (same pattern as Week 4)
const state = { filter: "all" }
const FILTERS = ["all", "delivered", "pending", "cancelled"]

// Lookup object with FULL Tailwind class names (so Tailwind can detect them)
const badgeClasses = {
  delivered: "bg-green-100 text-green-800",
  pending: "bg-yellow-100 text-yellow-800",
  cancelled: "bg-red-100 text-red-800",
}

const getVisibleOrders = ({ filter }) =>
  withTotals(orders).filter(({ status }) => filter === "all" || status === filter)

// NOTE: the data is our own (not from a user or an API), so innerHTML is acceptable here.
function renderStats() {
  const best = bestSellingItem(orders)
  const cards = [
    ["Total revenue", `${totalRevenue(orders).toLocaleString()} RWF`],
    ["Delivered orders", deliveredOnly(orders).length],
    ["Average rating", `${averageRating(orders)} / 5`],
    ["Best-selling item", best ? `${best.name} (${best.qty})` : "—"],
  ]
  document.querySelector("#stats").innerHTML = cards
    .map(([label, value]) => `
      <div class="rounded-xl bg-white p-5 shadow">
        <p class="text-sm text-slate-500">${label}</p>
        <p class="mt-1 text-2xl font-bold">${value}</p>
      </div>`)
    .join("")
}

function renderChart() {
  const data = revenueByDistrict(orders)
  const max = Math.max(...Object.values(data))
  document.querySelector("#chart").innerHTML = Object.entries(data)
    .map(([district, value]) => `
      <div>
        <div class="mb-1 flex justify-between text-sm"><span>${district}</span><span>${value.toLocaleString()} RWF</span></div>
        <div class="h-4 rounded bg-slate-200">
          <div class="h-4 rounded bg-indigo-600" style="width: ${(value / max) * 100}%"></div>
        </div>
      </div>`)
    .join("")
}

function renderFilters() {
  document.querySelector("#filters").innerHTML = FILTERS
    .map((f) => `
      <button data-filter="${f}" aria-pressed="${state.filter === f}"
        class="rounded-full px-4 py-1 text-sm capitalize ${state.filter === f ? "bg-indigo-600 text-white" : "bg-slate-200 hover:bg-slate-300"}">
        ${f}
      </button>`)
    .join("")
}

function renderTable() {
  document.querySelector("#rows").innerHTML = getVisibleOrders(state)
    .map(({ id, customer: { name, district }, total, status }) => `
      <tr class="border-b last:border-0">
        <td class="py-2">${id}</td>
        <td>${name}</td>
        <td>${district}</td>
        <td>${total.toLocaleString()}</td>
        <td><span class="rounded-full px-3 py-1 text-xs font-medium ${badgeClasses[status]}">${status}</span></td>
      </tr>`)
    .join("")
}

function render() {
  renderFilters()
  renderTable()
}

document.querySelector("#filters").addEventListener("click", ({ target }) => {
  const button = target.closest("button[data-filter]")
  if (!button) return
  state.filter = button.dataset.filter // event updates state, then render
  render()
})

renderStats()
renderChart()
render()
