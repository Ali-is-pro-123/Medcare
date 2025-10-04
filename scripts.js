// Global variables
let medicines = [];
let cart = [];

// Initialize all pages
document.addEventListener('DOMContentLoaded', function() {
    loadMedicinesData();
    initializeNavigation();
    initializeModals();
});

// Load medicines data
async function loadMedicinesData() {
    try {
        const response = await fetch('medicines-data.json');
        const data = await response.json();
        medicines = data.medicines;
    } catch (error) {
        console.error('Error loading medicine data:', error);
    }
}

// Navigation functions
function initializeNavigation() {
    // Add smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Modal functions
function initializeModals() {
    // Close modals when clicking outside
    document.querySelectorAll('.modal-overlay').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeModal(this.id);
            }
        });
    });
}

// Search functions
function openSearch() {
    document.getElementById('search-modal').style.display = 'flex';
    document.getElementById('modal-search').focus();
}

function closeSearch() {
    document.getElementById('search-modal').style.display = 'none';
}

function searchMedicines() {
    const query = document.getElementById('modal-search').value.toLowerCase();
    const resultsContainer = document.getElementById('search-results');

    if (query.length < 2) {
        resultsContainer.innerHTML = '';
        return;
    }

    const filteredMedicines = medicines.filter(medicine =>
        medicine.name.toLowerCase().includes(query) ||
        medicine.genericName.toLowerCase().includes(query)
    );

    resultsContainer.innerHTML = filteredMedicines.map(medicine => `
        <div class="p-4 border-b border-gray-200 hover:bg-gray-50 cursor-pointer" onclick="showMedicineDetail(${medicine.id})">
            <h4 class="font-bold text-gray-900">${medicine.name}</h4>
            <p class="text-gray-600 text-sm">${medicine.genericName}</p>
            <p class="text-green-600 font-medium">Rs. ${medicine.price}</p>
        </div>
    `).join('');
}

// Cart functions
function openCart() {
    document.getElementById('cart-modal').style.display = 'flex';
    displayCartItems();
}

function closeCart() {
    document.getElementById('cart-modal').style.display = 'none';
}

function addToCartWithSafety(medicineId) {
    const medicine = medicines.find(m => m.id === medicineId);
    if (!medicine) return;

    // Check for prescription requirement first
    if (medicine.prescription) {
        showPrescriptionWarning(medicine);
        return;
    }


    const existingMedicine = cart.find(item => item.category === medicine.category);
    if (existingMedicine && existingMedicine.id !== medicineId) {
        showCategoryConflictWarning(medicine, existingMedicine);
        return;
    }

    addToCart(medicine);
}
function addToCart(medicine) {
    cart.push(medicine);
    updateCartCount();
    showSuccessModal();
}

function forceAddToCart() {
    if (window.pendingMedicine) {
        addToCart(window.pendingMedicine);
        window.pendingMedicine = null;
    }
    document.getElementById('safety-modal').style.display = 'none';
}

function cancelAddToCart() {
    window.pendingMedicine = null;
    document.getElementById('safety-modal').style.display = 'none';
}

// New safety warning functions
function showPrescriptionWarning(medicine) {
    const modal = document.getElementById('safety-modal');
    const modalContent = modal.querySelector('.modal-content');

    modalContent.innerHTML = `
        <div class="text-center">
            <div class="text-4xl mb-4">📋</div>
            <h3 class="text-xl font-bold text-gray-900 mb-4">Prescription Required</h3>
            <div class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <p class="text-red-800 mb-3"><strong>${medicine.name}</strong> requires a valid prescription.</p>
                <p class="text-red-700 text-sm">
                    ⚠️ <strong>Important:</strong> This medicine should only be used under medical supervision.
                    Self-medication can be harmful to your health.
                </p>
            </div>
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <p class="text-blue-800 text-sm">
                    <strong>Next Steps:</strong><br>
                    • Consult your doctor for proper diagnosis<br>
                    • Get a valid prescription<br>
                    • Upload prescription during checkout
                </p>
            </div>
            <div class="flex space-x-4 justify-center">
                <button onclick="cancelAddToCart()" class="btn-secondary">
                    Cancel
                </button>
                <button onclick="proceedWithPrescription(${medicine.id})" class="btn-primary">
                    I Have Prescription
                </button>
            </div>
        </div>
    `;

    modal.style.display = 'flex';
    window.pendingMedicine = medicine;
}

function showCategoryConflictWarning(medicine, existingMedicine) {
    const modal = document.getElementById('safety-modal');
    const modalContent = modal.querySelector('.modal-content');

    modalContent.innerHTML = `
        <div class="text-center">
            <div class="text-4xl mb-4">⚠️</div>
            <h3 class="text-xl font-bold text-gray-900 mb-4">Medicine Category Conflict</h3>
            <p class="text-gray-600 mb-4">
                You are adding <strong>${medicine.name}</strong> which belongs to the same category as <strong>${existingMedicine.name}</strong> already in your cart.
            </p>
            <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <p class="text-yellow-800 text-sm">
                    <strong>⚠️ Safety Warning:</strong> Taking multiple medicines from the same category without medical advice can cause:
                </p>
                <ul class="text-yellow-700 text-sm mt-2 text-left">
                    <li>• Drug interactions</li>
                    <li>• Overdose risks</li>
                    <li>• Unpredictable side effects</li>
                    <li>• Reduced effectiveness</li>
                </ul>
            </div>
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <p class="text-blue-800 text-sm">
                    <strong>Recommendation:</strong> Consult your doctor before combining medicines from the same category.
                </p>
            </div>
            <div class="flex space-x-4 justify-center">
                <button onclick="cancelAddToCart()" class="btn-secondary">
                    Cancel
                </button>
                <button onclick="forceAddToCart()" class="btn-primary">
                    Add Anyway
                </button>
            </div>
        </div>
    `;

    modal.style.display = 'flex';
    window.pendingMedicine = medicine;
}

function proceedWithPrescription(medicineId) {
    const medicine = medicines.find(m => m.id === medicineId);
    if (medicine) {
        // Mark that user has acknowledged prescription requirement
        medicine.prescriptionAcknowledged = true;
        addToCart(medicine);
    }
    document.getElementById('safety-modal').style.display = 'none';
    window.pendingMedicine = null;
}

function displayCartItems() {
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    const totalAmount = document.getElementById('total-amount');

    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="text-gray-500 text-center py-8">Your cart is empty</p>';
        cartTotal.style.display = 'none';
        return;
    }

    cartItems.innerHTML = cart.map((item, index) => `
        <div class="flex justify-between items-center py-4 border-b border-gray-200">
            <div>
                <h4 class="font-bold text-gray-900">${item.name}</h4>
                <p class="text-gray-600 text-sm">Rs. ${item.price}</p>
            </div>
            <button onclick="removeFromCart(${index})" class="text-red-600 hover:text-red-800">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + item.price, 0);
    totalAmount.textContent = `Rs. ${total}`;
    cartTotal.style.display = 'block';
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartCount();
    displayCartItems();
}

function updateCartCount() {
    const cartCount = document.getElementById('cart-count');
    if (cart.length > 0) {
        cartCount.textContent = cart.length;
        cartCount.classList.remove('hidden');
    } else {
        cartCount.classList.add('hidden');
    }
}

// Success modal functions
function showSuccessModal() {
    document.getElementById('success-modal').style.display = 'flex';
}

function closeSuccessModal() {
    document.getElementById('success-modal').style.display = 'none';
}

// Utility functions
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function showMedicineDetail(medicineId) {
    const medicine = medicines.find(m => m.id === medicineId);
    if (medicine) {
        // Navigate to medicine detail page
        window.location.href = `medicine-detail.html?id=${medicineId}`;
    }
}

// Category display functions
function displayCategories(containerId, categories) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = categories.map(category => `
        <div class="category-card card-hover">
            <div class="text-4xl mb-3">${category.icon}</div>
            <h3 class="text-lg font-bold text-gray-900 mb-2">${category.name}</h3>
            <p class="text-gray-600 text-sm mb-3">${category.count} medicines</p>
            <p class="text-gray-500 text-xs mb-4">${category.description}</p>
            <a href="category.html?id=${category.id}" class="btn-primary text-sm">
                View All →
            </a>
        </div>
    `).join('');
}

// Medicine display functions
function displayMedicines(containerId, medicinesList) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = medicinesList.map(medicine => `
        <div class="medicine-card card-hover">
            <div class="h-48 bg-gray-200 flex items-center justify-center">
                <div class="text-6xl">💊</div>
            </div>
            <div class="p-6">
                <h3 class="text-lg font-bold text-gray-900 mb-2">${medicine.name}</h3>
                <p class="text-gray-600 text-sm mb-3">${medicine.genericName}</p>
                <div class="flex justify-between items-center mb-4">
                    <span class="text-2xl font-bold text-green-600">Rs. ${medicine.price}</span>
                    ${medicine.prescription ? '<span class="bg-red-100 text-red-800 text-xs px-2 py-1 rounded">Prescription</span>' : ''}
                </div>
                <button onclick="addToCartWithSafety(${medicine.id})" class="w-full btn-primary">
                    Add to Cart
                </button>
                <div class="mt-2 text-xs text-gray-500 text-center">
                    <i class="fas fa-exclamation-triangle text-yellow-500 mr-1"></i>
                    Use only as prescribed by a doctor
                </div>
            </div>
        </div>
    `).join('');
}

// Health tips display function
function displayHealthTips(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const healthTips = [
        {
            title: "Proper Medicine Storage",
            icon: "🏠",
            content: "Store medicines in a cool, dry place away from direct sunlight and out of reach of children.",
            category: "Storage"
        },
        {
            title: "Read Labels Carefully",
            icon: "📋",
            content: "Always read the medicine label and follow dosage instructions exactly as prescribed.",
            category: "Usage"
        },
        {
            title: "Check Expiry Dates",
            icon: "⏰",
            content: "Never use medicines past their expiry date. Expired medicines can be ineffective or harmful.",
            category: "Safety"
        },
        {
            title: "Consult Your Doctor",
            icon: "👨‍⚕️",
            content: "Always consult healthcare professionals before starting or stopping any medication.",
            category: "Medical"
        }
    ];

    container.innerHTML = healthTips.map(tip => `
        <div class="health-tip-card">
            <div class="flex items-center mb-3">
                <div class="text-3xl mr-3">${tip.icon}</div>
                <div>
                    <h3 class="text-lg font-bold text-gray-900">${tip.title}</h3>
                    <span class="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">${tip.category}</span>
                </div>
            </div>
            <p class="text-gray-600">${tip.content}</p>
        </div>
    `).join('');
}
