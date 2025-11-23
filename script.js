// Transaction categories
const categories = {
    income: ['Salary', 'Freelance', 'Investment', 'Gift', 'Other'],
    expense: ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Health', 'Education', 'Other']
};

// Initialize the application
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let currentFilter = 'all';

// DOM Elements
const transactionForm = document.getElementById('transactionForm');
const descriptionInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const typeSelect = document.getElementById('type');
const categorySelect = document.getElementById('category');
const transactionsList = document.getElementById('transactionsList');
const balanceElement = document.getElementById('balance');
const totalIncomeElement = document.getElementById('totalIncome');
const totalExpenseElement = document.getElementById('totalExpense');
const filterButtons = document.querySelectorAll('.filter-btn');

// Initialize categories
function initializeCategories() {
    categorySelect.innerHTML = '<option value="">Select category</option>';
    const selectedType = typeSelect.value;
    categories[selectedType].forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        categorySelect.appendChild(option);
    });
}

// Update categories when type changes
typeSelect.addEventListener('change', initializeCategories);

// Initialize categories on page load
initializeCategories();

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Calculate totals
function calculateTotals() {
    const income = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    
    const expense = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    
    const balance = income - expense;
    
    balanceElement.textContent = formatCurrency(balance);
    totalIncomeElement.textContent = formatCurrency(income);
    totalExpenseElement.textContent = formatCurrency(expense);
    
    // Update balance color based on positive/negative
    if (balance >= 0) {
        balanceElement.style.color = '#10b981';
    } else {
        balanceElement.style.color = '#ef4444';
    }
}

// Add transaction
function addTransaction(description, amount, type, category) {
    const transaction = {
        id: Date.now(),
        description,
        amount: parseFloat(amount),
        type,
        category,
        date: new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        })
    };
    
    transactions.unshift(transaction);
    saveTransactions();
    displayTransactions();
    calculateTotals();
}

// Delete transaction
function deleteTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    saveTransactions();
    displayTransactions();
    calculateTotals();
}

// Save transactions to localStorage
function saveTransactions() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Display transactions
function displayTransactions() {
    let filteredTransactions = transactions;
    
    if (currentFilter !== 'all') {
        filteredTransactions = transactions.filter(t => t.type === currentFilter);
    }
    
    if (filteredTransactions.length === 0) {
        transactionsList.innerHTML = '<p class="empty-message">No transactions found. Add one to get started!</p>';
        return;
    }
    
    transactionsList.innerHTML = filteredTransactions.map(transaction => `
        <div class="transaction-item">
            <div class="transaction-info">
                <div class="transaction-description">${transaction.description}</div>
                <div class="transaction-meta">${transaction.category} • ${transaction.date}</div>
            </div>
            <div class="transaction-amount ${transaction.type}">
                ${transaction.type === 'income' ? '+' : '-'}${formatCurrency(transaction.amount)}
            </div>
            <button class="delete-btn" onclick="deleteTransaction(${transaction.id})">Delete</button>
        </div>
    `).join('');
}

// Handle form submission
transactionForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const description = descriptionInput.value.trim();
    const amount = amountInput.value;
    const type = typeSelect.value;
    const category = categorySelect.value;
    
    if (!description || !amount || !category) {
        alert('Please fill in all fields');
        return;
    }
    
    addTransaction(description, amount, type, category);
    
    // Reset form
    transactionForm.reset();
    initializeCategories();
});

// Filter buttons
filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        displayTransactions();
    });
});

// Initialize the app
calculateTotals();
displayTransactions();

