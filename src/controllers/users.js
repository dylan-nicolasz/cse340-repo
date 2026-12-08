import bcrypt from 'bcrypt';
import { createUser, authenticateUser, allUsers } from '../models/users.js';
import { getProjectsByUserId } from '../models/volunteers.js';

const showUserRegistrationForm = async (req, res) => {
    res.render('register', {title: 'Register'});
};

const processUserRegistrationForm = async (req, res ) => {
    const { name, email, password } = req.body;

    try {
        // Hash the password before storing it
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Create the user in the database
        const userId = await createUser(name, email, passwordHash);

        // Redirect to the home page after successful registration
        req.flash('success', 'Registration successful! Please log in.');
        res.redirect('/');
    } catch (error) {
        console.error('Error registering user:', error);
        req.flash('error', 'An error occurred during registration. Please try again.');
        res.redirect('/register');
    }
};

const showLoginForm = async (req, res) => {
    res.render ('login', {title:'Login'});
}

const processLoginForm = async (req, res) => {
    const {email, password} = req.body;
    try {

        const authentication = await authenticateUser(email, password);

        if(authentication) {
            req.session.user = authentication;
            req.flash('success', 'Login successfull');

            if (res.locals.NODE_ENV === 'development') {
                console.log ('User logged in:', authentication);
            }
            res.redirect ('/dashboard');
        } else {
            req.flash('error', 'Invalid email or password.');
            res.redirect('/login');
        }

    }catch (error) {
        console.error('Error during login:', error);
        req.flash('error', 'An error occurred during login. Please try again.');
        res.redirect('/login');
    } 
}

const processLogout = (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.error('Logout error:', error);
            return res.redirect('/dashboard');
        }

        res.clearCookie('connect.sid');
        res.redirect('/login');
    });
};

const requireLogin = async (req, res, next) => {
    if (!req.session || !req.session.user) {
        req.flash('error', 'You must be logged in to access that page.');
        return res.redirect('/login');
    }
    next();
};

const showDashboard = async (req, res) => {
    const {name, email, role_name} = req.session.user;
    const userId = req.session.user.user_id;
    const projects = await getProjectsByUserId(userId);

    res.render ('dashboard', {
        title:'Dashboard',
        name,
        email,
        role_name, 
        projects
    });
}

const requireRole = (role) => {
    return (req, res, next) => {
        if (!req.session || !req.session.user) {
            req.flash('error', 'You must be logged in to access this page');
            return res.redirect ('/login');
        } 
        if  (req.session.user.role_name !== role){
            req.flash ('error', "You don't have the permission to access this page");
            return res.redirect('/dashboard');
        }

        next ();
    }
}

const showAllUsers = async (req, res) => {
    const users = await allUsers();

    const title = "All registered users";
    res.render ('all-users', {users, title});
}

export { showUserRegistrationForm, 
    processUserRegistrationForm, 
    showLoginForm, 
    processLoginForm, 
    processLogout,
    requireLogin, 
    showDashboard,
    requireRole,
    showAllUsers
};