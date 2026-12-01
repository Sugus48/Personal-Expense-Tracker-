// ชื่อหมวดหมู่สำหรับแปลงรหัสเป็นภาษาไทย
const categoryNames = {
  food: "อาหารและเครื่องดื่ม",
  transport: "การเดินทาง",
  shopping: "ช้อปปิ้ง",
  bills: "บิลและของใช้",
};

// ข้อมูลเริ่มต้น (Array ของ Object)
let transactions = [
  { id: 1, title: "เงินเดือน", amount: 25000, type: "income", category: "bills" },
  { id: 2, title: "ข้าวกะเพราไข่ดาว", amount: 65, type: "expense", category: "food" },
  { id: 3, title: "ค่ารถไฟฟ้า BTS", amount: 44, type: "expense", category: "transport" },
  { id: 4, title: "กาแฟเย็น", amount: 55, type: "expense", category: "food" },
];


const form = document.getElementById("transaction-form");
const titleInput = document.getElementById("title-input");
const amountInput = document.getElementById("amount-input");
const typeInput = document.getElementById("type-input");
const categoryInput = document.getElementById("category-input");
const categoryFilter = document.getElementById("category-filter");

const totalExpenseEl = document.getElementById("total-expense");
const totalIncomeEl = document.getElementById("total-income");
const categorySummaryEl = document.getElementById("category-summary");
const transactionListEl = document.getElementById("transaction-list");

// ฟังก์ชันจัดรูปแบบตัวเลขเป็นเงินบาท
function formatMoney(num) {
  return "฿" + Number(num).toLocaleString("th-TH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// 1. คำนวณยอดรายรับและรายจ่ายรวม
function renderSummary() {
  let totalExpense = 0;
  let totalIncome = 0;

  transactions.forEach(function (item) {
    if (item.type === "expense") {
      totalExpense += item.amount;
    } else {
      totalIncome += item.amount;
    }
  });

  totalExpenseEl.textContent = formatMoney(totalExpense);
  totalIncomeEl.textContent = "+" + formatMoney(totalIncome);
}

// 2. แสดงรายจ่ายแยกตามหมวดหมู่
function renderCategories() {
  const totals = {
    food: 0,
    transport: 0,
    shopping: 0,
    bills: 0,
  };

  let allExpense = 0;

  transactions.forEach(function (item) {
    if (item.type === "expense") {
      totals[item.category] += item.amount;
      allExpense += item.amount;
    }
  });

  let html = "";

  Object.keys(categoryNames).forEach(function (key) {
    const amount = totals[key];
    const percent = allExpense > 0 ? Math.round((amount / allExpense) * 100) : 0;

    html += `
      <div>
        <div class="category-row">
          <span>${categoryNames[key]}</span>
          <span>${formatMoney(amount)} (${percent}%)</span>
        </div>
        <div class="bar-bg">
          <div class="bar-fill" style="width: ${percent}%;"></div>
        </div>
      </div>
    `;
  });

  categorySummaryEl.innerHTML = html;
}

// 3. แสดงรายการธุรกรรมตามตัวกรองหมวดหมู่
function renderTransactions() {
  const selectedCategory = categoryFilter.value;

  const filtered = transactions.filter(function (item) {
    if (selectedCategory === "all") return true;
    return item.category === selectedCategory;
  });

  if (filtered.length === 0) {
    transactionListEl.innerHTML = '<p class="empty-text">ยังไม่มีรายการในหมวดหมู่นี้</p>';
    return;
  }

  let html = "";

  filtered.forEach(function (item) {
    const isExpense = item.type === "expense";
    const sign = isExpense ? "-" : "+";
    const colorClass = isExpense ? "expense-text" : "income-text";

    html += `
      <div class="tx-item">
        <div>
          <div class="tx-title">${item.title}</div>
          <div class="tx-meta">หมวดหมู่: ${categoryNames[item.category]}</div>
        </div>
        <div class="tx-amount ${colorClass}">${sign}${formatMoney(item.amount)}</div>
      </div>
    `;
  });

  transactionListEl.innerHTML = html;
}

// รวมเรียกทุกฟังก์ชันเพื่ออัปเดตหน้าเว็บ
function renderAll() {
  renderSummary();
  renderCategories();
  renderTransactions();
}

// เมื่อกดปุ่ม "บันทึกรายการ"
form.addEventListener("submit", function (event) {
  event.preventDefault(); // กันไม่ให้หน้าเว็บรีเฟรชเอง

  const newItem = {
    id: Date.now(),
    title: titleInput.value.trim(),
    amount: Number(amountInput.value),
    type: typeInput.value,
    category: categoryInput.value,
  };

  if (!newItem.title || newItem.amount <= 0) return;

  // เพิ่มรายการใหม่ไว้ด้านบนสุด
  transactions.unshift(newItem);

  // ล้างค่าในช่องกรอก
  titleInput.value = "";
  amountInput.value = "";

  renderAll();
});

// เมื่อเปลี่ยนตัวกรองหมวดหมู่ด้านบน
categoryFilter.addEventListener("change", function () {
  renderTransactions();
});

// แสดงผลครั้งแรกตอนเปิดหน้าเว็บ
renderAll();