import sgMail from '@sendgrid/mail'
import dotenv from 'dotenv'

dotenv.config()

sgMail.setApiKey(process.env.SEND_GRID_API)

const fromEmail = process.env.FROM_MAIL;

export const sendEmail = async (to, subject, html) => {
    const msg = {
        to,
        from: `Taskhub <${fromEmail}>`,
        subject,
        html
    };

    try {
        const response = await sgMail.send(msg)
        console.log("Email sent successfully", response)
        return true;
    } catch (error) {
        console.log("Error sending mail", error)
        return false;
    }
}