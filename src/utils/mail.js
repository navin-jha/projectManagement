import Mailgen from "mailgen";
import nodemailer from "nodemailer";

const sendEmail = async (options) => {
    const mailGenerator = new Mailgen({
        theme: "default",
        product: {
            name: "Task Manager",
            link: "https://taskmanager.com",
        },
    });

    const emailTextual = mailGenerator.generatePlaintext(options.mailGenContent);
    const emailHtml = mailGenerator.generate(options.mailGenContent);

    const transporter = nodemailer.createTransport({
        host: process.env.MAILTRAP_SMTP_HOST,
        port: process.env.MAILTRAP_SMTP_PORT,
        auth: {
            user: process.env.MAILTRAP_SMTP_USER,
            pass: process.env.MAILTRAP_SMTP_PASS,
        },
    });

    const mail = {
        from: "Task Manager <no-reply@taskmanager.com>",
        to: options.email,
        subject: options.subject,
        text: emailTextual,
        html: emailHtml,
    };

    try {
        await transporter.sendMail(mail);
    } catch (error) {
        console.error("Email service failed silently");
        console.error("Error:", error);
    }
};

const emailVarifactionMailgenContent = (userName, verificationUrl) => {
    return {
        body: {
            name: userName,
            intro: "Welcome to our app! We're excited to have you on board.",
            action: {
                instructions: "To verify your email, please click the button below:",
                button: {
                    color: "#1AAE5AFF",
                    text: "Verify Your Email",
                    link: verificationUrl,
                },
            },
            outro: "Need help or have questions? Just reply to this email!",
        },
    };
};

const forgotPasswordMailgenContent = (userName, passwordResetUrl) => {
    return {
        body: {
            name: userName,
            intro: "We received a request to reset the password for your account.",
            action: {
                instructions: "To reset your password, click the button below:",
                button: {
                    color: "#1AAE5AFF",
                    text: "Reset Password",
                    link: passwordResetUrl,
                },
            },
            outro: "Need help or have questions? Just reply to this email!",
        },
    };
};

export {
    sendEmail,
    emailVarifactionMailgenContent,
    forgotPasswordMailgenContent,
};
