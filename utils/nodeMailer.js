import nodemailer from 'nodemailer';

// Create a transporter object using the Gmail SMTP transport
export const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.TRANSPORTER_USER,
        pass: process.env.TRANSPORTER_PASS
    }
});

export const mailOptions = (email, title, text) => {
    return {
        from: process.env.TRANSPORTER_USER,
        to: email,
        subject: title,
        html: text
    }
};

export const emailTemplate = (username, content) => {
    return `
        <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; }
                    .container { text-align: center; }
                    .text-container { display: inline-block; border: 1px solid #ddd; padding: 20px; text-align: left; margin: 0; }
                    h1 { color: #333; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="text-container">
                        <h2>Hi, ${username}!</h2>
                        <p>${content}</p>
                        <p>Best regards,<br>Simple Forums</p>
                    </div>
                </div>
            </body>
        </html>
    `;
};
