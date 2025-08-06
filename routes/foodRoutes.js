const express = require('express');
const router = express.Router();
const FoodPost = require('../models/FoodPost');
const { jwtAuthMiddleware } = require('../middleware/authMiddleware');

// Add new food post
router.post('/add', jwtAuthMiddleware, async (req, res) => {
    const { id, userType } = req.user;
    console.log('Adding food post - User:', { id, userType });
    console.log('Food data received:', req.body);

    if (userType !== 'restaurant') return res.status(403).json({ error: 'Only restaurants can post food' });

    const foodData = {
        ...req.body,
        restaurant: id
    };

    console.log('Food data to be saved:', foodData);

    const food = await FoodPost.create(foodData);
    console.log('Food post created:', {
        id: food._id,
        description: food.description,
        pickupLocation: food.pickupLocation,
        contactInfo: food.contactInfo,
        restaurant: food.restaurant
    });
    res.status(201).json(food);
});

// NGO food posts
router.get('/available', jwtAuthMiddleware, async (req, res) => {
    console.log('Getting available food posts');
    const posts = await FoodPost.find({
        expiryTime: { $gt: new Date() },
        status: 'available'
    }).populate('restaurant', 'name');
    console.log('Found posts:', posts.length);
    console.log('Sample post data:', posts[0] ? {
        description: posts[0].description,
        pickupLocation: posts[0].pickupLocation,
        contactInfo: posts[0].contactInfo,
        restaurantName: posts[0].restaurant ? posts[0].restaurant.name : 'Unknown'
    } : 'No posts found');
    res.json(posts);
});

// Restaurant View own posts
router.get('/myposts', jwtAuthMiddleware, async (req, res) => {
    const { id, userType } = req.user;
    console.log('Getting my posts - User:', { id, userType });

    if (userType !== 'restaurant') return res.status(403).json({ error: 'Only restaurants can view this' });

    const posts = await FoodPost.find({ restaurant: id });
    console.log('Found posts for restaurant:', posts.length);
    res.json(posts);
});

// Restaurant Mark food as taken
router.put('/mark-taken/:postId', jwtAuthMiddleware, async (req, res) => {
    const { id, userType } = req.user;
    const { postId } = req.params;

    console.log('Marking food as taken - User:', { id, userType });
    console.log('Post ID:', postId);

    if (userType !== 'restaurant') {
        return res.status(403).json({ error: 'Only restaurants can mark food as taken' });
    }

    try {
        const foodPost = await FoodPost.findById(postId);

        if (!foodPost) {
            return res.status(404).json({ error: 'Food post not found' });
        }
        if (foodPost.restaurant.toString() !== id) {
            return res.status(403).json({ error: 'You can only mark your own posts as taken' });
        }

        foodPost.status = 'taken';
        await foodPost.save();

        console.log('Food post marked as taken:', postId);
        res.json({ message: 'Food marked as taken successfully' });
    } catch (err) {
        console.error('Error marking food as taken:', err);
        res.status(500).json({ error: 'Failed to mark food as taken' });
    }
});

// NGO Filter by location
router.get('/filter', jwtAuthMiddleware, async (req, res) => {
    const { location } = req.query;
    const posts = await FoodPost.find({ pickupLocation: location, expiryTime: { $gt: new Date() } });
    res.json(posts);
});

module.exports = router;
