require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const path = require('path');

const nodemailer = require('nodemailer');

const app = express();

// HTTP request logger
app.use(morgan('dev'));
const PORT = process.env.PORT || 3000;

// Set EJS as template engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use('/styles', express.static(path.join(__dirname, 'styles')));
app.use('/scripts', express.static(path.join(__dirname, 'scripts')));
app.use('/assets', express.static(path.join(__dirname, 'assets')));

// Serve sitemap.xml and robots.txt from public folder
app.use(express.static(path.join(__dirname, 'public')));

// Email Configuration
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Routes
app.get('/', (req, res) => {
    res.render('index', { currentPage: 'home' });
});

app.post('/send-email', async (req, res) => {
    const { name, email, phone, company, service, budget, message } = req.body;

    // 1. Email for Admin
    const adminMailOptions = {
        from: `"VinCode System" <${process.env.EMAIL_USER}>`,
        to: process.env.EMAIL_TO,
        replyTo: email,
        subject: `🔥 [Yêu cầu mới] ${service} - từ ${name}`,
        html: `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 15px; overflow: hidden; color: #1e293b;">
                <div style="background: linear-gradient(135deg, #1a73e8 0%, #34a853 100%); padding: 30px; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 24px; letter-spacing: 1px;">YÊU CẦU TƯ VẤN MỚI</h1>
                </div>
                <div style="padding: 40px; background: white;">
                    <div style="margin-bottom: 25px; border-bottom: 2px solid #f1f5f9; padding-bottom: 15px;">
                        <h3 style="color: #1a73e8; margin-bottom: 10px; font-size: 16px; text-transform: uppercase;">Thông tin khách hàng</h3>
                        <p style="margin: 8px 0;"><strong>Họ tên:</strong> ${name}</p>
                        <p style="margin: 8px 0;"><strong>Email:</strong> <a href="mailto:${email}" style="color: #1a73e8; text-decoration: none;">${email}</a></p>
                        <p style="margin: 8px 0;"><strong>SĐT:</strong> <a href="tel:${phone}" style="color: #1a73e8; text-decoration: none;">${phone}</a></p>
                        <p style="margin: 8px 0;"><strong>Công ty:</strong> ${company || 'N/A'}</p>
                    </div>
                    
                    <div style="margin-bottom: 25px; border-bottom: 2px solid #f1f5f9; padding-bottom: 15px;">
                        <h3 style="color: #1a73e8; margin-bottom: 10px; font-size: 16px; text-transform: uppercase;">Chi tiết yêu cầu</h3>
                        <p style="margin: 8px 0;"><strong>Dịch vụ:</strong> <span style="background: #e0f2fe; color: #0369a1; padding: 4px 12px; border-radius: 20px; font-size: 14px; font-weight: 600;">${service}</span></p>
                        <p style="margin: 8px 0;"><strong>Ngân sách:</strong> ${budget || 'Chưa xác định'}</p>
                    </div>

                    <div>
                        <h3 style="color: #1a73e8; margin-bottom: 10px; font-size: 16px; text-transform: uppercase;">Nội dung tin nhắn</h3>
                        <div style="background: #f8fafc; padding: 20px; border-radius: 10px; border-left: 4px solid #34a853; font-style: italic; line-height: 1.6;">
                            ${message.replace(/\n/g, '<br>')}
                        </div>
                    </div>
                </div>
                <div style="background: #f1f5f9; padding: 20px; text-align: center; font-size: 12px; color: #64748b;">
                    <p style="margin: 0;">Email này được gửi tự động từ hệ thống Website VinCode.</p>
                </div>
            </div>
        `
    };

    // 2. Auto-reply for Customer
    const customerMailOptions = {
        from: `"VinCode" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: `Cảm ơn ${name} đã liên hệ với VinCode!`,
        html: `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border-radius: 15px; overflow: hidden; background-color: #ffffff; color: #334155;">
                <div style="padding: 40px; text-align: center; background: #fafafa;">
                    <img src="https://vincode.xyz/assets/images/logo-vincode.png" alt="VinCode Logo" style="width: 80px; margin-bottom: 20px;">
                    <h2 style="color: #1a73e8; margin: 0;">Xin chào ${name},</h2>
                    <p style="font-size: 18px; color: #64748b; margin-top: 10px;">Cảm ơn bạn đã tin tưởng và kết nối với chúng tôi!</p>
                </div>
                
                <div style="padding: 40px; line-height: 1.8;">
                    <p>Chào bạn,</p>
                    <p>Chúng tôi đã nhận được thông tin yêu cầu tư vấn về dịch vụ <strong>${service}</strong> của bạn qua hệ thống website.</p>
                    <p>Đội ngũ chuyên gia của <strong>VinCode</strong> sẽ nghiên cứu thông tin và liên hệ lại với bạn trong vòng <strong>24 giờ</strong> làm việc để trao đổi chi tiết hơn về dự án.</p>
                    
                    <div style="background: #f0fdf4; border-radius: 12px; padding: 25px; margin: 30px 0;">
                        <h4 style="margin-top: 0; color: #166534;">Thông tin bạn đã gửi:</h4>
                        <ul style="padding-left: 20px; margin-bottom: 0;">
                            <li>Dịch vụ: ${service}</li>
                            <li>Số điện thoại: ${phone}</li>
                        </ul>
                    </div>

                    <p>Nếu bạn cần hỗ trợ gấp, đừng ngần ngại gọi cho chúng tôi qua Hotline:</p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="tel:0925464646" style="background: #1a73e8; color: white; padding: 15px 35px; text-decoration: none; border-radius: 30px; font-weight: bold; display: inline-block;">GỌI NGAY: 0925 46 46 46</a>
                    </div>
                    
                    <p>Trân trọng,<br><strong>Đội ngũ VinCode</strong></p>
                </div>

                <div style="background: #1e293b; color: #94a3b8; padding: 40px; text-align: center; font-size: 13px;">
                    <p style="color: white; font-weight: bold; margin-bottom: 20px;">VinCode - Digital Agency</p>
                    <p>Vietnam: 117–119 Lý Chính Thắng, P. Xuân Hòa, Quận 3, TP.HCM</p>
                    <p>Australia: 2 Wagner Court, Westmeadows, VIC 3049</p>
                    <div style="margin-top: 20px;">
                        <a href="https://vincode.xyz" style="color: #38bdf8; text-decoration: none; margin: 0 10px;">Website</a> | 
                        <a href="https://facebook.com/Vincode.xyz" style="color: #38bdf8; text-decoration: none; margin: 0 10px;">Facebook</a>
                    </div>
                </div>
            </div>
        `
    };

    try {
        // Send both emails
        await Promise.all([
            transporter.sendMail(adminMailOptions),
            transporter.sendMail(customerMailOptions)
        ]);

        console.log('Emails sent successfully');
        res.json({ success: true, message: 'Yêu cầu của bạn đã được gửi. Chúng tôi sẽ sớm liên hệ lại!' });
    } catch (error) {
        console.error('Email error:', error);
        res.status(500).json({ success: false, message: 'Đã có lỗi xảy ra khi gửi email. Vui lòng thử lại sau.' });
    }
});

app.get('/index.html', (req, res) => {
    res.redirect('/');
});

app.get('/projects', (req, res) => {
    res.render('projects', { currentPage: 'projects' });
});

app.get('/projects.html', (req, res) => {
    res.redirect('/projects');
});

app.get('/contact', (req, res) => {
    res.render('contact', { currentPage: 'contact' });
});

app.get('/contact.html', (req, res) => {
    res.redirect('/contact');
});

app.get('/about', (req, res) => {
    res.render('about', { currentPage: 'about' });
});

app.get('/marketing', (req, res) => {
    res.render('marketing', { currentPage: 'marketing' });
});

app.get('/about.html', (req, res) => {
    res.redirect('/about');
});

app.get('/tai-lieu-gemini-drto', (req, res) => {
    res.render('tai-lieu-gemini', { currentPage: 'tai-lieu-gemini' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log('Press Ctrl+C to stop');
});
