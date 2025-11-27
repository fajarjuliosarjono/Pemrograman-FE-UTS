// Data Storage
let mahasiswaData = [];
let currentEditIndex = -1;

// DOM Elements
const formMahasiswa = document.getElementById('form-mahasiswa');
const formEdit = document.getElementById('form-edit');
const tbodyMahasiswa = document.getElementById('tbody-mahasiswa');
const searchInput = document.getElementById('search');
const filterProdi = document.getElementById('filter-prodi');
const modal = document.getElementById('modal-edit');
const closeModal = document.querySelector('.close');
const modalError = document.getElementById('modal-error');
const closeErrorBtn = document.querySelector('.close-error');
const errorMessage = document.getElementById('error-message');
const notification = document.getElementById('notification');

// Navigation
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.section');

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    loadDataFromStorage();
    renderTable();
    updateStatistics();
    setupEventListeners();
});

// Event Listeners Setup
function setupEventListeners() {
    // Navigation
    navLinks.forEach(link => {
        link.addEventListener('click', handleNavigation);
    });

    // Form submissions
    formMahasiswa.addEventListener('submit', handleFormSubmit);
    formEdit.addEventListener('submit', handleEditSubmit);

    // Search and filter
    searchInput.addEventListener('input', handleSearch);
    filterProdi.addEventListener('change', handleFilter);

    // Modal
    closeModal.addEventListener('click', closeEditModal);
    closeErrorBtn.addEventListener('click', closeErrorModal);
    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            closeEditModal();
        }
        if (event.target === modalError) {
            closeErrorModal();
        }
    });
}

// Navigation Handler
function handleNavigation(event) {
    event.preventDefault();
    const targetId = event.target.getAttribute('href').substring(1);
    
    // Update active nav
    navLinks.forEach(link => link.classList.remove('active'));
    event.target.classList.add('active');
    
    // Show target section
    sections.forEach(section => section.classList.remove('active'));
    document.getElementById(targetId).classList.add('active');
    
    // Update statistics if viewing stats section
    if (targetId === 'statistik') {
        updateStatistics();
    }
}

// Form Submit Handler
function handleFormSubmit(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const mahasiswa = {
        id: generateId(),
        nama: formData.get('nama'),
        nim: formData.get('nim'),
        email: formData.get('email'),
        prodi: formData.get('prodi'),
        angkatan: parseInt(formData.get('angkatan')),
        gender: formData.get('gender'),
        minat: formData.getAll('minat'),
        tanggalDaftar: new Date().toLocaleDateString('id-ID')
    };
    
    // Validation
    if (!validateMahasiswa(mahasiswa)) {
        return;
    }
    
    // Check duplicates
    const duplicateCheck = checkDuplicateData(mahasiswa);
    if (duplicateCheck.isDuplicate) {
        showErrorModal(duplicateCheck.message);
        return;
    }
    
    // Add to data
    mahasiswaData.push(mahasiswa);
    saveDataToStorage();
    
    // Reset form and update UI
    event.target.reset();
    renderTable();
    updateStatistics();
    showNotification('Mahasiswa berhasil didaftarkan!', 'success');
}

// Edit Submit Handler
function handleEditSubmit(event) {
    event.preventDefault();
    
    if (currentEditIndex === -1) return;
    
    const formData = new FormData(event.target);
    mahasiswaData[currentEditIndex] = {
        ...mahasiswaData[currentEditIndex],
        nama: formData.get('nama'),
        email: formData.get('email'),
        prodi: formData.get('prodi')
    };
    
    saveDataToStorage();
    renderTable();
    updateStatistics();
    closeEditModal();
    showNotification('Data mahasiswa berhasil diupdate!', 'success');
}

// Validation Function
function validateMahasiswa(mahasiswa) {
    if (!mahasiswa.nama.trim()) {
        showNotification('Nama tidak boleh kosong!', 'error');
        return false;
    }
    
    if (!/^\d{8,10}$/.test(mahasiswa.nim)) {
        showNotification('NIM harus berupa angka 8-10 digit!', 'error');
        return false;
    }
    
    if (mahasiswa.angkatan < 2020 || mahasiswa.angkatan > 2030) {
        showNotification('Angkatan harus antara 2020-2030!', 'error');
        return false;
    }
    
    return true;
}

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Render Table
function renderTable(data = mahasiswaData) {
    tbodyMahasiswa.innerHTML = '';
    
    if (data.length === 0) {
        tbodyMahasiswa.innerHTML = '<tr><td colspan="7" style="text-align: center;">Belum ada data mahasiswa</td></tr>';
        return;
    }
    
    data.forEach((mahasiswa, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${mahasiswa.nama}</td>
            <td>${mahasiswa.nim}</td>
            <td>${mahasiswa.prodi}</td>
            <td>${mahasiswa.angkatan}</td>
            <td>${mahasiswa.gender}</td>
            <td>
                <button class="btn-secondary" onclick="editMahasiswa(${mahasiswaData.indexOf(mahasiswa)})">Edit</button>
                <button class="btn-danger" onclick="deleteMahasiswa(${mahasiswaData.indexOf(mahasiswa)})">Hapus</button>
            </td>
        `;
        tbodyMahasiswa.appendChild(row);
    });
}

// Search Handler
function handleSearch() {
    const searchTerm = searchInput.value.toLowerCase();
    const filteredData = mahasiswaData.filter(mahasiswa => 
        mahasiswa.nama.toLowerCase().includes(searchTerm) ||
        mahasiswa.nim.includes(searchTerm)
    );
    renderTable(filteredData);
}

// Filter Handler
function handleFilter() {
    const selectedProdi = filterProdi.value;
    let filteredData = mahasiswaData;
    
    if (selectedProdi) {
        filteredData = mahasiswaData.filter(mahasiswa => 
            mahasiswa.prodi === selectedProdi
        );
    }
    
    // Apply search if there's a search term
    const searchTerm = searchInput.value.toLowerCase();
    if (searchTerm) {
        filteredData = filteredData.filter(mahasiswa => 
            mahasiswa.nama.toLowerCase().includes(searchTerm) ||
            mahasiswa.nim.includes(searchTerm)
        );
    }
    
    renderTable(filteredData);
}

// Edit Mahasiswa
function editMahasiswa(index) {
    currentEditIndex = index;
    const mahasiswa = mahasiswaData[index];
    
    document.getElementById('edit-nama').value = mahasiswa.nama;
    document.getElementById('edit-email').value = mahasiswa.email;
    document.getElementById('edit-prodi').value = mahasiswa.prodi;
    
    modal.style.display = 'block';
}

// Delete Mahasiswa
function deleteMahasiswa(index) {
    if (confirm('Apakah Anda yakin ingin menghapus data mahasiswa ini?')) {
        mahasiswaData.splice(index, 1);
        saveDataToStorage();
        renderTable();
        updateStatistics();
        showNotification('Data mahasiswa berhasil dihapus!', 'success');
    }
}

// Close Edit Modal
function closeEditModal() {
    modal.style.display = 'none';
    currentEditIndex = -1;
}

// Check Duplicate Data
function checkDuplicateData(mahasiswa) {
    for (let existing of mahasiswaData) {
        if (existing.nama.toLowerCase() === mahasiswa.nama.toLowerCase() ||
            existing.nim === mahasiswa.nim ||
            existing.email.toLowerCase() === mahasiswa.email.toLowerCase()) {
            
            let duplicateFields = [];
            if (existing.nama.toLowerCase() === mahasiswa.nama.toLowerCase()) duplicateFields.push('Nama');
            if (existing.nim === mahasiswa.nim) duplicateFields.push('NIM');
            if (existing.email.toLowerCase() === mahasiswa.email.toLowerCase()) duplicateFields.push('Email');
            
            return {
                isDuplicate: true,
                message: `${duplicateFields.join(', ')} sudah terdaftar atas nama: ${existing.nama} (NIM: ${existing.nim})`
            };
        }
    }
    
    return { isDuplicate: false };
}

// Show Error Modal
function showErrorModal(message) {
    errorMessage.textContent = message;
    modalError.style.display = 'block';
}

// Close Error Modal
function closeErrorModal() {
    modalError.style.display = 'none';
}

// Update Statistics
function updateStatistics() {
    const totalMahasiswa = mahasiswaData.length;
    document.getElementById('total-mahasiswa').textContent = totalMahasiswa;
    
    if (totalMahasiswa === 0) {
        document.getElementById('prodi-populer').textContent = '-';
        document.getElementById('rata-angkatan').textContent = '-';
        document.getElementById('rasio-gender').textContent = '-';
        return;
    }
    
    // Program Studi Terpopuler
    const prodiCount = {};
    mahasiswaData.forEach(mahasiswa => {
        prodiCount[mahasiswa.prodi] = (prodiCount[mahasiswa.prodi] || 0) + 1;
    });
    
    const prodiPopuler = Object.keys(prodiCount).reduce((a, b) => 
        prodiCount[a] > prodiCount[b] ? a : b
    );
    document.getElementById('prodi-populer').textContent = prodiPopuler;
    
    // Rata-rata Angkatan
    const totalAngkatan = mahasiswaData.reduce((sum, mahasiswa) => sum + mahasiswa.angkatan, 0);
    const rataAngkatan = (totalAngkatan / totalMahasiswa).toFixed(1);
    document.getElementById('rata-angkatan').textContent = rataAngkatan;
    
    // Rasio Gender
    const genderCount = {};
    mahasiswaData.forEach(mahasiswa => {
        genderCount[mahasiswa.gender] = (genderCount[mahasiswa.gender] || 0) + 1;
    });
    
    const lakiCount = genderCount['Laki-laki'] || 0;
    const perempuanCount = genderCount['Perempuan'] || 0;
    document.getElementById('rasio-gender').textContent = `L: ${lakiCount}, P: ${perempuanCount}`;
}

// Show Notification
function showNotification(message, type) {
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Local Storage Functions
function saveDataToStorage() {
    try {
        localStorage.setItem('mahasiswaData', JSON.stringify(mahasiswaData));
    } catch (error) {
        console.error('Error saving to localStorage:', error);
        // Fallback: save to text file (simulation)
        saveToTextFile();
    }
}

function loadDataFromStorage() {
    try {
        const savedData = localStorage.getItem('mahasiswaData');
        if (savedData) {
            mahasiswaData = JSON.parse(savedData);
        }
    } catch (error) {
        console.error('Error loading from localStorage:', error);
        mahasiswaData = [];
    }
}

// Fallback: Save to text file (simulation)
function saveToTextFile() {
    const dataText = mahasiswaData.map(mahasiswa => 
        `${mahasiswa.nama}|${mahasiswa.nim}|${mahasiswa.email}|${mahasiswa.prodi}|${mahasiswa.angkatan}|${mahasiswa.gender}|${mahasiswa.minat.join(',')}|${mahasiswa.tanggalDaftar}`
    ).join('\n');
    
    console.log('Data yang akan disimpan ke file:', dataText);
    
    // Dalam implementasi nyata, ini bisa menggunakan File API atau server
    // Untuk demo, kita simpan di console
}

// Export data function (bonus feature)
function exportData() {
    const csvContent = "data:text/csv;charset=utf-8," 
        + "Nama,NIM,Email,Program Studi,Angkatan,Gender,Minat,Tanggal Daftar\n"
        + mahasiswaData.map(m => 
            `"${m.nama}","${m.nim}","${m.email}","${m.prodi}","${m.angkatan}","${m.gender}","${m.minat.join(';')}","${m.tanggalDaftar}"`
        ).join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "data_mahasiswa.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Make functions globally available
window.editMahasiswa = editMahasiswa;
window.deleteMahasiswa = deleteMahasiswa;
window.exportData = exportData;
window.closeErrorModal = closeErrorModal;