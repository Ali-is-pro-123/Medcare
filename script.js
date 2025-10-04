// Medicine data
let medicines = [];
let cart = [];
let filteredMedicines = [];

// Load medicine data
async function loadMedicineData() {
    try {
        const response = await fetch('medicines-data.json');
        const data = await response.json();
        medicines = data.medicines;
        filteredMedicines = [...medicines];
        displayFeaturedMedicines();
        displayCategories();
        displayHealthTips();
    } catch (error) {
        console.error('Error loading medicine data:', error);
    }
}

let currentPage = 1;
const itemsPerPage = 20; // 4 columns x 13 rows = 52 items / 4 pages

// Display featured medicines on home page with pagination
function displayFeaturedMedicines() {
    const container = document.getElementById('featured-medicines');
    if (!container) return;

    // Sort medicines by popularity descending to show featured ones first
    const sortedMedicines = [...medicines].sort((a, b) => b.popularity - a.popularity);

    const totalPages = Math.ceil(sortedMedicines.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageMedicines = sortedMedicines.slice(startIndex, endIndex);

    container.innerHTML = pageMedicines.map(medicine => `
        <div class="bg-white rounded-lg shadow-lg overflow-hidden card-hover">
            <div class="h-48 bg-gray-200 flex items-center justify-center">
                <div class="text-6xl">
                 <img class="img-fluid" src="${medicine.image}" alt="${medicine.image}"> 
                </div>
            </div>
            <div class="p-6">
                <h3 class="text-lg font-bold text-gray-900 mb-2">${medicine.name}</h3>
                <p class="text-gray-600 text-sm mb-3">${medicine.genericName}</p>
                <div class="flex justify-between items-center mb-4">
                    <span class="text-2xl font-bold text-green-600">Rs. ${medicine.price}</span>
                    ${medicine.prescription ? '<span class="bg-red-100 text-red-800 text-xs px-2 py-1 rounded">Prescription Required</span>' : ''}
                </div>
                <button onclick="addToCartWithSafety(${medicine.id})" class="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-medium">
                    Add to Cart
                </button>
            </div>
        </div>
    `).join('');

    // Add pagination controls
    const paginationContainer = document.getElementById('pagination-controls') || createPaginationContainer();
    updatePagination(paginationContainer, totalPages);
}

function createPaginationContainer() {
    const paginationDiv = document.createElement('div');
    paginationDiv.id = 'pagination-controls';
    paginationDiv.className = 'flex justify-center items-center space-x-2 mt-8';
    const featuredSection = document.getElementById('medicines');
    if (featuredSection) {
        featuredSection.appendChild(paginationDiv);
    }
    return paginationDiv;
}

function updatePagination(container, totalPages) {
    container.innerHTML = '';

    // Previous button
    const prevBtn = document.createElement('button');
    prevBtn.innerHTML = '&laquo; Previous';
    prevBtn.className = `px-4 py-2 rounded ${currentPage === 1 ? 'bg-gray-300 cursor-not-allowed' : 'bg-green-600 text-white hover:bg-green-700'}`;
    prevBtn.disabled = currentPage === 1;
    prevBtn.onclick = () => {
        if (currentPage > 1) {
            currentPage--;
            displayFeaturedMedicines();
        }
    };
    container.appendChild(prevBtn);

    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.innerHTML = i;
        pageBtn.className = `px-3 py-2 rounded ${i === currentPage ? 'bg-green-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'}`;
        pageBtn.onclick = () => {
            currentPage = i;
            displayFeaturedMedicines();
        };
        container.appendChild(pageBtn);
    }

    // Next button
    const nextBtn = document.createElement('button');
    nextBtn.innerHTML = 'Next &raquo;';
    nextBtn.className = `px-4 py-2 rounded ${currentPage === totalPages ? 'bg-gray-300 cursor-not-allowed' : 'bg-green-600 text-white hover:bg-green-700'}`;
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.onclick = () => {
        if (currentPage < totalPages) {
            currentPage++;
            displayFeaturedMedicines();
        }
    };
    container.appendChild(nextBtn);
}

// Display categories
function displayCategories() {
    const container = document.getElementById('categories-grid');
    if (!container) return;

    const categories = [
        { id: 'pain-fever', name: 'Pain & Fever', icon: '💊', count: 3 },
        { id: 'antibiotics', name: 'Antibiotics', icon: '🦠', count: 3 },
        { id: 'allergy', name: 'Allergy Medicines', icon: '🌸', count: 3 },
        { id: 'gastric', name: 'Gastric/Acidity', icon: '⚕️', count: 1 },
        { id: 'cold-flu', name: 'Cold & Flu', icon: '🤧', count: 1 },
        { id: 'vitamins', name: 'Vitamins', icon: '💚', count: 1 },
        { id: 'creams', name: 'Creams/Ointments', icon: '🧴', count: 0 }
    ];

    container.innerHTML = categories.map(category => `
        <div class="bg-white rounded-lg shadow-lg p-6 text-center card-hover">
            <div class="text-4xl mb-3">${category.icon}</div>
            <h3 class="text-lg font-bold text-gray-900 mb-2">${category.name}</h3>
            <p class="text-gray-600 text-sm">${category.count} medicines</p>
            <a href="category.html?id=${category.id}" class="text-green-600 hover:text-green-700 font-medium mt-3 inline-block">
                View All →
            </a>
        </div>
    `).join('');
}

// Display health tips
function displayHealthTips() {
    const container = document.getElementById('health-tips-container');
    if (!container) return;

    const healthTips = [
        {
            title: "Safe Antibiotic Use",
            content: "Antibiotics should only be used when prescribed by a doctor. Complete the full course even if you feel better.",
            icon: "⚠️"
        },
        {
            title: "When to See a Doctor",
            content: "Consult a healthcare professional if symptoms persist for more than 3 days or worsen suddenly.",
            icon: "👨‍⚕️"
        },
        {
            title: "Medicine Storage",
            content: "Store medicines in a cool, dry place away from direct sunlight and out of reach of children.",
            icon: "💊"
        }
    ];

    container.innerHTML = healthTips.map(tip => `
        <div class="bg-white rounded-lg shadow-lg p-6">
            <div class="text-3xl mb-4">${tip.icon}</div>
            <h3 class="text-lg font-bold text-gray-900 mb-3">${tip.title}</h3>
            <p class="text-gray-600">${tip.content}</p>
        </div>
    `).join('');
}

// Search functionality
function searchMedicines() {
    const searchTerm = document.getElementById('main-search')?.value.toLowerCase() ||
                      document.getElementById('modal-search')?.value.toLowerCase() || '';

    if (!searchTerm) {
        filteredMedicines = [...medicines];
        displaySearchResults([]);
        return;
    }

    filteredMedicines = medicines.filter(medicine =>
        medicine.name.toLowerCase().includes(searchTerm) ||
        medicine.genericName.toLowerCase().includes(searchTerm) ||
        medicine.category.toLowerCase().includes(searchTerm)
    );

    displaySearchResults(filteredMedicines.slice(0, 10));
}

function displaySearchResults(results) {
    const searchResults = document.getElementById('search-results');
    if (!searchResults) return;

    if (results.length === 0) {
        searchResults.innerHTML = '<p class="text-gray-500 text-center py-4">No medicines found</p>';
        return;
    }

    searchResults.innerHTML = results.map(medicine => `
        <div class="flex items-center justify-between p-4 border-b border-gray-200 hover:bg-gray-50">
            <div class="flex items-center">
                <div class="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center mr-4 mb-4">
                   <img style="height:50px;width:100px" class="img-fluid" src="${medicine.image}" alt="${medicine.image}">
                </div>
                <div>
                    <h4 class="font-medium text-gray-900">${medicine.name}</h4>
                    <p class="text-sm text-gray-600">${medicine.genericName} - ${medicine.category}</p>
                </div>
            </div>
            <div class="text-right">
                <div class="font-bold text-gray-900">Rs. ${medicine.price}</div>
                <button onclick="addToCartWithSafety(${medicine.id})" class="text-gray-900 hover:text-green-700 text-sm font-medium">
                    Add to Cart
                </button>
            </div>
        </div>
    `).join('');
}

// Cart functionality
function addToCart(medicineId) {
    const medicine = medicines.find(m => m.id === medicineId);
    if (!medicine) return;

    const existingItem = cart.find(item => item.id === medicineId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...medicine,
            quantity: 1
        });
    }

    updateCartDisplay();
    showSuccessModal();
}

// Safety-enhanced cart function that checks for prescription and category conflicts
function addToCartWithSafety(medicineId) {
    const medicine = medicines.find(m => m.id === medicineId);
    if (!medicine) return;

    // Check for prescription requirement first
    if (medicine.prescription) {
        showPrescriptionWarning(medicine);
        return;
    }

    // Check for category conflicts
    const existingMedicine = cart.find(item => item.category === medicine.category);
    if (existingMedicine && existingMedicine.id !== medicineId) {
        showCategoryConflictWarning(medicine, existingMedicine);
        return;
    }

    addToCart(medicineId);
}

function updateCartDisplay() {
    const cartItems = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const cartTotal = document.getElementById('cart-total');
    const totalAmount = document.getElementById('total-amount');

    // Update cart count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCount) {
        cartCount.textContent = totalItems;
        cartCount.classList.toggle('hidden', totalItems === 0);
    }

    // Update cart items display
    if (cartItems) {
        if (cart.length === 0) {
            cartItems.innerHTML = '<p class="text-gray-500 text-center py-8">Your cart is empty</p>';
            cartTotal.classList.add('hidden');
        } else {
            cartItems.innerHTML = cart.map(item => `
                <div class="flex items-center justify-between p-4 border-b border-gray-200">
                    <div class="flex items-center">
                        <div class="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center mr-4">
                            <span class="text-xl">💊</span>
                        </div>
                        <div>
                            <h4 class="font-medium text-gray-900">${item.name}</h4>
                            <p class="text-sm text-gray-600">Rs. ${item.price} each</p>
                        </div>
                    </div>
                    <div class="flex items-center">
                        <button onclick="updateQuantity(${item.id}, ${item.quantity - 1})" class="text-gray-500 hover:text-gray-700 px-2">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="mx-3 font-medium">${item.quantity}</span>
                        <button onclick="updateQuantity(${item.id}, ${item.quantity + 1})" class="text-gray-500 hover:text-gray-700 px-2">
                            <i class="fas fa-plus"></i>
                        </button>
                        <button onclick="removeFromCart(${item.id})" class="text-red-500 hover:text-red-700 ml-4">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `).join('');

            // Update total
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            if (totalAmount) {
                totalAmount.textContent = `Rs. ${total}`;
            }
            cartTotal.classList.remove('hidden');
        }
    }
}

function updateQuantity(medicineId, newQuantity) {
    if (newQuantity <= 0) {
        removeFromCart(medicineId);
        return;
    }

    const item = cart.find(item => item.id === medicineId);
    if (item) {
        item.quantity = newQuantity;
        updateCartDisplay();
    }
}

function removeFromCart(medicineId) {
    cart = cart.filter(item => item.id !== medicineId);
    updateCartDisplay();
}

// Modal functions
function openSearch() {
    document.getElementById('search-modal').classList.remove('hidden');
    document.getElementById('modal-search').focus();
}

function closeSearch() {
    document.getElementById('search-modal').classList.add('hidden');
    document.getElementById('modal-search').value = '';
    displaySearchResults([]);
}

function openCart() {
    updateCartDisplay();
    document.getElementById('cart-modal').classList.remove('hidden');
}

function closeCart() {
    document.getElementById('cart-modal').classList.add('hidden');
}

function showSuccessModal() {
    document.getElementById('success-modal').classList.remove('hidden');
}

function closeSuccessModal() {
    document.getElementById('success-modal').classList.add('hidden');
}

// Safety warning functions
function showPrescriptionWarning(medicine) {
    const modal = document.getElementById('safety-modal');
    if (!modal) return;

    const modalContent = modal.querySelector('.modal-content');
    if (!modalContent) return;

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
    if (!modal) return;

    const modalContent = modal.querySelector('.modal-content');
    if (!modalContent) return;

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
                <button onclick="cancelAddToCart()" class="btn-secondary" style="color:black">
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
        addToCart(medicineId);
    }
    document.getElementById('safety-modal').style.display = 'none';
    window.pendingMedicine = null;
}

function forceAddToCart() {
    if (window.pendingMedicine) {
        addToCart(window.pendingMedicine.id);
        window.pendingMedicine = null;
    }
    document.getElementById('safety-modal').style.display = 'none';
}

function cancelAddToCart() {
    window.pendingMedicine = null;
    document.getElementById('safety-modal').style.display = 'none';
}


function proceedToCheckout(){
    showOrderSuccessModal();
}

function showOrderSuccessModal() {
    const modal = document.getElementById('order-success-modal');
    if (!modal) return;
    modal.classList.remove('hidden');
}

function closeOrderSuccessModal() {
    const modal = document.getElementById('order-success-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    location.assign('index.html');
}

function showContactSuccessModal() {
    const modal = document.getElementById('contact-success-modal');
    if (!modal) return;
    modal.classList.remove('hidden');
}

function closeContactSuccessModal() {
    const modal = document.getElementById('contact-success-modal');
    if (!modal) return;
    modal.classList.add('hidden');
}

// Contact form handling
document.getElementById('contact-form')?.addEventListener('submit', function(e) {
    e.preventDefault();
    showContactSuccessModal();
    this.reset();
});

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadMedicineData();
});

// Close modals when clicking outside
window.addEventListener('click', function(event) {
    const searchModal = document.getElementById('search-modal');
    const cartModal = document.getElementById('cart-modal');
    const successModal = document.getElementById('success-modal');
    const safetyModal = document.getElementById('safety-modal');
    const orderSuccessModal = document.getElementById('order-success-modal');
    const contactSuccessModal = document.getElementById('contact-success-modal');

    if (event.target === searchModal) {
        closeSearch();
    }
    if (event.target === cartModal) {
        closeCart();
    }
    if (event.target === successModal) {
        closeSuccessModal();
    }
    if (event.target === safetyModal) {
        cancelAddToCart();
    }
    if (event.target === orderSuccessModal) {
        closeOrderSuccessModal();
    }
    if (event.target === contactSuccessModal) {
        closeContactSuccessModal();
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeSearch();
        closeCart();
        closeSuccessModal();
        cancelAddToCart();
        closeOrderSuccessModal();
        closeContactSuccessModal();
    }
    if (event.ctrlKey && event.key === 'k') {
        event.preventDefault();
        openSearch();
    }
});

// Bingo Game Functionality
document.addEventListener('DOMContentLoaded', function() {
    initializeBingoGame();
});

function initializeBingoGame() {
    const bingoCells = document.querySelectorAll('.bingo-cell');
    const shuffleBtn = document.getElementById('shuffle-btn');

    if (bingoCells.length === 0) return;

    // Add click event to each bingo cell
    bingoCells.forEach(cell => {
        cell.addEventListener('click', function() {
            this.classList.toggle('selected');
        });
    });

    // Add shuffle functionality
    if (shuffleBtn) {
        shuffleBtn.addEventListener('click', shuffleBingoMedicines);
    }
}

function shuffleBingoMedicines() {
    const bingoGrid = document.querySelector('.bingo-grid');
    if (!bingoGrid) return;

    const cells = Array.from(bingoGrid.children);
    const medicines = [
        'Panadol', 'Brufen', 'Disprin', 'Calpol', 'Advil', 'Tylenol', 'Nurofen', 'Feverall',
        'Amoxicillin', 'Azithromycin', 'Ciprofloxacin', 'Doxycycline', 'Cephalexin', 'Metronidazole', 'Clindamycin', 'Erythromycin'
    ];

    // Shuffle the medicines array
    for (let i = medicines.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [medicines[i], medicines[j]] = [medicines[j], medicines[i]];
    }

    // Update the cells with shuffled medicines
    cells.forEach((cell, index) => {
        cell.textContent = medicines[index];
        cell.setAttribute('data-item', medicines[index]);
        cell.classList.remove('selected'); // Reset selection
    });
}

// Carousel Functionality
let currentSlide = 0;
let autoRotateInterval;
const slideInterval = 3000; // 3 seconds
let isPaused = false;

document.addEventListener('DOMContentLoaded', function() {
    initializeCarousel();
});

function initializeCarousel() {
    const carousel = document.getElementById('carousel');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const pauseBtn = document.getElementById('pause-btn');
    const dotsContainer = document.getElementById('carousel-dots');

    if (!carousel || !prevBtn || !nextBtn || !pauseBtn || !dotsContainer) return;

    const slides = carousel.children;
    const totalSlides = slides.length;

    // Create dots
    for (let i = 0; i < totalSlides; i++) {
        const dot = document.createElement('div');
        dot.className = `w-3 h-3 rounded-full cursor-pointer transition-all duration-300 ${i === 0 ? 'bg-white' : 'bg-white/50'}`;
        dot.addEventListener('click', () => goToSlide(i));
        dotsContainer.appendChild(dot);
    }

    // Event listeners
    prevBtn.addEventListener('click', prevSlide);
    nextBtn.addEventListener('click', nextSlide);
    pauseBtn.addEventListener('click', togglePause);

    // Pause on hover
    carousel.parentElement.addEventListener('mouseenter', () => {
        if (!isPaused) {
            clearInterval(autoRotateInterval);
        }
    });
    carousel.parentElement.addEventListener('mouseleave', () => {
        if (!isPaused) {
            startAutoRotate();
        }
    });

    // Touch/swipe support
    let startX = 0;
    let endX = 0;

    carousel.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
    });

    carousel.addEventListener('touchend', (e) => {
        endX = e.changedTouches[0].clientX;
        handleSwipe();
    });

    function handleSwipe() {
        const diffX = startX - endX;
        if (Math.abs(diffX) > 50) { // Minimum swipe distance
            if (diffX > 0) {
                nextSlide();
            } else {
                prevSlide();
            }
        }
    }

    // Start auto rotation
    startAutoRotate();
    showSlide(0);
}

function showSlide(index) {
    const carousel = document.getElementById('carousel');
    const dots = document.querySelectorAll('#carousel-dots > div');
    const slides = carousel.children;
    const totalSlides = slides.length;

    currentSlide = index;
    if (currentSlide >= totalSlides) currentSlide = 0;
    if (currentSlide < 0) currentSlide = totalSlides - 1;

    // Update transform
    carousel.style.transform = `translateX(-${currentSlide * 100}%)`;

    // Update dots
    dots.forEach((dot, i) => {
        dot.className = `w-3 h-3 rounded-full cursor-pointer transition-all duration-300 ${i === currentSlide ? 'bg-white' : 'bg-white/50'}`;
    });

    // Update active class on slides
    Array.from(slides).forEach((slide, i) => {
        slide.classList.toggle('active', i === currentSlide);
    });
}

function nextSlide() {
    showSlide(currentSlide + 1);
}

function prevSlide() {
    showSlide(currentSlide - 1);
}

function goToSlide(index) {
    showSlide(index);
}

function startAutoRotate() {
    autoRotateInterval = setInterval(nextSlide, slideInterval);
}

function stopAutoRotate() {
    clearInterval(autoRotateInterval);
}

function togglePause() {
    const pauseBtn = document.getElementById('pause-btn');
    const icon = pauseBtn.querySelector('i');

    isPaused = !isPaused;

    if (isPaused) {
        stopAutoRotate();
        icon.className = 'fas fa-play text-lg';
    } else {
        startAutoRotate();
        icon.className = 'fas fa-pause text-lg';
    }
}
