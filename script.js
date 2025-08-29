let bookings = [];
let bookingCounter = 1001;

document.addEventListener('DOMContentLoaded', function() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('bookingDate').setAttribute('min', today);
    loadBookings();
    
    document.getElementById('bookingForm').addEventListener('submit', handleBookingSubmission);
    document.querySelector('.close').addEventListener('click', closeModal);
    
    updateAdminStats();
    
    displayAllBookings();
});

function showSection(sectionName) {
  
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => section.classList.remove('active'));
    
   
    const navBtns = document.querySelectorAll('.nav-btn');
    navBtns.forEach(btn => btn.classList.remove('active'));
    
   
    document.getElementById(sectionName).classList.add('active');
    
   
    event.target.classList.add('active');
    
    
    if (sectionName === 'admin') {
        updateAdminStats();
        displayAllBookings();
    }
}


function handleBookingSubmission(event) {
    event.preventDefault();
    
  
    const formData = {
        id: bookingCounter++,
        name: document.getElementById('customerName').value,
        email: document.getElementById('customerEmail').value,
        phone: document.getElementById('customerPhone').value,
        date: document.getElementById('bookingDate').value,
        time: document.getElementById('bookingTime').value,
        guests: document.getElementById('guests').value,
        tableType: document.getElementById('tableType').value,
        specialRequests: document.getElementById('specialRequests').value,
        status: 'confirmed',
        createdAt: new Date().toISOString()
    };
    
   
    if (!isTimeSlotAvailable(formData.date, formData.time)) {
        alert('Sorry, this time slot is not available. Please choose another time.');
        return;
    }
    
 
    bookings.push(formData);
    
   
    saveBookings();
    
    
    showConfirmationModal(formData);

    document.getElementById('bookingForm').reset();
    

    updateAdminStats();
}

function isTimeSlotAvailable(date, time) {
    const existingBookings = bookings.filter(booking => 
        booking.date === date && booking.time === time && booking.status !== 'cancelled'
    );

    return existingBookings.length < 3;
}


function showConfirmationModal(booking) {
    const modal = document.getElementById('successModal');
    const confirmationDetails = document.getElementById('confirmationDetails');
    
    confirmationDetails.innerHTML = `
        <p><strong>Booking ID:</strong> #${booking.id}</p>
        <p><strong>Name:</strong> ${booking.name}</p>
        <p><strong>Date:</strong> ${formatDate(booking.date)}</p>
        <p><strong>Time:</strong> ${formatTime(booking.time)}</p>
        <p><strong>Guests:</strong> ${booking.guests}</p>
        <p><strong>Table:</strong> ${booking.tableType}</p>
    `;
    
    modal.style.display = 'block';
}


function closeModal() {
    document.getElementById('successModal').style.display = 'none';
}

function searchBookings() {
    const email = document.getElementById('searchEmail').value.toLowerCase();
    
    if (!email) {
        alert('Please enter an email address');
        return;
    }
    
    const customerBookings = bookings.filter(booking => 
        booking.email.toLowerCase() === email
    );
    
    displayBookings(customerBookings, 'customerBookings');
}


function displayBookings(bookingsToShow, containerId) {
    const container = document.getElementById(containerId);
    
    if (bookingsToShow.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">No bookings found.</p>';
        return;
    }
    
    const bookingsHTML = bookingsToShow.map(booking => `
        <div class="booking-card">
            <div class="booking-header">
                <span class="booking-id">#${booking.id}</span>
                <span class="booking-status status-${booking.status}">${booking.status.toUpperCase()}</span>
            </div>
            <div class="booking-details">
                <div class="booking-detail">
                    <strong>Name:</strong> ${booking.name}
                </div>
                <div class="booking-detail">
                    <strong>Email:</strong> ${booking.email}
                </div>
                <div class="booking-detail">
                    <strong>Phone:</strong> ${booking.phone}
                </div>
                <div class="booking-detail">
                    <strong>Date:</strong> ${formatDate(booking.date)}
                </div>
                <div class="booking-detail">
                    <strong>Time:</strong> ${formatTime(booking.time)}
                </div>
                <div class="booking-detail">
                    <strong>Guests:</strong> ${booking.guests}
                </div>
                <div class="booking-detail">
                    <strong>Table:</strong> ${booking.tableType}
                </div>
                ${booking.specialRequests ? `
                <div class="booking-detail" style="grid-column: 1 / -1;">
                    <strong>Special Requests:</strong> ${booking.specialRequests}
                </div>
                ` : ''}
            </div>
            ${booking.status !== 'cancelled' ? `
                <button class="cancel-btn" onclick="cancelBooking(${booking.id})">Cancel Booking</button>
            ` : ''}
        </div>
    `).join('');
    
    container.innerHTML = bookingsHTML;
}

function cancelBooking(bookingId) {
    if (confirm('Are you sure you want to cancel this booking?')) {
        const bookingIndex = bookings.findIndex(booking => booking.id === bookingId);
        if (bookingIndex !== -1) {
            bookings[bookingIndex].status = 'cancelled';
            saveBookings();
            
          
            displayAllBookings();
            updateAdminStats();
           
            const searchEmail = document.getElementById('searchEmail').value;
            if (searchEmail) {
                searchBookings();
            }
            
            alert('Booking cancelled successfully');
        }
    }
}

function displayAllBookings() {
    // Sort bookings by date and time
    const sortedBookings = [...bookings].sort((a, b) => {
        const dateA = new Date(a.date + ' ' + a.time);
        const dateB = new Date(b.date + ' ' + b.time);
        return dateB - dateA; // Latest first
    });
    
    displayBookings(sortedBookings, 'allBookings');
}

function updateAdminStats() {
    const totalBookingsCount = bookings.filter(booking => booking.status !== 'cancelled').length;
    const today = new Date().toISOString().split('T')[0];
    const todayBookingsCount = bookings.filter(booking => 
        booking.date === today && booking.status !== 'cancelled'
    ).length;
    
    document.getElementById('totalBookings').textContent = totalBookingsCount;
    document.getElementById('todayBookings').textContent = todayBookingsCount;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function formatTime(timeString) {
    const [hour, minute] = timeString.split(':');
    const date = new Date();
    date.setHours(parseInt(hour), parseInt(minute));
    return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
    });
}

function saveBookings() {
    try {
        localStorage.setItem('restaurantBookings', JSON.stringify(bookings));
        localStorage.setItem('bookingCounter', bookingCounter.toString());
    } catch (error) {
        console.error('Error saving bookings:', error);
    }
}

function loadBookings() {
    try {
        const savedBookings = localStorage.getItem('restaurantBookings');
        const savedCounter = localStorage.getItem('bookingCounter');
        
        if (savedBookings) {
            bookings = JSON.parse(savedBookings);
        }
        
        if (savedCounter) {
            bookingCounter = parseInt(savedCounter);
        }
    } catch (error) {
        console.error('Error loading bookings:', error);
        bookings = [];
        bookingCounter = 1001;
    }
}

window.onclick = function(event) {
    const modal = document.getElementById('successModal');
    if (event.target === modal) {
        closeModal();
    }
}

function addSampleData() {
    const sampleBookings = [
        {
            id: bookingCounter++,
            name: "John Doe",
            email: "john@example.com",
            phone: "+1234567890",
            date: "2024-12-25",
            time: "19:00",
            guests: "4",
            tableType: "window",
            specialRequests: "Birthday celebration",
            status: "confirmed",
            createdAt: new Date().toISOString()
        },
        {
            id: bookingCounter++,
            name: "Jane Smith",
            email: "jane@example.com",
            phone: "+1987654321",
            date: "2024-12-24",
            time: "18:30",
            guests: "2",
            tableType: "outdoor",
            specialRequests: "",
            status: "confirmed",
            createdAt: new Date().toISOString()
        }
    ];
    
    bookings.push(...sampleBookings);
    saveBookings();
    updateAdminStats();
    displayAllBookings();
}