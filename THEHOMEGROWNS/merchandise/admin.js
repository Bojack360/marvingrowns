//declaration sang containers like , orders, products. Basta "let" 
// mga pre meaning yana ma change overtime ang value sa sulod sang [] except lang kung null
let currentOrderId = null;
let orders = [];
let products = [];

//muni ang method nga mag call ka sang tanan nga functions
document.addEventListener('DOMContentLoaded', () => {
    loadOrders();
    loadProducts();
    renderOrdersTable();
    updateStats();
    renderProductsGrid();
    setupFilters();
});

//muni naman ya ang ma receive sang orders halin sa merchandise catalog
//through localStorage.getItem = meaning yani ya kung ano lang ang data nga ara sa device nga naga run ang code
//in short functions ni sa para mag kwa orders from the users
function loadOrders() {
    const storedOrders = localStorage.getItem('homegrowns_orders');
    orders = storedOrders ? JSON.parse(storedOrders) : [];
}

//ang ari na function ga save order sang users gina convert nya into string and gina salpak sa UI
//then gina make sure niya nga if ma reload ang page indi madula ang data nga na generate na
function saveOrders() {
    localStorage.setItem('homegrowns_orders', JSON.stringify(orders));
    updateStats();
    renderOrdersTable();
}

//gina check yani kung may unod ang saved products kag same sa load orders gina pangita yani ang data sa local storage man
//meaning kung may unod ang saved products i load niya pagwa sa page, else ma default lang ang naka display nga texts
function loadProducts() {
    const storedProducts = localStorage.getItem('homegrowns_products');
    if (storedProducts) {
        products = JSON.parse(storedProducts);
    } else {
        products = [
            { name: 'Mandog Shirt', price: 1000, img: 'assets/chupiloniga.png', sizes: ['S', 'M', 'L', 'XL', '2XL'], desc: 'Mandog Shirt!' },
            { name: 'Mandag Shirt', price: 900, img: 'assets/shrek.jpg', sizes: ['S', 'M', 'L', 'XL'], desc: 'Mandag Shirt!' },
            { name: 'Popoy Shirt', price: 899, img: 'assets/kian.jpg', sizes: ['S', 'M', 'L', 'XL'], desc: 'Popoy Shirt!' },
            { name: 'Homegrowns T-shirt', price: 700, img: 'assets/donkey.png', sizes: ['S', 'M', 'L', 'XL', '2XL'], desc: 'Mandog Shirt!' },
            { name: 'Migo Nico Shirt', price: 800, img: 'assets/chupiloniga.png', sizes: ['S', 'M', 'L', 'XL'], desc: 'Migo Shirt!' },
            { name: 'Chupilading', price: 1024, img: 'assets/shrek.jpg', sizes: ['S', 'M', 'L', 'XL'], desc: 'Chupildo Shirt!' },
            { name: 'Kianegi', price: 1500, img: 'assets/kian.jpg', sizes: ['S', 'M', 'L', 'XL', '2XL'], desc: 'Kianegi Shirt!' },
            { name: 'Marvino Gurobino', price: 250, img: 'assets/donkey.png', sizes: ['One Size'], desc: 'MARVIN!!!' }
        ];
        saveProducts();
    }
}

//gina convert yani liwat balik sa text ang unod nga data sang homegrowns_products hence "stringify" nga word
function saveProducts() {
    localStorage.setItem('homegrowns_products', JSON.stringify(products));
    renderProductsGrid();
}

//ari naman ya ang counter sa mga approved, pending, declined nga mga order
function updateStats() {
    const counts = { Approved: 0, Pending: 0, Declined: 0 };
    
    orders.forEach(order => {
        if (counts[order.status] !== undefined) {
            counts[order.status]++;
        }
    });

    document.getElementById('pending-count').textContent = counts.Pending;
    document.getElementById('approved-count').textContent = counts.Approved;
    document.getElementById('declined-count').textContent = counts.Declined;
    document.getElementById('total-count').textContent = orders.length;
}

//ang ari nga function naman ya ang ga display pakadto sa admin page sang pending nga mga orders
//since sa umpisa wala pa order kundi ma display danay nga No orders found
//naka .innerHtml ni sya kay ma appear lang ang mga text kung mayara na order
function renderOrdersTable(filteredOrders = null) {
    const tableBody = document.getElementById('orders-table-body');
    const dataToRender = filteredOrders || orders;
    
    tableBody.innerHTML = '';

    if (dataToRender.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="9" style="text-align: center; padding: 2rem; color: #999;">
                    No orders found. Orders will appear here when customers place them on the merchandise page.
                </td>
            </tr>
        `;
        return;
    }

    dataToRender.forEach((order, index) => {
        const row = document.createElement('tr');
        
        const itemsSummary = order.items.map(item => 
            `${item.name} (${item.size}) × ${item.qty}`
        ).join(', ');

        row.innerHTML = `
            <td><strong>${order.id}</strong></td>
            <td>${order.dateSubmitted}</td>
            <td>${order.email || 'N/A'}</td>
            <td>${itemsSummary}</td>
            <td>${order.items.map(i => i.size).join(', ')}</td>
            <td>${order.items.reduce((sum, i) => sum + i.qty, 0)}</td>
            <td><strong>₱${order.total}</strong></td>
            <td><span class="status-badge ${order.status.toLowerCase()}">${order.status}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn-view" onclick="viewOrder(${index})">View</button>
                    ${order.status === 'Pending' ? `
                        <button class="btn-approve-action" onclick="quickApprove(${index})" title="Approve">✓</button>
                        <button class="btn-decline-action" onclick="quickDecline(${index})" title="Decline">✗</button>
                    ` : ''}
                    <button class="btn-delete" onclick="deleteOrder(${index})" title="Delete">
                        <svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

//muni nga function ang sa product catalog sa dalom sang approving,removing of orders.
//kumbaga kung may gina add or remove nga product sa merchandise catalog
//pero since di pa working ni so bale medyo pointless pani haha
function renderProductsGrid() {
    const grid = document.getElementById('products-grid');
    grid.innerHTML = '';

    products.forEach((product, index) => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${product.img}" alt="${product.name}" onerror="this.src='assets/whitetee.png'">
            <h4>${product.name}</h4>
            <p>₱${product.price}</p>
            <p style="font-size: 0.8rem; color: #999;">${product.sizes.join(', ')}</p>
            <button class="btn-delete" onclick="deleteProduct(${index})" style="margin-top: 0.5rem;" title="Remove Product">
                <svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
            </button>
        `;
        grid.appendChild(card);
    });
}

//amo ni sya ang function nga ga tukar kung pindoton mo ang "view" nga button sa order ka mga user
//makita mo tanan nga details sang ila order 
function viewOrder(index) {
    const order = orders[index];
    currentOrderId = index;

    document.getElementById('modal-order-id').textContent = order.id;
    document.getElementById('modal-date-submitted').textContent = order.dateSubmitted;
    document.getElementById('modal-email').textContent = order.email || 'N/A';
    document.getElementById('modal-phone').textContent = order.phone || 'N/A';
    document.getElementById('modal-desc').textContent = order.pickupDesc || 'N/A';
    
    const itemsList = order.items.map(item => 
        `<div>• ${item.name} (${item.size}) × ${item.qty} - ₱${item.price * item.qty}</div>`
    ).join('');
    document.getElementById('modal-items').innerHTML = itemsList;
    
    document.getElementById('modal-total').textContent = `₱${order.total}`;
    
    const statusEl = document.getElementById('modal-status');
    statusEl.textContent = order.status;
    statusEl.className = `detail-value status-badge ${order.status.toLowerCase()}`;
    
    if (order.status === 'Approved' && order.dateToClaim) {
        document.getElementById('modal-date-claim').textContent = order.dateToClaim;
    } else if (order.status === 'Approved') {
        const submitDate = new Date(order.dateSubmitted);
        submitDate.setDate(submitDate.getDate() + 4);
        const claimDate = submitDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
        document.getElementById('modal-date-claim').textContent = claimDate;
    } else {
        document.getElementById('modal-date-claim').textContent = 'N/A';
    }

    document.getElementById('orderModal').classList.add('active');
}

//literal nga ma close ang pop-up nga gin pindot mo nga "view"
function closeModal() {
    document.getElementById('orderModal').classList.remove('active');
    currentOrderId = null;
}

//muni naman if ever ma approve na and order ka user, and ma alert sa babaw screen nga na approve na ang order
function approveOrder() {
    if (currentOrderId === null) return;
    
    const order = orders[currentOrderId];
    order.status = 'Approved';
    
    const claimDate = new Date();
    claimDate.setDate(claimDate.getDate() + 4);
    order.dateToClaim = claimDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    
    saveOrders();
    closeModal();
    alert(`Order ${order.id} has been approved!`);
}

//same thing pero ari naman ya kung i decline sang admin ang order ka user
function declineOrder() {
    if (currentOrderId === null) return;
    
    const order = orders[currentOrderId];
    order.status = 'Declined';
    order.dateToClaim = 'N/A';
    
    saveOrders();
    closeModal();
    alert(`Order ${order.id} has been declined.`);
}

//same thing lang sa approved order pero ari naman ya kung gusto sang admin nga i approve nalang 
//diretso ang order ka user bsan wala na gin tan aw sa view
function quickApprove(index) {
    const order = orders[index];
    order.status = 'Approved';
    
    const claimDate = new Date();
    claimDate.setDate(claimDate.getDate() + 4);
    order.dateToClaim = claimDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    
    saveOrders();
    alert(`Order ${order.id} has been approved!`);
}

//same man pero decline lang 
function quickDecline(index) {
    const order = orders[index];
    order.status = 'Declined';
    order.dateToClaim = 'N/A';
    
    saveOrders();
    alert(`Order ${order.id} has been declined.`);
}

//ari naman ya kung gusto sang admin mag delete order sang user
function deleteOrder(index) {
    if (confirm('Are you sure you want to delete this order? This action cannot be undone.')) {
        orders.splice(index, 1);
        saveOrders();
    }
}

//muni ang sa Add Product nga button sa top right gina activate ya nga ara kana sa adding
function openAddProductModal() {
    document.getElementById('addProductModal').classList.add('active');
}

//ari naman kung i close na sang admin ang Add Product
function closeAddProductModal() {
    document.getElementById('addProductModal').classList.remove('active');
   
    document.getElementById('new-product-name').value = '';
    document.getElementById('new-product-price').value = '';
    document.getElementById('new-product-img').value = '';
    document.getElementById('new-product-sizes').value = '';
    document.getElementById('new-product-desc').value = '';
}

//muni naman ya kung mag add product na which is ma fill up ang admin ka details sang product nga gina add nila
function addNewProduct() {
    const name = document.getElementById('new-product-name').value.trim();
    const price = document.getElementById('new-product-price').value.trim();
    const img = document.getElementById('new-product-img').value.trim();
    const sizesStr = document.getElementById('new-product-sizes').value.trim();
    const desc = document.getElementById('new-product-desc').value.trim();

    if (!name || !price || !img || !sizesStr) {
        alert('Please fill in all required fields (Name, Price, Image, Sizes)');
        return;
    }

    const sizes = sizesStr.split(',').map(s => s.trim().toUpperCase());

    const newProduct = {
        name,
        price: Number(price),
        img,
        sizes,
        desc: desc || 'New Product'
    };

    products.push(newProduct);
    saveProducts();
    closeAddProductModal();
    alert(`Product "${name}" has been added!`);
}

//muni naman kung mag remove sang product ang admin sa product catalog sa dalom
function deleteProduct(index) {
    if (confirm(`Are you sure you want to remove "${products[index].name}" from the catalog?`)) {
        products.splice(index, 1);
        saveProducts();
    }
}

//muni ang sa filter sang mga order Pending,Approved,Declined,Total orders 
function setupFilters() {
    const statusFilter = document.getElementById('status-filter');
    const dateFilter = document.getElementById('date-filter');

    statusFilter.addEventListener('change', filterOrders);
    dateFilter.addEventListener('change', filterOrders);
}

function filterOrders() {
    const selectedStatus = document.getElementById('status-filter').value;
    const selectedDate = document.getElementById('date-filter').value;

    let filtered = orders;

    if (selectedStatus !== 'all') {
        filtered = filtered.filter(order => order.status === selectedStatus);
    }

    if (selectedDate) {
        filtered = filtered.filter(order => {
            const orderDate = new Date(order.dateSubmitted);
            const filterDate = new Date(selectedDate);
            return orderDate.toDateString() === filterDate.toDateString();
        });
    }

    renderOrdersTable(filtered);
}

//gina clear out na ang gin set ka admin nga filters
function clearFilters() {
    document.getElementById('status-filter').value = 'all';
    document.getElementById('date-filter').value = '';
    renderOrdersTable();
}

//ari log out button sample lang ni sa upcoming nga update
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        window.location.href = 'merchandise.html';
    }
}

//muni ang declaration nga kung mag pindot outside sang panel ang admin ma close matik ang pop-up
window.onclick = function(event) {
    const orderModal = document.getElementById('orderModal');
    const productModal = document.getElementById('addProductModal');
    
    if (event.target === orderModal) {
        closeModal();
    }
    if (event.target === productModal) {
        closeAddProductModal();
    }
}