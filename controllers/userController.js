import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import UserModel from '../models/userModel.js';
import DataModel from '../models/dataModel.js';
import { transporter, mailOptions, emailTemplate } from '../utils/nodeMailer.js';

class UserController {

	static async signup(req, res) {
		const { username, email, password } = req.body;

		try {
			// Check for existing user with the same username or email
			const results = await UserModel.getUser(null, username, email);

			if (results) {
				return res.status(400).json({ error: 'Username or email already exists!' });
			}

			// Encrypt the password
			const hash = await bcrypt.hash(password, 10);

			// Generate the token for email verification
			const token = jwt.sign(
				{ username, email, password: hash, purpose: 'email_verification' },
				process.env.JWT_SECRET,
				{ expiresIn: '10m' }
			);

			const emailContent = emailTemplate(username, `Please verify your email by clicking the link below:<br><a href="http://localhost:3000/auth/verify?token=${token}">Verify Email</a>`);
			const sendEmail = mailOptions(email, 'Email Verification', emailContent);

			// Send email
			await transporter.sendMail(sendEmail);
			res.status(201).json({ success: 'User registration initiated. Please check your email to verify your account.' });
			
		} catch (error) {
			console.error('Error:', error);
			res.status(500).send('An error occurred while signing up.');
		}
	}


	static async confirmEmailVerification(req, res) {
        const token = req.query.token;

        try {
            // Verify the token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const { username, email, password } = decoded;
			const loggedIn = false;

            // Check if the user already exists
            const existingUser = await UserModel.getUser(null, username, email);

            if (existingUser) {
                return res.status(400).render('layouts/email', { used: true, loggedIn, pageTitle: 'Email Verification' });

            } else {
				await DataModel.insertData('users', ['username', 'email', 'password'], [username, email, password]);
				return res.status(200).render('layouts/email', { used: false, loggedIn, pageTitle: 'Email Verification' });
			}

        } catch (error) {
            console.error('Verification error:', error);
            res.status(500).send('An error occurred while processing email verification.');
        }
    }


	static async login(req, res) {
		const { email, password } = req.body;

		try {
			// Find user by email
			const results = await UserModel.getUser(null, null, email);

			// Check if user exists
			if (!results) {
				return res.status(400).json({ error: 'Incorrect email!' });
			}

			const hash = results.password;
			const userID = results.id;

			// Compare the encrypted password
			const match = await bcrypt.compare(password, hash);

			if (match) {
				// Store user ID in session
				req.session.userID = userID;
				return res.status(200).json({ message: 'Login successful!' });

			} else {
				return res.status(401).json({ error: 'Incorrect password!' });
			}
		} catch (error) {
			console.error('Error:', error);
			return res.status(500).send('An error occurred while logging in.');
		}
	}


	static async logout(req, res) {
		try {
			req.session.destroy((error) => {
				if (error) {
					console.error('Error destroying session:', error);
					return res.status(500).send('An error occurred while logging out.');
				}
				// Redirect the user to the login page after logout
				res.redirect('/login');
			});
			
		} catch (error) {
			console.error('Error:', error);
			return res.status(500).send('An error occurred while logging out.');
		}
	}


	static async forgotPassword(req, res) {
		const email = req.body.email;

		try {
			const results = await UserModel.getUser(null, null, email);

			if (!results) {
				res.status(400).json({ error: 'Email does not exist!' });

			} else {
				const username = results.username;

				// Generate the token for email verification
				const token = jwt.sign(
					{ email, purpose: 'password_reset' },
					process.env.JWT_SECRET,
					{ expiresIn: '10m' }
				);

				// Mail setup
				const emailContent = emailTemplate(username, `Change your password using the link below:<br><a href="http://localhost:3000/reset-password?token=${token}">Change Password</a><br>If this wasn't you, ignore this email.`);
				const sendEmail = mailOptions(email, 'Change Password', emailContent);

				// Send email
				await transporter.sendMail(sendEmail);
				res.status(201).json({ success: 'User password change initiated. Please check your email to change your password.' });
			}
			
		} catch (error) {
			console.error('Error:', error);
			res.status(500).send('An error occurred while processing password change.');
		}
	}

	
	static async resetPassword(req, res) {
		const password = req.body.password;
		const token = req.query.token;
		const decoded = jwt.verify(token, process.env.JWT_SECRET);
		const { email } = decoded;

		try {
			const hash = await bcrypt.hash(password, 10);

			await DataModel.editData('users', ['password'], [hash], 'email = ?', [email]);
			return res.status(200).json({ success: 'Password has been changed successfully.' });

		} catch (error) {
            console.error('Password change error:', error);
            res.status(500).send('An error occurred while processing password change.');
        }
	}
}

export default UserController;