document.addEventListener('DOMContentLoaded', () => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    
    console.log('Dashboard loaded - Token:', token ? 'Present' : 'Missing');
    console.log('Dashboard loaded - Role:', role);
    
    if (!token) {
        alert('Please login to access this page');
        window.location.href = '/login.html';
        return;
    }
    
    if (role !== 'restaurant') {
        alert('Only restaurants can access this page. You are logged in as: ' + role);
        window.location.href = '/login.html';
        return;
    }

    // Load previous posts
    loadMyPosts();
});

async function loadMyPosts() {
    const token = localStorage.getItem('token');
    
    try {
        const res = await fetch('http://localhost:3000/api/food/myposts', {
            headers: {
                'Authorization': 'Bearer ' + token
            }
        });

        if (!res.ok) {
            const errorData = await res.json();
            console.error('Error loading posts:', errorData);
            return;
        }

        const posts = await res.json();
        const myPostsDiv = document.getElementById('myPosts');
        
        if (posts.length === 0) {
            myPostsDiv.innerHTML = '<p>No posts yet. Create your first food post above!</p>';
            return;
        }

        myPostsDiv.innerHTML = '';
        posts.forEach(post => {
            const div = document.createElement('div');
            div.className = 'card';
            const statusClass = post.status === 'taken' ? 'taken' : 'available';
            const statusText = post.status === 'taken' ? 'Taken' : 'Available';
            
            div.innerHTML = `
                <div class="post-header">
                    <strong>${post.description}</strong> - ${post.quantity}
                    <span class="status ${statusClass}">${statusText}</span>
                </div>
                <div class="post-details">
                    Expires: ${new Date(post.expiryTime).toLocaleString()}<br>
                    Location: ${post.pickupLocation}<br>
                    Contact: ${post.contactInfo}<br>
                    <small>Posted: ${new Date(post.createdAt).toLocaleString()}</small>
                </div>
                ${post.status === 'available' ? 
                    `<button class="mark-taken-btn" onclick="markAsTaken('${post._id}')">Mark as Taken</button>` : 
                    ''
                }
            `;
            myPostsDiv.appendChild(div);
        });
    } catch (err) {
        console.error('Failed to load posts:', err);
    }
}

async function markAsTaken(postId) {
    const token = localStorage.getItem('token');
    
    if (!token) {
        alert('No authentication token found. Please login again.');
        window.location.href = '/login.html';
        return;
    }
    
    if (!confirm('Are you sure you want to mark this food as taken?')) {
        return;
    }
    
    try {
        const res = await fetch(`http://localhost:3000/api/food/mark-taken/${postId}`, {
            method: 'PUT',
            headers: {
                'Authorization': 'Bearer ' + token
            }
        });
        
        if (!res.ok) {
            const errorData = await res.json();
            alert('Error: ' + (errorData.error || 'Failed to mark food as taken'));
            return;
        }
        
        const result = await res.json();
        alert(result.message || 'Food marked as taken successfully!');
        
        // Refresh the posts list
        loadMyPosts();
    } catch (err) {
        console.error('Failed to mark food as taken:', err);
        alert('Failed to mark food as taken. Please try again.');
    }
}

document.getElementById('foodForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const token = localStorage.getItem('token');
    console.log('Submitting food post with token:', token ? 'Present' : 'Missing');

    if (!token) {
        alert('No authentication token found. Please login again.');
        window.location.href = '/login.html';
        return;
    }

    const foodData = {
        description: document.getElementById('description').value,
        quantity: document.getElementById('quantity').value,
        expiryTime: document.getElementById('expiryTime').value,
        pickupLocation: document.getElementById('location').value,
        contactInfo: document.getElementById('contact').value
    };

    try {
        const res = await fetch('http://localhost:3000/api/food/add', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify(foodData)
        });

        console.log('Response status:', res.status);
        
        if (!res.ok) {
            const errorData = await res.json();
            console.error('Server error:', errorData);
            alert('Error: ' + (errorData.error || 'Failed to post food'));
            return;
        }

        const result = await res.json();
        alert(result.message || 'Food posted successfully!');
        document.getElementById('foodForm').reset();
        
        // Refresh the posts list
        loadMyPosts();
    } catch (err) {
        console.error('Fetch failed:', err);
        alert('Request failed. See console for details.');
    }
});
