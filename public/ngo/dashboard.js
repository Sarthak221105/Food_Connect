document.addEventListener('DOMContentLoaded', async () => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    
    console.log('NGO Dashboard loaded - Token:', token ? 'Present' : 'Missing');
    console.log('NGO Dashboard loaded - Role:', role);
    
    if (!token) {
        alert('Please login to access this page');
        window.location.href = '/login.html';
        return;
    }
    
    if (role !== 'ngo') {
        alert('Only NGOs can access this page. You are logged in as: ' + role);
        window.location.href = '/login.html';
        return;
    }

    try {
        const res = await fetch('http://localhost:3000/api/food/available', {
            headers: {
                'Authorization': 'Bearer ' + token
            }
        });

        if (!res.ok) {
            const errorData = await res.json();
            console.error('Server error:', errorData);
            alert('Error loading food posts: ' + (errorData.error || 'Unknown error'));
            return;
        }

        const foods = await res.json();
        const foodPosts = document.getElementById('foodPosts');

        console.log('Foods received from server:', foods);
        console.log('Sample food object:', foods[0]);

        if (foods.length === 0) {
            foodPosts.innerHTML = '<p>No food posts available at the moment.</p>';
            return;
        }

        foods.forEach((food, index) => {
            console.log(`Food ${index}:`, {
                description: food.description,
                pickupLocation: food.pickupLocation,
                contactInfo: food.contactInfo,
                restaurantName: food.restaurant ? food.restaurant.name : 'Unknown'
            });
            
            const div = document.createElement('div');
            div.className = 'card';
            div.innerHTML = `
                <strong>${food.description}</strong> - ${food.quantity}<br>
                <strong>Restaurant:</strong> ${food.restaurant ? food.restaurant.name : 'Unknown'}<br>
                Expires: ${new Date(food.expiryTime).toLocaleString()}<br>
                Location: ${food.pickupLocation || 'Not specified'}<br>
                Contact: ${food.contactInfo || 'Not specified'}
            `;
            foodPosts.appendChild(div);
        });
    } catch (err) {
        console.error('Failed to load food posts:', err);
        alert('Failed to load food posts. Please try again.');
    }
});
