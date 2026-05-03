const User = require("../models/User");

exports.createUser = async (req, res) => {
  try {
    console.log('Received data:', req.body);
    const {
      firstName,
      lastName,
      username,
      email,
      phoneNo,
      password,
      confirmPassword
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });
    
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: existingUser.email === email 
          ? "User already exists with this email" 
          : "Username already taken",
        errors: [{
          field: existingUser.email === email ? 'email' : 'username',
          message: existingUser.email === email 
            ? "User already exists with this email" 
            : "Username already taken"
        }]
      });
    }

    // Check password confirmation
    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
        errors: [{
          field: 'confirmPassword',
          message: "Passwords do not match"
        }]
      });
    }

    // Create new user (password will be hashed automatically by the model)
    const user = new User({
      firstName,
      lastName,
      username,
      email,
      phoneNo,
      password
    });

    await user.save();

    res.status(201).json({
      success: true,
      message: "User created successfully",
      data: {
        user: user.toJSON()
      }
    });
  } catch (error) {
    console.error('Create user error:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map((err) => ({
        field: err.path,
        message: err.message
      }));
      
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.status(200).json({
      success: true,
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const { firstName, lastName, phoneNo } = req.body;
    
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (phoneNo) user.phoneNo = phoneNo;

    await user.save();

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: user.toJSON()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "User deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Login user (accept email or username via `login` or legacy `email`)
exports.loginUser = async (req, res) => {
  try {
    const rawLogin = (req.body.login ?? req.body.email ?? "").trim();
    const { password } = req.body;

    if (!rawLogin || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email or username and password",
        errors: [{
          field: !rawLogin ? 'login' : 'password',
          message: !rawLogin ? 'Email or username is required' : 'Password is required'
        }]
      });
    }

    const normalized = rawLogin.toLowerCase();

    const user = await User.findOne({
      $or: [{ email: normalized }, { username: normalized }]
    }).select('+password');
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email, username, or password",
        errors: [{
          field: 'login',
          message: 'Invalid email, username, or password'
        }]
      });
    }

    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email, username, or password",
        errors: [{
          field: 'password',
          message: 'Invalid email, username, or password'
        }]
      });
    }

    // Generate token (simple version, you can add JWT later)
    const token = `token_${user._id}_${Date.now()}`;

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: user.toJSON(),
        token
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
};
