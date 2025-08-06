const jwt = require('jsonwebtoken');

const jwtAuthMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  console.log('Auth header:', authHeader);

  if (!authHeader) {
    console.log('No authorization header found');
    return res.status(401).json({ error: 'Token not found' });
  }

  const token = authHeader.split(' ')[1];
  console.log('Token extracted:', token ? 'Present' : 'Missing');

  if (!token) {
    console.log('No token found in authorization header');
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('Token decoded successfully:', { id: decoded.id, userType: decoded.userType });
    req.user = decoded;
    next();
  } catch (err) {
    console.log('Token verification failed:', err.message);
    return res.status(401).json({ error: 'Invalid token' });
  }
};

const generateToken = (user) => {
  console.log('Generating token for user:', {
    id: user._id,
    userType: user.userType,
    name: user.name
  });

  const token = jwt.sign(
    { id: user._id, userType: user.userType },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );

  console.log('Token generated successfully');
  return token;
};

module.exports = { jwtAuthMiddleware, generateToken };
